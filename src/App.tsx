import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react"
import PortfolioDesktop from "@/components/PortfolioDesktop"
import {
  isCoarsePointerDevice,
  prefersSystemReducedMotion,
} from "@/lib/environment"
import {
  loadPersistedState,
  savePersistedState,
  type PersistedOsState,
} from "@/lib/persistence"
import { parseRouteFromUrl } from "@/lib/routing"

export type EntryStage = "entering" | "inside" | "outside"

const MacBookCanvas = lazy(() => import("@/components/MacBookCanvas"))

function determineInitialStage(
  persisted: PersistedOsState,
  effectiveReducedMotion: boolean,
): EntryStage {
  if (typeof window === "undefined") return "inside"
  if (effectiveReducedMotion) return "inside"
  if (parseRouteFromUrl(window.location) !== null) return "inside"
  if (persisted.startupMode === "skip") return "inside"
  if (persisted.startupMode === "auto") {
    if (persisted.hasVisited) return "inside"
    // Adapt narrow touch viewports directly into the iOS-inspired shell
    if (window.innerWidth <= 720 || isCoarsePointerDevice()) return "inside"
  }
  return "entering"
}

export default function App() {
  const [persisted, setPersisted] = useState<PersistedOsState>(() => {
    const loaded = loadPersistedState()
    if (
      typeof window !== "undefined" &&
      !loaded.hasVisited &&
      determineInitialStage(
        loaded,
        loaded.reducedMotionOverride ?? prefersSystemReducedMotion(),
      ) === "inside"
    ) {
      const next = { ...loaded, hasVisited: true }
      savePersistedState(next)
      return next
    }
    return loaded
  })
  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(() =>
    prefersSystemReducedMotion(),
  )

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onChange = (e: MediaQueryListEvent) =>
      setSystemReducedMotion(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const effectiveReducedMotion = useMemo(
    () => persisted.reducedMotionOverride ?? systemReducedMotion,
    [persisted.reducedMotionOverride, systemReducedMotion],
  )

  const [stage, setStage] = useState<EntryStage>(() =>
    determineInitialStage(
      persisted,
      persisted.reducedMotionOverride ?? prefersSystemReducedMotion(),
    ),
  )

  // Keep 3D Three.js chunk unmounted until needed (first-time intro or explicit 3D inspection)
  const [canvasMounted, setCanvasMounted] = useState<boolean>(
    () => stage !== "inside",
  )

  const updatePersisted = useCallback(
    (
      updater: Partial<PersistedOsState> | ((
        prev: PersistedOsState,
      ) => PersistedOsState),
    ) => {
      setPersisted((prev) => {
        const next =
          typeof updater === "function"
            ? updater(prev)
            : { ...prev, ...updater }
        savePersistedState(next)
        return next
      })
    },
    [],
  )

  const completeEntry = useCallback(() => {
    document.documentElement.style.setProperty("--entry-opacity", "1")
    setStage("inside")
    updatePersisted((prev) =>
      prev.hasVisited ? prev : { ...prev, hasVisited: true },
    )
  }, [updatePersisted])

  useEffect(() => {
    if (stage === "inside") {
      document.documentElement.style.setProperty("--entry-opacity", "1")
    }
  }, [stage])

  // Allow skipping during Suspense chunk load and guarantee content never stalls
  useEffect(() => {
    if (stage !== "entering") return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === "Shift") return
      e.preventDefault()
      completeEntry()
    }
    window.addEventListener("keydown", onKeyDown)

    const fallbackId = window.setTimeout(() => {
      completeEntry()
    }, 3400)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.clearTimeout(fallbackId)
    }
  }, [completeEntry, stage])

  const handleRequestEnter = useCallback(() => {
    setCanvasMounted(true)
    setStage("entering")
  }, [])

  const handleReplayIntro = useCallback(() => {
    if (effectiveReducedMotion) {
      completeEntry()
      return
    }
    setCanvasMounted(true)
    setStage("entering")
  }, [completeEntry, effectiveReducedMotion])

  const handleView3DMacBook = useCallback(() => {
    setCanvasMounted(true)
    setStage("outside")
  }, [])

  return (
    <main
      className={`portfolio-os-root${
        effectiveReducedMotion ? " reduced-motion" : ""
      }`}
    >
      <div className="studio-backdrop" aria-hidden="true" />

      {canvasMounted && (
        <Suspense
          fallback={
            stage === "entering" ? (
              <div className="macbook-stage stage-entering">
                <div className="boot-overlay">
                  <button
                    type="button"
                    className="boot-label"
                    onClick={completeEntry}
                  >
                    <span className="boot-dot" />
                    <span>OPENING PORTFOLIOOS…</span>
                    <small>CLICK OR PRESS ANY KEY TO SKIP</small>
                  </button>
                </div>
              </div>
            ) : null
          }
        >
          <MacBookCanvas
            stage={stage}
            reducedMotion={effectiveReducedMotion}
            onEnterComplete={completeEntry}
            onRequestEnter={handleRequestEnter}
          />
        </Suspense>
      )}

      <PortfolioDesktop
        interactive={stage === "inside"}
        persisted={persisted}
        effectiveReducedMotion={effectiveReducedMotion}
        onUpdatePersisted={updatePersisted}
        onReplayIntro={handleReplayIntro}
        onView3DMacBook={handleView3DMacBook}
      />
    </main>
  )
}
