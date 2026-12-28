import type { WindowId } from "@/data/portfolioOsData"
import type { WallpaperMode } from "@/lib/environment"
import { computeWorkspaceLayout } from "@/lib/workspaceLayout"

export type StartupMode = "auto" | "always" | "skip"

export interface WindowGeometry {
  left: number
  top: number
  width: number
  height: number
  maximized: boolean
}

export interface PersistedOsState {
  version: 1
  hasVisited: boolean
  startupMode: StartupMode
  wallpaperMode: WallpaperMode
  reducedMotionOverride: boolean | null
  brightness: number
  sidebarCollapsed: boolean
  windowLayoutRevision: number
  // Saved workspace state (present once a visitor has modified or loaded revision 5)
  openWindows?: WindowId[]
  minimizedWindows?: WindowId[]
  zOrder?: WindowId[]
  // Saved position per window; missing entries use defaultWindowGeometry()
  windowGeometries: Partial<Record<WindowId, WindowGeometry>>
}

export const STORAGE_KEY = "portfolioOS.state.v1"

// Fallback centered window rectangle
export const DEFAULT_WINDOW_GEOMETRY: WindowGeometry = {
  left: 14,
  top: 11.8,
  width: 72,
  height: 72,
  maximized: false,
}

export const STARTUP_WINDOWS: WindowId[] = [
  "experience",
  "about",
  "resume",
]

const WINDOW_IDS: WindowId[] = [
  "about",
  "experience",
  "projects",
  "skills",
  "resume",
  "browser",
  "messages",
]
const VALID_WINDOW_IDS = new Set<WindowId>(WINDOW_IDS)

export function defaultWindowGeometry(
  id: WindowId,
  viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1440,
  viewportHeight = typeof window !== "undefined" ? window.innerHeight : 900,
): WindowGeometry {
  return computeWorkspaceLayout(viewportWidth, viewportHeight).geometries[id]
}

// Bump whenever the default window layout changes so visitors receive the new layout once
export const WINDOW_LAYOUT_REVISION = 10

export const DEFAULT_PERSISTED_STATE: PersistedOsState = {
  version: 1,
  hasVisited: false,
  startupMode: "auto",
  wallpaperMode: "auto",
  reducedMotionOverride: null,
  brightness: 100,
  sidebarCollapsed: true,
  windowLayoutRevision: WINDOW_LAYOUT_REVISION,
  windowGeometries: {},
}

const VALID_WALLPAPER_MODES = new Set<WallpaperMode>([
  "auto",
  "morning",
  "day",
  "sunset",
  "night",
])

const VALID_STARTUP_MODES = new Set<StartupMode>(["auto", "always", "skip"])

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

/**
 * Ensures stored or dragged window dimensions remain usable and visible within
 * the current desktop bounds (below menu bar, above Dock).
 */
export function clampWindowGeometry(
  raw: Partial<WindowGeometry> | undefined,
  viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1440,
  viewportHeight = typeof window !== "undefined" ? window.innerHeight : 900,
): WindowGeometry {
  const safeW = Math.max(320, viewportWidth)
  const safeH = Math.max(400, viewportHeight)

  const minWidthPct = Math.min(94, Math.max(24, (320 / safeW) * 100))
  const minHeightPct = Math.min(82, Math.max(30, (196 / safeH) * 100))

  const width = clampNumber(
    typeof raw?.width === "number" ? raw.width : DEFAULT_WINDOW_GEOMETRY.width,
    minWidthPct,
    98,
  )
  const height = clampNumber(
    typeof raw?.height === "number"
      ? raw.height
      : DEFAULT_WINDOW_GEOMETRY.height,
    minHeightPct,
    87,
  )

  // Keep the full window within visible horizontal and vertical desktop bounds
  const maxLeft = Math.max(0.5, 99 - width)
  const left = clampNumber(
    typeof raw?.left === "number" ? raw.left : DEFAULT_WINDOW_GEOMETRY.left,
    0.5,
    maxLeft,
  )

  const maxTop = Math.max(5, 92 - Math.min(height, 84))
  const top = clampNumber(
    typeof raw?.top === "number" ? raw.top : DEFAULT_WINDOW_GEOMETRY.top,
    5,
    maxTop,
  )

  return {
    left: Math.round(left * 100) / 100,
    top: Math.round(top * 100) / 100,
    width: Math.round(width * 100) / 100,
    height: Math.round(height * 100) / 100,
    maximized: Boolean(raw?.maximized),
  }
}

function sanitizeWindowIdList(value: unknown): WindowId[] | undefined {
  if (!Array.isArray(value)) return undefined
  const seen = new Set<WindowId>()
  for (const item of value) {
    if (typeof item === "string" && VALID_WINDOW_IDS.has(item as WindowId)) {
      seen.add(item as WindowId)
    }
  }
  return Array.from(seen)
}

export function sanitizePersistedState(raw: unknown): PersistedOsState {
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_PERSISTED_STATE,
    }
  }
  const obj = raw as Record<string, unknown>

  const wallpaperMode = VALID_WALLPAPER_MODES.has(
    obj.wallpaperMode as WallpaperMode,
  )
    ? (obj.wallpaperMode as WallpaperMode)
    : "auto"

  const startupMode = VALID_STARTUP_MODES.has(obj.startupMode as StartupMode)
    ? (obj.startupMode as StartupMode)
    : "auto"

  const reducedMotionOverride =
    typeof obj.reducedMotionOverride === "boolean"
      ? obj.reducedMotionOverride
      : null

  const brightness = clampNumber(
    typeof obj.brightness === "number" ? obj.brightness : 100,
    70,
    115,
  )

  // Geometry & workspace state saved under an older revision is dropped so the new default workspace shows
  const sameRevision = obj.windowLayoutRevision === WINDOW_LAYOUT_REVISION
  const windowGeometries: Partial<Record<WindowId, WindowGeometry>> = {}
  const rawGeometries = obj.windowGeometries as
    | Record<string, unknown>
    | undefined
  if (sameRevision && rawGeometries && typeof rawGeometries === "object") {
    for (const id of WINDOW_IDS) {
      const g = rawGeometries[id]
      if (g && typeof g === "object") {
        windowGeometries[id] = clampWindowGeometry(g as Partial<WindowGeometry>)
      }
    }
  }

  return {
    version: 1,
    hasVisited: Boolean(obj.hasVisited),
    startupMode,
    wallpaperMode,
    reducedMotionOverride,
    brightness,
    sidebarCollapsed: sameRevision ? Boolean(obj.sidebarCollapsed) : true,
    windowLayoutRevision: WINDOW_LAYOUT_REVISION,
    openWindows: sameRevision ? sanitizeWindowIdList(obj.openWindows) : undefined,
    minimizedWindows: sameRevision
      ? sanitizeWindowIdList(obj.minimizedWindows)
      : undefined,
    zOrder: sameRevision ? sanitizeWindowIdList(obj.zOrder) : undefined,
    windowGeometries,
  }
}

export function loadPersistedState(): PersistedOsState {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return sanitizePersistedState(null)
    }
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return sanitizePersistedState(null)
    return sanitizePersistedState(JSON.parse(raw))
  } catch {
    return sanitizePersistedState(null)
  }
}

export function savePersistedState(state: PersistedOsState): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
}
