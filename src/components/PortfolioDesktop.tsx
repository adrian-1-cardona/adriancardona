import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import MacDock from "@/components/portfolio/MacDock"
import MenuBar from "@/components/portfolio/MenuBar"
import PortfolioWindow from "@/components/portfolio/PortfolioWindow"
import SpotlightModal from "@/components/portfolio/SpotlightModal"
import {
  ASSETS,
  PORTFOLIO_TABS,
  type AboutSubView,
  type SkillGroupId,
  type TabId,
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
  DEFAULT_WINDOW_GEOMETRY,
  clampWindowGeometry,
  type PersistedOsState,
  type WindowGeometry,
} from "@/lib/persistence"
import {
  buildAbsoluteShareUrl,
  buildUrlForRoute,
  parseRouteFromUrl,
  type AppRouteState,
} from "@/lib/routing"
import type { SearchNavigatePayload } from "@/lib/search"

interface PortfolioDesktopProps {
  interactive: boolean
  persisted: PersistedOsState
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
    (a.skillGroup ?? null) === (b.skillGroup ?? null)
  )
}

export default function PortfolioDesktop({
  interactive,
  persisted,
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

  const [routeHistory, setRouteHistory] = useState<AppRouteState[]>([
    initialRoute,
  ])
  const [historyIndex, setHistoryIndex] = useState(0)
  const currentRoute = routeHistory[historyIndex] ?? initialRoute

  const [windowOpen, setWindowOpen] = useState(true)
  const [windowMinimized, setWindowMinimized] = useState(false)
  const [windowFocused, setWindowFocused] = useState(true)
  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [currentHourTick, setCurrentHourTick] = useState(() =>
    new Date().getHours(),
  )
  const [githubData, setGithubData] = useState<GitHubActivityResult>(() =>
    getFallbackGitHubActivity(),
  )

  const screenRef = useRef<HTMLDivElement>(null)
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
    const controller = new AbortController()
    fetchPublicGitHubRepos(controller.signal).then((res) => {
      if (!controller.signal.aborted) setGithubData(res)
    })
    return () => controller.abort()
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
      // Very small, subtle motion range (±6px horizontal, ±4px vertical)
      parallaxRef.current.targetX = Math.max(-6, Math.min(6, -nx * 6))
      parallaxRef.current.targetY = Math.max(-4, Math.min(4, -ny * 4))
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

  // Zero-rerender RAF spatial depth when scrolling over unoccupied desktop space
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

    if (!interactive || effectiveReducedMotion || isCoarsePointerDevice()) {
      resetDepth()
      return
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
      if (depthRef.current.rafId === null) {
        depthRef.current.rafId = requestAnimationFrame(stepDepth)
      }
    }
    depthRef.current.easeBack = easeDepthBack

    const onWheel = (e: WheelEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        document.hidden ||
        window.innerWidth <= 720
      ) {
        return
      }
      const targetEl = e.target as HTMLElement | null
      if (
        targetEl?.closest(
          ".mac-window, .desktop-bar, .menu-dropdown, .spotlight-panel, .about-mac-modal, .mac-dock, .dock-context-menu, input, textarea, select, [role='dialog']",
        )
      ) {
        return
      }
      depthRef.current.target = Math.max(
        0,
        Math.min(1, depthRef.current.target + e.deltaY * 0.0018),
      )
      if (depthRef.current.rafId === null) {
        depthRef.current.rafId = requestAnimationFrame(stepDepth)
      }
    }

    window.addEventListener("wheel", onWheel, { passive: true })
    return () => {
      window.removeEventListener("wheel", onWheel)
      resetDepth()
    }
  }, [effectiveReducedMotion, interactive])

  // Validate stored window bounds whenever desktop viewport resizes
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth <= 720) return
      onUpdatePersisted((prev) => ({
        ...prev,
        windowGeometry: clampWindowGeometry(
          prev.windowGeometry,
          window.innerWidth,
          window.innerHeight,
        ),
      }))
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [onUpdatePersisted])

  // Sync browser History back/forward navigation (`popstate`)
  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromUrl(window.location) ?? {
        tab: "about",
        aboutSubView: "overview",
      }
      setRouteHistory((prev) => [...prev.slice(0, historyIndex + 1), next])
      setHistoryIndex((prev) => prev + 1)
      setWindowOpen(true)
      setWindowMinimized(false)
      setWindowFocused(true)
      depthRef.current.easeBack?.()
    }
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [historyIndex])

  const commitRoute = useCallback(
    (next: AppRouteState, pushHistory = true) => {
      setWindowOpen(true)
      setWindowMinimized(false)
      setWindowFocused(true)
      depthRef.current.easeBack?.()

      setRouteHistory((prev) => {
        const curr = prev[historyIndex]
        if (curr && routesEqual(curr, next)) return prev
        const trimmed = prev.slice(0, historyIndex + 1)
        const updated = [...trimmed, next]
        setHistoryIndex(updated.length - 1)
        if (pushHistory && typeof window !== "undefined") {
          const targetUrl = buildUrlForRoute(next)
          if (
            `${window.location.pathname}${window.location.search}` !== targetUrl
          ) {
            window.history.pushState(next, "", targetUrl)
          }
        }
        return updated
      })
    },
    [historyIndex],
  )

  const selectTab = useCallback(
    (tab: TabId) => {
      commitRoute({
        tab,
        aboutSubView: tab === "about" ? "overview" : undefined,
        skillGroup: null,
      })
    },
    [commitRoute],
  )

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
    if (historyIndex <= 0) return
    const nextIdx = historyIndex - 1
    setHistoryIndex(nextIdx)
    const target = routeHistory[nextIdx]
    if (target && typeof window !== "undefined") {
      window.history.replaceState(target, "", buildUrlForRoute(target))
    }
  }, [historyIndex, routeHistory])

  const handleGoForward = useCallback(() => {
    if (historyIndex >= routeHistory.length - 1) return
    const nextIdx = historyIndex + 1
    setHistoryIndex(nextIdx)
    const target = routeHistory[nextIdx]
    if (target && typeof window !== "undefined") {
      window.history.replaceState(target, "", buildUrlForRoute(target))
    }
  }, [historyIndex, routeHistory])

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
          target.isContentEditable)
      ) {
        return
      }
      if (!spotlightOpen && e.key >= "1" && e.key <= "5") {
        const tab = PORTFOLIO_TABS[Number(e.key) - 1]
        if (tab) selectTab(tab.id)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [interactive, selectTab, spotlightOpen])

  const screenStyle = {
    "--env-wallpaper-filter": envPreset.wallpaperFilter,
    "--env-glaze": envPreset.glazeGradient,
    "--env-window-tint": envPreset.windowSurfaceTint,
    "--env-menubar-bg": envPreset.menubarTint,
    "--env-ambient-accent": envPreset.ambientAccent,
  } as CSSProperties

  return (
    <div
      className={`mac-desktop-shell${interactive ? " is-interactive" : ""}`}
      style={{ filter: `brightness(${persisted.brightness}%)` }}
      aria-hidden={!interactive}
    >
      <div
        ref={screenRef}
        className="mac-screen"
        style={screenStyle}
        data-atmosphere={effectiveAtmosphere}
        data-node-id="121:13244"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) setWindowFocused(false)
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
          activeTab={currentRoute.tab}
          windowOpen={windowOpen}
          windowMinimized={windowMinimized}
          maximized={persisted.windowGeometry.maximized}
          openToOpportunities={persisted.openToOpportunities}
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
          onSelectTab={selectTab}
          onOpenWindow={() => {
            setWindowOpen(true)
            setWindowMinimized(false)
            setWindowFocused(true)
          }}
          onCloseWindow={() => {
            setWindowOpen(false)
            setWindowMinimized(false)
          }}
          onMinimizeWindow={() => setWindowMinimized(true)}
          onToggleMaximize={() =>
            onUpdatePersisted((prev) => ({
              ...prev,
              windowGeometry: {
                ...prev.windowGeometry,
                maximized: !prev.windowGeometry.maximized,
              },
            }))
          }
          onCenterWindow={() => {
            onUpdatePersisted({
              windowGeometry: clampWindowGeometry(DEFAULT_WINDOW_GEOMETRY),
            })
            setWindowOpen(true)
            setWindowMinimized(false)
            setWindowFocused(true)
          }}
          onToggleOpportunities={() =>
            onUpdatePersisted((prev) => ({
              ...prev,
              openToOpportunities: !prev.openToOpportunities,
            }))
          }
          onOpenSpotlight={() => setSpotlightOpen(true)}
          onCopyShareUrl={() => copyShareUrl()}
          onReplayIntro={onReplayIntro}
          onView3DMacBook={onView3DMacBook}
          onNotify={notify}
        />

        <PortfolioWindow
          activeTab={currentRoute.tab}
          aboutSubView={currentRoute.aboutSubView ?? "overview"}
          selectedProjectId={currentRoute.projectId ?? null}
          selectedExperienceId={currentRoute.experienceId ?? null}
          selectedSkillGroup={currentRoute.skillGroup ?? null}
          openToOpportunities={persisted.openToOpportunities}
          windowOpen={windowOpen}
          windowMinimized={windowMinimized}
          windowFocused={windowFocused}
          sidebarCollapsed={persisted.sidebarCollapsed}
          geometry={persisted.windowGeometry}
          githubData={githubData}
          canGoBack={historyIndex > 0}
          canGoForward={historyIndex < routeHistory.length - 1}
          onGoBack={handleGoBack}
          onGoForward={handleGoForward}
          onFocusWindow={() => {
            setWindowFocused(true)
            depthRef.current.easeBack?.()
          }}
          onChangeGeometry={(windowGeometry: WindowGeometry) =>
            onUpdatePersisted({ windowGeometry })
          }
          onToggleSidebar={() =>
            onUpdatePersisted((prev) => ({
              ...prev,
              sidebarCollapsed: !prev.sidebarCollapsed,
            }))
          }
          onSelectTab={selectTab}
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
          onToggleOpportunities={() =>
            onUpdatePersisted((prev) => ({
              ...prev,
              openToOpportunities: !prev.openToOpportunities,
            }))
          }
          onCopyShareUrl={copyShareUrl}
          onClose={() => {
            setWindowOpen(false)
            setWindowMinimized(false)
          }}
          onMinimize={() => setWindowMinimized(true)}
          onToggleMaximize={() =>
            onUpdatePersisted((prev) => ({
              ...prev,
              windowGeometry: {
                ...prev.windowGeometry,
                maximized: !prev.windowGeometry.maximized,
              },
            }))
          }
        />

        <MacDock
          activeTab={currentRoute.tab}
          windowOpen={windowOpen}
          windowMinimized={windowMinimized}
          reducedMotion={effectiveReducedMotion}
          onSelectApp={selectTab}
          onMinimizeWindow={() => setWindowMinimized(true)}
          onCloseAllWindows={() => {
            setWindowOpen(false)
            setWindowMinimized(false)
          }}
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
