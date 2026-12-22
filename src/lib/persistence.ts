import type { TabId } from "@/data/portfolioOsData"
import type { WallpaperMode } from "@/lib/environment"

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
  // Saved position per window; missing entries use defaultWindowGeometry()
  windowGeometries: Partial<Record<TabId, WindowGeometry>>
}

export const STORAGE_KEY = "portfolioOS.state.v1"

// 80% x 78%, vertically centered in the space between the menu bar and the Dock
export const DEFAULT_WINDOW_GEOMETRY: WindowGeometry = {
  left: 10,
  top: 8.8,
  width: 80,
  height: 78,
  maximized: false,
}

// Only About opens at startup; visitors open the other windows themselves
export const STARTUP_WINDOWS: TabId[] = ["about"]

const TAB_IDS: TabId[] = ["about", "experience", "projects", "skills", "resume"]

// Each window opens at its own offset so stacked windows never fully cover each other
const CASCADE_ORDER: TabId[] = ["about", "experience", "projects", "skills", "resume"]

// About is centered between the menu bar and Dock; later windows step down and right from it
export function defaultWindowGeometry(tab: TabId): WindowGeometry {
  const slot = Math.max(0, CASCADE_ORDER.indexOf(tab))
  return {
    ...DEFAULT_WINDOW_GEOMETRY,
    left: 14 + slot * 2,
    top: Math.round((11.8 + slot * 0.8) * 100) / 100,
    width: 72,
    height: 72,
  }
}

// Bump whenever the default window layout changes so returning visitors get it once
export const WINDOW_LAYOUT_REVISION = 4

export const DEFAULT_PERSISTED_STATE: PersistedOsState = {
  version: 1,
  hasVisited: false,
  startupMode: "auto",
  wallpaperMode: "auto",
  reducedMotionOverride: null,
  brightness: 100,
  sidebarCollapsed: false,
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

  const minWidthPct = Math.min(94, Math.max(26, (360 / safeW) * 100))
  const minHeightPct = Math.min(82, Math.max(38, (360 / safeH) * 100))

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
    ? obj.wallpaperMode as WallpaperMode
    : "auto"

  const startupMode = VALID_STARTUP_MODES.has(obj.startupMode as StartupMode)
    ? obj.startupMode as StartupMode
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

  // Geometry saved under an older default layout is dropped so the current layout shows
  const windowGeometries: Partial<Record<TabId, WindowGeometry>> = {}
  const rawGeometries = obj.windowGeometries as Record<string, unknown> | undefined
  if (obj.windowLayoutRevision === WINDOW_LAYOUT_REVISION && rawGeometries && typeof rawGeometries === "object") {
    for (const tab of TAB_IDS) {
      const g = rawGeometries[tab]
      if (g && typeof g === "object") {
        windowGeometries[tab] = clampWindowGeometry(g as Partial<WindowGeometry>)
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
    sidebarCollapsed: Boolean(obj.sidebarCollapsed),
    windowLayoutRevision: WINDOW_LAYOUT_REVISION,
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
