import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import MacDock, { type WindowStatus } from "@/components/portfolio/MacDock"
import MenuBar from "@/components/portfolio/MenuBar"
import PortfolioWindow from "@/components/portfolio/PortfolioWindow"
import SpotlightModal from "@/components/portfolio/SpotlightModal"
import {
  ALL_WINDOW_METAS,
  ASSETS,
  PORTFOLIO_TABS,
  type AboutSubView,
  type SkillGroupId,
  type WindowId,
} from "@/data/portfolioOsData"
import {
  ENVIRONMENT_PRESETS,
  isCoarsePointerDevice,
  resolveEffectiveTimeOfDay,
  type TimeOfDay,
  type WallpaperMode,
} from "@/lib/environment"
import {
  fetchPublicGitHubRepos,
  getFallbackGitHubActivity,
  type GitHubActivityResult,
} from "@/lib/github"
import {
  clampWindowGeometry,
  defaultWindowGeometry,
  type PersistedOsState,
  type WindowGeometry,
} from "@/lib/persistence"
import {
  STARTUP_STAGGER_MS,
  computeWorkspaceLayout,
} from "@/lib/workspaceLayout"
import {
  buildAbsoluteShareUrl,
  buildUrlForRoute,
  parseRouteFromUrl,
  type AppRouteState,
} from "@/lib/routing"
import { computeOverviewTransforms } from "@/lib/missionControl"
import type { SearchNavigatePayload } from "@/lib/search"

interface PortfolioDesktopProps {
  interactive: boolean
  persisted: PersistedOsState
  isFirstVisit?: boolean
  effectiveReducedMotion: boolean
  onUpdatePersisted: (
    updater: Partial<PersistedOsState> | ((
      prev: PersistedOsState,
    ) => PersistedOsState),
  ) => void
  onReplayIntro: () => void
  onView3DMacBook: () => void
}

const WALLPAPER_CYCLE: WallpaperMode[] = [
  "auto",
  "morning",
  "day",
  "sunset",
  "night",
]

function routesEqual(a: AppRouteState, b: AppRouteState): boolean {
  return (
    a.tab === b.tab &&
    (a.aboutSubView ?? "overview") === (b.aboutSubView ?? "overview") &&
    (a.projectId ?? null) === (b.projectId ?? null) &&
    (a.experienceId ?? null) === (b.experienceId ?? null) &&
    (a.skillGroup ?? null) === (b.skillGroup ?? null) &&
    (a.browserUrl ?? null) === (b.browserUrl ?? null)
  )
}

export default function PortfolioDesktop({
  interactive,
  persisted,
  isFirstVisit = false,
  effectiveReducedMotion,
  onUpdatePersisted,
  onReplayIntro,
  onView3DMacBook,
}: PortfolioDesktopProps) {
  const initialRoute = useMemo<AppRouteState>(() => {
    if (typeof window === "undefined")
      return { tab: "about", aboutSubView: "overview" }
    return (
      parseRouteFromUrl(window.location) ?? {
        tab: "about",
        aboutSubView: "overview",
      }
    )
  }, [])

  const [historyState, setHistoryState] = useState<{
    stack: AppRouteState[]
    index: number
  }>({
    stack: [initialRoute],
    index: 0,
  })
  const historyRef = useRef(historyState)
  useEffect(() => {
    historyRef.current = historyState
  }, [historyState])
  const routeHistory = historyState.stack
  const historyIndex = historyState.index
  const currentRoute = routeHistory[historyIndex] ?? initialRoute

  const [viewportSize, setViewportSize] = useState<{
    width: number
    height: number
  }>(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1440,
    height: typeof window !== "undefined" ? window.innerHeight : 900,
  }))

  const initialLayout = useMemo(
    () => computeWorkspaceLayout(viewportSize.width, viewportSize.height),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const hasExplicitRoute = useMemo(
    () =>
      typeof window !== "undefined" &&
      parseRouteFromUrl(window.location) !== null,
    [],
  )

  const shouldRestoreAnimate = useMemo(
    () => isFirstVisit && !persisted.openWindows && !hasExplicitRoute,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const [playStartupStagger, setPlayStartupStagger] = useState(
    () =>
      shouldRestoreAnimate &&
      !effectiveReducedMotion &&
      initialLayout.mode === "three-up",
  )

  useEffect(() => {
    if (!playStartupStagger) return
    const id = window.setTimeout(() => setPlayStartupStagger(false), 420)
    return () => window.clearTimeout(id)
  }, [playStartupStagger])

  // One window per application; restore saved workspace on returning visits, otherwise open adaptive default
  const [windows, setWindows] = useState<Record<WindowId, WindowStatus>>(() => {
    const hasSaved = Array.isArray(persisted.openWindows)
    const openSet = new Set<WindowId>(
      hasSaved ? persisted.openWindows : initialLayout.openWindows,
    )
    const minSet = new Set<WindowId>(
      hasSaved ? (persisted.minimizedWindows ?? []) : [],
    )
    if (hasExplicitRoute || !hasSaved) {
      openSet.add(initialRoute.tab)
      minSet.delete(initialRoute.tab)
    }
    return Object.fromEntries(
      ALL_WINDOW_METAS.map((t) => [
        t.id,
        { open: openSet.has(t.id), minimized: openSet.has(t.id) && minSet.has(t.id) },
      ]),
    ) as Record<WindowId, WindowStatus>
  })
  // Stacking order, frontmost last
  const [zOrder, setZOrder] = useState<WindowId[]>(() => {
    const hasSavedZ = Array.isArray(persisted.zOrder) && persisted.zOrder.length > 0
    const base = hasSavedZ ? persisted.zOrder! : initialLayout.zOrder
    const missing = ALL_WINDOW_METAS.map((m) => m.id).filter(
      (id) => !base.includes(id),
    )
    const merged = [...missing, ...base]
    if (hasExplicitRoute || !hasSavedZ) {
      return [...merged.filter((id) => id !== initialRoute.tab), initialRoute.tab]
    }
    return merged
  })
  const [windowFocused, setWindowFocused] = useState(true)
  const windowsRef = useRef(windows)
  const zOrderRef = useRef(zOrder)
  useEffect(() => {
    windowsRef.current = windows
  }, [windows])
  useEffect(() => {
    zOrderRef.current = zOrder
  }, [zOrder])
  const frontTab =
    [...zOrder].reverse().find((t) => windows[t].open && !windows[t].minimized) ??
    null
  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const [missionControl, setMissionControl] = useState<{
    width: number
    height: number
  } | null>(null)
  const missionControlRef = useRef(false)
  useEffect(() => {
    missionControlRef.current = missionControl !== null
  }, [missionControl])
  const [toast, setToast] = useState<string | null>(null)
  const [currentHourTick, setCurrentHourTick] = useState(() =>
    new Date().getHours(),
  )
  const [githubData, setGithubData] = useState<GitHubActivityResult>(() =>
    getFallbackGitHubActivity(),
  )

  const screenRef = useRef<HTMLDivElement>(null)
  const preOverviewFocusRef = useRef<HTMLElement | null>(null)
  const visibleWindowsRef = useRef<WindowId[]>([])
  const visibleWindows = useMemo(
    () =>
      ALL_WINDOW_METAS.filter(
        ({ id }) => windows[id].open && !windows[id].minimized,
      ).map(({ id }) => id),
    [windows],
  )
  useEffect(() => {
    visibleWindowsRef.current = visibleWindows
  }, [visibleWindows])

  // Persist open/minimized window set and stacking order for returning visits
  const persistWorkspace = useCallback(
    (
      nextWindows: Record<WindowId, WindowStatus>,
      nextZOrder: WindowId[],
    ) => {
      const openWindows = ALL_WINDOW_METAS.filter(
        ({ id }) => nextWindows[id].open,
      ).map(({ id }) => id)
      const minimizedWindows = ALL_WINDOW_METAS.filter(
        ({ id }) => nextWindows[id].open && nextWindows[id].minimized,
      ).map(({ id }) => id)
      onUpdatePersisted({
        openWindows,
        minimizedWindows,
        zOrder: nextZOrder,
      })
    },
    [onUpdatePersisted],
  )
  const parallaxRef = useRef<{
    targetX: number
    targetY: number
    currX: number
    currY: number
    rafId: number | null
  }>({ targetX: 0, targetY: 0, currX: 0, currY: 0, rafId: null })
  const depthRef = useRef<{
    target: number
    curr: number
    rafId: number | null
    easeBack: (() => void) | null
  }>({ target: 0, curr: 0, rafId: null, easeBack: null })

  const notify = useCallback((message: string) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 2400)
    return () => window.clearTimeout(id)
  }, [toast])

  // Time-of-day dynamic desktop tick (minute check, updates only if hour changes)
  useEffect(() => {
    const id = window.setInterval(() => {
      const hr = new Date().getHours()
      setCurrentHourTick((prev) => (prev === hr ? prev : hr))
    }, 60_000)
    return () => window.clearInterval(id)
  }, [])

  // Unauthenticated public GitHub repository sync with cache & graceful fallback
  useEffect(() => {
    let cancelled = false
    fetchPublicGitHubRepos().then((res) => {
      if (!cancelled) setGithubData(res)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const effectiveAtmosphere: TimeOfDay = useMemo(() => {
    const d = new Date()
    d.setHours(currentHourTick)
    return resolveEffectiveTimeOfDay(persisted.wallpaperMode, d)
  }, [currentHourTick, persisted.wallpaperMode])

  const envPreset = ENVIRONMENT_PRESETS[effectiveAtmosphere]

  // Zero-rerender RAF wallpaper parallax (disabled on touch devices, hidden tab, or reduced motion)
  useEffect(() => {
    const screenEl = screenRef.current
    if (!screenEl) return

    const resetParallax = () => {
      if (parallaxRef.current.rafId !== null) {
        cancelAnimationFrame(parallaxRef.current.rafId)
        parallaxRef.current.rafId = null
      }
      parallaxRef.current.targetX = 0
      parallaxRef.current.targetY = 0
      parallaxRef.current.currX = 0
      parallaxRef.current.currY = 0
      screenEl.style.setProperty("--wp-x", "0px")
      screenEl.style.setProperty("--wp-y", "0px")
    }

    if (!interactive || effectiveReducedMotion || isCoarsePointerDevice()) {
      resetParallax()
      return
    }

    const stepParallax = () => {
      const p = parallaxRef.current
      if (document.hidden) {
        p.rafId = null
        return
      }
      p.currX += (p.targetX - p.currX) * 0.08
      p.currY += (p.targetY - p.currY) * 0.08
      screenEl.style.setProperty("--wp-x", `${p.currX.toFixed(2)}px`)
      screenEl.style.setProperty("--wp-y", `${p.currY.toFixed(2)}px`)

      const settled =
        Math.abs(p.targetX - p.currX) < 0.04 &&
        Math.abs(p.targetY - p.currY) < 0.04
      if (settled) {
        p.currX = p.targetX
        p.currY = p.targetY
        screenEl.style.setProperty("--wp-x", `${p.currX.toFixed(2)}px`)
        screenEl.style.setProperty("--wp-y", `${p.currY.toFixed(2)}px`)
        p.rafId = null
      } else {
        p.rafId = requestAnimationFrame(stepParallax)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || document.hidden) return
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
      // Subtle, visible peripheral wallpaper depth (±10px horizontal, ±6px vertical)
      parallaxRef.current.targetX = Math.max(-10, Math.min(10, -nx * 10))
      parallaxRef.current.targetY = Math.max(-6, Math.min(6, -ny * 6))
      if (parallaxRef.current.rafId === null) {
        parallaxRef.current.rafId = requestAnimationFrame(stepParallax)
      }
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      resetParallax()
    }
  }, [effectiveReducedMotion, interactive])

  const enterMissionControl = useCallback(() => {
    const el = screenRef.current
    if (!el || window.innerWidth <= 720 || visibleWindowsRef.current.length === 0) {
      return
    }
    const active = document.activeElement
    preOverviewFocusRef.current = active instanceof HTMLElement ? active : null
    setSpotlightOpen(false)
    const rect = el.getBoundingClientRect()
    depthRef.current.easeBack?.()
    setMissionControl({
      width: rect.width || window.innerWidth,
      height: rect.height || window.innerHeight,
    })
  }, [])

  const exitMissionControl = useCallback((restoreFocus = true) => {
    setMissionControl(null)
    if (restoreFocus) {
      const prevEl = preOverviewFocusRef.current
      preOverviewFocusRef.current = null
      if (prevEl && prevEl.isConnected) {
        window.requestAnimationFrame(() => prevEl.focus())
      }
    } else {
      preOverviewFocusRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!missionControl) return
    const targetTab =
      frontTab && visibleWindows.includes(frontTab)
        ? frontTab
        : visibleWindows[0]
    if (!targetTab) return
    const raf = window.requestAnimationFrame(() => {
      const winEl = screenRef.current?.querySelector<HTMLElement>(
        `[data-window-tab="${targetTab}"]`,
      )
      winEl?.focus()
    })
    return () => window.cancelAnimationFrame(raf)
  }, [frontTab, missionControl, visibleWindows])

  // Unified unoccupied-desktop wheel handler:
  // scroll down deepens wallpaper depth (0..1); scroll up unwinds depth to 0 then triggers Mission Control
  useEffect(() => {
    const screenEl = screenRef.current
    if (!screenEl) return

    const resetDepth = () => {
      if (depthRef.current.rafId !== null) {
        cancelAnimationFrame(depthRef.current.rafId)
        depthRef.current.rafId = null
      }
      depthRef.current.target = 0
      depthRef.current.curr = 0
      depthRef.current.easeBack = null
      screenEl.style.setProperty("--desktop-depth", "0")
    }

    const canAnimateDepth =
      interactive && !effectiveReducedMotion && !isCoarsePointerDevice()

    if (!canAnimateDepth) {
      resetDepth()
    }

    const stepDepth = () => {
      const d = depthRef.current
      if (document.hidden) {
        d.rafId = null
        return
      }
      d.curr += (d.target - d.curr) * 0.1
      screenEl.style.setProperty("--desktop-depth", d.curr.toFixed(3))

      if (Math.abs(d.target - d.curr) < 0.004) {
        d.curr = d.target
        screenEl.style.setProperty("--desktop-depth", d.curr.toFixed(3))
        d.rafId = null
      } else {
        d.rafId = requestAnimationFrame(stepDepth)
      }
    }

    const easeDepthBack = () => {
      if (depthRef.current.target === 0 && depthRef.current.curr === 0) return
      depthRef.current.target = 0
      if (canAnimateDepth && depthRef.current.rafId === null) {
        depthRef.current.rafId = requestAnimationFrame(stepDepth)
      }
    }
    if (canAnimateDepth) {
      depthRef.current.easeBack = easeDepthBack
    }

    if (!interactive) return

    let missionAccum = 0
    let resetTimer: number | undefined

    const onWheel = (e: WheelEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        document.hidden ||
        window.innerWidth <= 720
      ) {
        return
      }

      const activeOverview = missionControlRef.current
      if (!activeOverview) {
        const targetEl = e.target as HTMLElement | null
        if (
          targetEl?.closest(
            ".mac-window, .desktop-bar, .menu-dropdown, .spotlight-panel, .about-mac-modal, .mac-dock, .dock-context-menu, input, textarea, select, [role='dialog']",
          )
        ) {
          return
        }

        if (e.deltaY > 0) {
          missionAccum = 0
          if (canAnimateDepth) {
            depthRef.current.target = Math.max(
              0,
              Math.min(1, depthRef.current.target + e.deltaY * 0.0018),
            )
            if (depthRef.current.rafId === null) {
              depthRef.current.rafId = requestAnimationFrame(stepDepth)
            }
          }
          return
        }

        if (canAnimateDepth && depthRef.current.target > 0) {
          missionAccum = 0
          depthRef.current.target = Math.max(
            0,
            depthRef.current.target + e.deltaY * 0.0022,
          )
          if (depthRef.current.rafId === null) {
            depthRef.current.rafId = requestAnimationFrame(stepDepth)
          }
          return
        }
      }

      missionAccum += e.deltaY
      window.clearTimeout(resetTimer)
      resetTimer = window.setTimeout(() => {
        missionAccum = 0
      }, 220)
      if (!activeOverview && missionAccum < -60) {
        missionAccum = 0
        enterMissionControl()
      } else if (activeOverview && missionAccum > 60) {
        missionAccum = 0
        exitMissionControl()
      }
    }

    window.addEventListener("wheel", onWheel, { passive: true })
    return () => {
      window.removeEventListener("wheel", onWheel)
      window.clearTimeout(resetTimer)
      resetDepth()
    }
  }, [effectiveReducedMotion, enterMissionControl, exitMissionControl, interactive])

  // Validate stored window bounds & keep Mission Control sized accurately whenever viewport resizes
  useEffect(() => {
    const onResize = () => {
      setViewportSize((prev) =>
        prev.width === window.innerWidth && prev.height === window.innerHeight
          ? prev
          : { width: window.innerWidth, height: window.innerHeight },
      )
      if (window.innerWidth <= 720) {
        if (missionControlRef.current) setMissionControl(null)
        return
      }
      if (missionControlRef.current && screenRef.current) {
        const rect = screenRef.current.getBoundingClientRect()
        setMissionControl({
          width: rect.width || window.innerWidth,
          height: rect.height || window.innerHeight,
        })
      }
      onUpdatePersisted((prev) => {
        let changed = false
        const nextGeometries = Object.fromEntries(
          Object.entries(prev.windowGeometries).map(([tab, g]) => {
            const clamped = clampWindowGeometry(
              g,
              window.innerWidth,
              window.innerHeight,
            )
            if (
              !g ||
              clamped.left !== g.left ||
              clamped.top !== g.top ||
              clamped.width !== g.width ||
              clamped.height !== g.height ||
              clamped.maximized !== g.maximized
            ) {
              changed = true
            }
            return [tab, clamped]
          }),
        )
        return changed ? { ...prev, windowGeometries: nextGeometries } : prev
      })
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [onUpdatePersisted])

  const showWindow = useCallback(
    (tab: WindowId) => {
      preOverviewFocusRef.current = null
      setMissionControl(null)
      setPlayStartupStagger(false)
      const nextWindows = {
        ...windowsRef.current,
        [tab]: { open: true, minimized: false },
      }
      const nextZ = [...zOrderRef.current.filter((t) => t !== tab), tab]
      windowsRef.current = nextWindows
      zOrderRef.current = nextZ
      setWindows(nextWindows)
      setZOrder(nextZ)
      setWindowFocused(true)
      depthRef.current.easeBack?.()
      persistWorkspace(nextWindows, nextZ)
    },
    [persistWorkspace],
  )

  const minimizeWindow = useCallback(
    (tab: WindowId) => {
      const prev = windowsRef.current
      const nextWindows = { ...prev, [tab]: { ...prev[tab], minimized: true } }
      windowsRef.current = nextWindows
      setWindows(nextWindows)
      persistWorkspace(nextWindows, zOrderRef.current)
    },
    [persistWorkspace],
  )

  const closeWindow = useCallback(
    (tab: WindowId) => {
      const prev = windowsRef.current
      const nextWindows = { ...prev, [tab]: { open: false, minimized: false } }
      windowsRef.current = nextWindows
      setWindows(nextWindows)
      persistWorkspace(nextWindows, zOrderRef.current)
    },
    [persistWorkspace],
  )

  const geometryFor = (tab: WindowId): WindowGeometry =>
    persisted.windowGeometries[tab] ??
    clampWindowGeometry(
      defaultWindowGeometry(tab, viewportSize.width, viewportSize.height),
      viewportSize.width,
      viewportSize.height,
    )

  const setGeometry = useCallback(
    (tab: WindowId, update: (prev: WindowGeometry) => WindowGeometry) => {
      onUpdatePersisted((prev) => {
        const current =
          prev.windowGeometries[tab] ??
          clampWindowGeometry(defaultWindowGeometry(tab))
        return {
          ...prev,
          windowGeometries: { ...prev.windowGeometries, [tab]: update(current) },
        }
      })
    },
    [onUpdatePersisted],
  )

  const handleChangeGeometry = useCallback(
    (tab: WindowId, next: WindowGeometry) => {
      setGeometry(tab, () => next)
    },
    [setGeometry],
  )

  const toggleMaximize = useCallback(
    (tab: WindowId) => setGeometry(tab, (g) => ({ ...g, maximized: !g.maximized })),
    [setGeometry],
  )

  const resetWorkspace = useCallback(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1440
    const h = typeof window !== "undefined" ? window.innerHeight : 900
    const layout = computeWorkspaceLayout(w, h)
    const openSet = new Set<WindowId>(layout.openWindows)
    const nextWindows = Object.fromEntries(
      ALL_WINDOW_METAS.map((m) => [
        m.id,
        { open: openSet.has(m.id), minimized: false },
      ]),
    ) as Record<WindowId, WindowStatus>
    const fullZ = [
      ...ALL_WINDOW_METAS.map((m) => m.id).filter(
        (id) => !layout.zOrder.includes(id),
      ),
      ...layout.zOrder,
    ]
    setMissionControl(null)
    setPlayStartupStagger(false)
    windowsRef.current = nextWindows
    zOrderRef.current = fullZ
    setWindows(nextWindows)
    setZOrder(fullZ)
    setWindowFocused(true)
    onUpdatePersisted({
      openWindows: layout.openWindows,
      minimizedWindows: [],
      zOrder: fullZ,
      windowGeometries: layout.geometries,
    })
    notify("Workspace reset to default layout")
  }, [notify, onUpdatePersisted])

  // Most recent route shown in a section's window, so each window keeps its own place
  const routeFor = (tab: WindowId): AppRouteState =>
    routeHistory
      .slice(0, historyIndex + 1)
      .reverse()
      .find((r) => r.tab === tab) ?? {
      tab,
      aboutSubView: tab === "about" ? "overview" : undefined,
    }

  // Sync browser History back/forward navigation (`popstate`)
  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromUrl(window.location) ?? {
        tab: "about",
        aboutSubView: "overview",
      }
      setHistoryState((prev) => {
        const stack = [...prev.stack.slice(0, prev.index + 1), next]
        return { stack, index: stack.length - 1 }
      })
      showWindow(next.tab)
    }
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [showWindow])

  const commitRoute = useCallback(
    (next: AppRouteState, pushHistory = true) => {
      showWindow(next.tab)

      const { stack, index } = historyRef.current
      const curr = stack[index]
      if (curr && routesEqual(curr, next)) return

      const updated = [...stack.slice(0, index + 1), next]
      const nextState = { stack: updated, index: updated.length - 1 }
      historyRef.current = nextState
      setHistoryState(nextState)

      if (pushHistory && typeof window !== "undefined") {
        const targetUrl = buildUrlForRoute(next)
        if (
          `${window.location.pathname}${window.location.search}` !== targetUrl
        ) {
          window.history.pushState(next, "", targetUrl)
        }
      }
    },
    [showWindow],
  )

  const selectTab = useCallback(
    (tab: WindowId) => {
      commitRoute({
        tab,
        aboutSubView: tab === "about" ? "overview" : undefined,
        skillGroup: null,
      })
    },
    [commitRoute],
  )

  // Like clicking an app in the macOS Dock: bring its window forward where it was left
  const openApp = (tab: WindowId) => commitRoute(routeFor(tab))

  // Menu bar actions apply to the frontmost window
  const menuTab = frontTab ?? currentRoute.tab

  const navigateFromSearch = useCallback(
    (payload: SearchNavigatePayload) => {
      commitRoute({
        tab: payload.tab,
        aboutSubView: payload.aboutSubView ?? "overview",
        projectId: payload.projectId,
        experienceId: payload.experienceId,
        skillGroup: payload.skillGroup ?? null,
      })
    },
    [commitRoute],
  )

  const handleGoBack = useCallback(() => {
    const { stack, index } = historyRef.current
    if (index <= 0) return
    const nextIdx = index - 1
    const target = stack[nextIdx]
    const nextState = { stack, index: nextIdx }
    historyRef.current = nextState
    setHistoryState(nextState)
    if (target && typeof window !== "undefined") {
      showWindow(target.tab)
      window.history.replaceState(target, "", buildUrlForRoute(target))
    }
  }, [showWindow])

  const handleGoForward = useCallback(() => {
    const { stack, index } = historyRef.current
    if (index >= stack.length - 1) return
    const nextIdx = index + 1
    const target = stack[nextIdx]
    const nextState = { stack, index: nextIdx }
    historyRef.current = nextState
    setHistoryState(nextState)
    if (target && typeof window !== "undefined") {
      showWindow(target.tab)
      window.history.replaceState(target, "", buildUrlForRoute(target))
    }
  }, [showWindow])

  const copyShareUrl = useCallback(
    async (projectId?: string) => {
      const targetRoute: AppRouteState = projectId
        ? { tab: "projects", projectId }
        : currentRoute
      const shareUrl = buildAbsoluteShareUrl(targetRoute)
      try {
        await navigator.clipboard.writeText(shareUrl)
        notify(`Copied share link: ${shareUrl}`)
      } catch {
        notify(shareUrl)
      }
    },
    [currentRoute, notify],
  )

  const cycleWallpaperMode = useCallback(() => {
    onUpdatePersisted((prev) => {
      const idx = WALLPAPER_CYCLE.indexOf(prev.wallpaperMode)
      const nextMode = WALLPAPER_CYCLE[(idx + 1) % WALLPAPER_CYCLE.length]
      notify(
        nextMode === "auto"
          ? `Atmosphere set to Auto (${ENVIRONMENT_PRESETS[resolveEffectiveTimeOfDay("auto")].label})`
          : `Atmosphere set to ${ENVIRONMENT_PRESETS[nextMode].label}`,
      )
      return { ...prev, wallpaperMode: nextMode }
    })
  }, [notify, onUpdatePersisted])

  const toggleReducedMotion = useCallback(() => {
    const next = !effectiveReducedMotion
    onUpdatePersisted({ reducedMotionOverride: next })
    notify(next ? "Reduced motion enabled" : "Standard motion enabled")
  }, [effectiveReducedMotion, notify, onUpdatePersisted])

  useEffect(() => {
    if (!interactive) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "ArrowUp") {
        e.preventDefault()
        if (missionControlRef.current) exitMissionControl()
        else enterMissionControl()
        return
      }
      if (e.key === "Escape" && missionControlRef.current) {
        exitMissionControl()
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSpotlightOpen((prev) => !prev)
        return
      }
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return
      }
      if (
        !spotlightOpen &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key >= "1" &&
        e.key <= "5"
      ) {
        const tab = PORTFOLIO_TABS[Number(e.key) - 1]
        if (tab) selectTab(tab.id)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [enterMissionControl, exitMissionControl, interactive, selectTab, spotlightOpen])

  const overviewTransforms = useMemo(() => {
    if (!missionControl) return {}
    const items = ALL_WINDOW_METAS.filter(
      ({ id }) => windows[id].open && !windows[id].minimized,
    ).map(({ id }) => ({
      id,
      geometry:
        persisted.windowGeometries[id] ??
        clampWindowGeometry(
          defaultWindowGeometry(id, viewportSize.width, viewportSize.height),
          viewportSize.width,
          viewportSize.height,
        ),
    }))
    return computeOverviewTransforms(
      items,
      missionControl.width,
      missionControl.height,
    )
  }, [
    missionControl,
    persisted.windowGeometries,
    viewportSize.height,
    viewportSize.width,
    windows,
  ])

  const screenStyle = {
    "--env-wallpaper-filter": envPreset.wallpaperFilter,
    "--env-glaze": envPreset.glazeTint,
    "--env-window-tint": envPreset.windowSurfaceTint,
    "--env-menubar-bg": envPreset.menubarTint,
  } as CSSProperties

  return (
    <div
      className={`mac-desktop-shell${interactive ? " is-interactive" : ""}`}
      style={{ filter: `brightness(${persisted.brightness}%)` }}
      aria-hidden={!interactive}
    >
      <div
        ref={screenRef}
        className={`mac-screen${missionControl ? " mission-control" : ""}`}
        style={screenStyle}
        data-atmosphere={effectiveAtmosphere}
        data-node-id="121:13244"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            setWindowFocused(false)
            if (missionControlRef.current) exitMissionControl()
          }
        }}
      >
        <img
          className="mac-wallpaper"
          alt=""
          src={ASSETS.wallpaper}
          srcSet={`${ASSETS.wallpaperSmall} 1280w, ${ASSETS.wallpaper} 2560w`}
          sizes="100vw"
          decoding="async"
        />
        <div className="mac-wallpaper-glaze" aria-hidden="true" />

        <MenuBar
          activeTab={menuTab}
          windowOpen={windows[menuTab].open}
          windowMinimized={windows[menuTab].minimized}
          hasVisibleWindows={visibleWindows.length > 0}
          maximized={geometryFor(menuTab).maximized}
          brightness={persisted.brightness}
          wallpaperMode={persisted.wallpaperMode}
          effectiveAtmosphere={effectiveAtmosphere}
          reducedMotion={effectiveReducedMotion}
          startupMode={persisted.startupMode}
          onChangeBrightness={(brightness) => onUpdatePersisted({ brightness })}
          onChangeWallpaperMode={(wallpaperMode) =>
            onUpdatePersisted({ wallpaperMode })
          }
          onToggleReducedMotion={toggleReducedMotion}
          onChangeStartupMode={(startupMode) =>
            onUpdatePersisted({ startupMode })
          }
          onSelectTab={openApp}
          onOpenWindow={() => showWindow(menuTab)}
          onCloseWindow={() => closeWindow(menuTab)}
          onMinimizeWindow={() => minimizeWindow(menuTab)}
          onToggleMaximize={() => toggleMaximize(menuTab)}
          onCenterWindow={() => {
            setGeometry(menuTab, () =>
              clampWindowGeometry(defaultWindowGeometry(menuTab)),
            )
            showWindow(menuTab)
          }}
          onResetWorkspace={resetWorkspace}
          onOpenMissionControl={enterMissionControl}
          onOpenSpotlight={() => setSpotlightOpen(true)}
          onCopyShareUrl={() => copyShareUrl()}
          onReplayIntro={onReplayIntro}
          onView3DMacBook={onView3DMacBook}
          onNotify={notify}
        />

        {ALL_WINDOW_METAS.map(({ id: tab }) => {
          const route = routeFor(tab)
          return (
            <PortfolioWindow
              key={tab}
              activeTab={tab}
              aboutSubView={route.aboutSubView ?? "overview"}
              selectedProjectId={route.projectId ?? null}
              selectedExperienceId={route.experienceId ?? null}
              selectedSkillGroup={route.skillGroup ?? null}
              browserUrl={tab === "browser" ? route.browserUrl : undefined}
              windowOpen={windows[tab].open}
              windowMinimized={windows[tab].minimized}
              windowFocused={windowFocused && frontTab === tab}
              isFront={frontTab === tab}
              zIndex={12 + zOrder.indexOf(tab)}
              startupDelayMs={
                playStartupStagger ? (STARTUP_STAGGER_MS[tab] ?? null) : null
              }
              overviewTransform={overviewTransforms[tab] ?? null}
              sidebarCollapsed={persisted.sidebarCollapsed}
              geometry={geometryFor(tab)}
              githubData={githubData}
              canGoBack={historyIndex > 0}
              canGoForward={historyIndex < routeHistory.length - 1}
              onGoBack={handleGoBack}
              onGoForward={handleGoForward}
              onFocusWindow={() => {
                if (missionControlRef.current) {
                  openApp(tab)
                } else if (frontTab === tab) {
                  setWindowFocused(true)
                  depthRef.current.easeBack?.()
                } else {
                  openApp(tab)
                }
              }}
              onChangeGeometry={handleChangeGeometry}
              onOverviewKeyDown={(e) => {
                if (!missionControlRef.current) return
                const list = visibleWindowsRef.current
                const idx = list.indexOf(tab)
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  openApp(tab)
                } else if (
                  (e.key === "ArrowRight" || e.key === "ArrowDown") &&
                  list.length > 1
                ) {
                  e.preventDefault()
                  const nextTab = list[(idx + 1) % list.length]
                  screenRef.current
                    ?.querySelector<HTMLElement>(`[data-window-tab="${nextTab}"]`)
                    ?.focus()
                } else if (
                  (e.key === "ArrowLeft" || e.key === "ArrowUp") &&
                  list.length > 1
                ) {
                  e.preventDefault()
                  const prevTab = list[(idx - 1 + list.length) % list.length]
                  screenRef.current
                    ?.querySelector<HTMLElement>(`[data-window-tab="${prevTab}"]`)
                    ?.focus()
                }
              }}
              onToggleSidebar={() =>
                onUpdatePersisted((prev) => ({
                  ...prev,
                  sidebarCollapsed: !prev.sidebarCollapsed,
                }))
              }
              onSelectTab={openApp}
              onNavigate={navigateFromSearch}
              onChangeAboutSubView={(aboutSubView: AboutSubView) =>
                commitRoute({ tab: "about", aboutSubView })
              }
              onSelectProject={(projectId: string | null) =>
                commitRoute({
                  tab: "projects",
                  projectId: projectId ?? undefined,
                })
              }
              onSelectExperience={(experienceId: string | null) =>
                commitRoute({
                  tab: "experience",
                  experienceId: experienceId ?? undefined,
                })
              }
              onSelectSkillGroup={(skillGroup: SkillGroupId | null) =>
                commitRoute({
                  tab: "skills",
                  skillGroup,
                })
              }
              onChangeBrowserUrl={(browserUrl: string) =>
                commitRoute({
                  tab: "browser",
                  browserUrl,
                })
              }
              onCopyShareUrl={copyShareUrl}
              onClose={() => closeWindow(tab)}
              onMinimize={() => minimizeWindow(tab)}
              onToggleMaximize={() => toggleMaximize(tab)}
            />
          )
        })}

        <MacDock
          frontTab={frontTab}
          windows={windows}
          reducedMotion={effectiveReducedMotion}
          onSelectApp={openApp}
          onMinimizeWindow={minimizeWindow}
          onCloseWindow={closeWindow}
        />

        <SpotlightModal
          open={spotlightOpen}
          onClose={() => setSpotlightOpen(false)}
          onNavigate={navigateFromSearch}
          onView3DMacBook={onView3DMacBook}
          onReplayIntro={onReplayIntro}
          onToggleReducedMotion={toggleReducedMotion}
          onCycleWallpaper={cycleWallpaperMode}
        />

        {toast && (
          <div className="os-toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </div>
    </div>
  )
}
