import type { WindowId } from "@/data/portfolioOsData"
import type { WindowGeometry } from "@/lib/persistence"

export type WorkspaceLayoutMode = "four-up" | "compact-stack" | "mobile-single"

export const WORKSPACE_WINDOWS: WindowId[] = [
  "experience",
  "about",
  "resume",
  "browser",
]

// Focal window sits last in zOrder so it receives focus when the workspace opens
export const WORKSPACE_Z_ORDER: WindowId[] = [
  "experience",
  "browser",
  "resume",
  "about",
]

// Crisp staggered launch order for the four-window workspace (settles in ~830ms)
export const STARTUP_STAGGER_MS: Partial<Record<WindowId, number>> = {
  about: 0,
  experience: 90,
  resume: 180,
  browser: 270,
}

export function isDefaultFourUpSet(openWindows: WindowId[] | undefined): boolean {
  if (!openWindows) return true
  if (openWindows.length !== WORKSPACE_WINDOWS.length) return false
  const expected = new Set(WORKSPACE_WINDOWS)
  return openWindows.every((id) => expected.has(id))
}

export interface WorkspaceLayoutPlan {
  mode: WorkspaceLayoutMode
  openWindows: WindowId[]
  zOrder: WindowId[]
  geometries: Record<WindowId, WindowGeometry>
}

// Safe desktop bounds in percent (clear of menu bar at top and Dock at bottom)
const SAFE = {
  left: 2.0,
  top: 5.6,
  width: 96.0,
  height: 83.6,
  gapX: 1.4,
  gapY: 2.0,
}

const FOUR_UP_MIN_WIDTH = 1100
const FOUR_UP_MIN_HEIGHT = 660
const MOBILE_MAX_WIDTH = 720

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Computes the default adaptive workspace layout for a given viewport size.
 * - Large/standard desktops (>= 1100x660): four non-overlapping tiled windows matching the
 *   approved workspace (Experience + About top row, wide LinkedIn Browser below, tall Resume right).
 * - Compact laptops / tablets (721..1099px or short heights): readable cascaded stack so no
 *   window is squeezed below usable reading width.
 * - Mobile (<= 720px): single full-screen About window (all apps remain reachable in Dock/drawer).
 */
export function computeWorkspaceLayout(
  viewportWidth: number,
  viewportHeight: number,
): WorkspaceLayoutPlan {
  const w = Math.max(320, viewportWidth || 1440)
  const h = Math.max(400, viewportHeight || 900)

  if (w <= MOBILE_MAX_WIDTH) {
    const mobileRect: WindowGeometry = {
      left: 2,
      top: 6,
      width: 96,
      height: 80,
      maximized: false,
    }
    return {
      mode: "mobile-single",
      openWindows: ["about"],
      zOrder: ["about"],
      geometries: {
        about: mobileRect,
        experience: mobileRect,
        projects: mobileRect,
        skills: mobileRect,
        resume: mobileRect,
        browser: mobileRect,
      },
    }
  }

  if (w >= FOUR_UP_MIN_WIDTH && h >= FOUR_UP_MIN_HEIGHT) {
    const rightW = round2(30.8)
    const leftGroupW = round2(SAFE.width - rightW - SAFE.gapX) // 63.8
    const colW = round2((leftGroupW - SAFE.gapX) / 2) // 31.2
    const topH = round2(42.6)
    const bottomH = round2(SAFE.height - topH - SAFE.gapY) // 39.0
    const bottomTop = round2(SAFE.top + topH + SAFE.gapY) // 50.2
    const rightLeft = round2(SAFE.left + leftGroupW + SAFE.gapX) // 67.2

    return {
      mode: "four-up",
      openWindows: [...WORKSPACE_WINDOWS],
      zOrder: [...WORKSPACE_Z_ORDER],
      geometries: {
        experience: {
          left: SAFE.left,
          top: SAFE.top,
          width: colW,
          height: topH,
          maximized: false,
        },
        about: {
          left: round2(SAFE.left + colW + SAFE.gapX),
          top: SAFE.top,
          width: colW,
          height: topH,
          maximized: false,
        },
        browser: {
          left: SAFE.left,
          top: bottomTop,
          width: leftGroupW,
          height: bottomH,
          maximized: false,
        },
        resume: {
          left: rightLeft,
          top: SAFE.top,
          width: rightW,
          height: SAFE.height,
          maximized: false,
        },
        projects: {
          left: 14,
          top: 9.5,
          width: 72,
          height: 74,
          maximized: false,
        },
        skills: {
          left: 16,
          top: 11.2,
          width: 70,
          height: 72,
          maximized: false,
        },
      },
    }
  }

  // Compact laptop / tablet landscape: readable cascaded stack instead of 4 cramped tiles
  const stackW = w <= 900 ? 82 : 70
  const stackH = 72
  const baseLeft = Math.round(((100 - stackW) / 2 - 3) * 100) / 100
  const baseTop = 7.5

  const slotRect = (slot: number): WindowGeometry => ({
    left: round2(Math.min(98 - stackW, Math.max(1, baseLeft + slot * 2.2))),
    top: round2(Math.min(90 - stackH, baseTop + slot * 1.6)),
    width: stackW,
    height: stackH,
    maximized: false,
  })

  return {
    mode: "compact-stack",
    openWindows: [...WORKSPACE_WINDOWS],
    zOrder: [...WORKSPACE_Z_ORDER],
    geometries: {
      experience: slotRect(0),
      browser: slotRect(1),
      resume: slotRect(2),
      about: slotRect(3),
      projects: slotRect(2),
      skills: slotRect(3),
    },
  }
}
