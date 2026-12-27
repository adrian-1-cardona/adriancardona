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

// Brief, understated restore cadence for first-time desktop visits (settles in ~345ms)
export const STARTUP_STAGGER_MS: Partial<Record<WindowId, number>> = {
  about: 0,
  experience: 35,
  resume: 70,
  browser: 105,
}

export interface WorkspaceLayoutPlan {
  mode: WorkspaceLayoutMode
  openWindows: WindowId[]
  zOrder: WindowId[]
  geometries: Record<WindowId, WindowGeometry>
}

const FOUR_UP_MIN_WIDTH = 1080
const FOUR_UP_MIN_HEIGHT = 600
const MOBILE_MAX_WIDTH = 720

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

/**
 * Computes an adaptive, art-directed default workspace layout for the viewport.
 * - Desktop (>= 1100x660): four distinct macOS windows proportioned to their content
 *   with staggered vertical offsets so they feel intentionally arranged rather than tiled.
 * - Compact laptops / tablets (721..1099px or short heights): readable cascaded stack.
 * - Mobile (<= 720px): single full-screen About window with Dock/drawer navigation.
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
    const aspect = w / h
    // Keep the Resume window close to single-page letter proportion across 16:10 and 16:9 screens
    const rightW = round2(
      clamp(29.8 - Math.max(0, aspect - 1.6) * 21, 25.0, 30.2),
    )
    const rightLeft = round2(100 - rightW - 2.4)
    const resumeTop = aspect >= 1.72 ? 6.4 : 6.2
    const resumeHeight = aspect >= 1.72 ? 77.6 : 79.4

    const expLeft = 2.2
    const expTop = 5.0
    const expHeight = 49.0
    const leftSpan = rightLeft - expLeft - 2.2
    const expW = round2(clamp(leftSpan * 0.495, 29.0, 34.0))

    // About sits lower and framed by wallpaper so top edges do not form a flat bento grid;
    // on short laptop viewports (<= 680px tall), lift slightly so all links stay unclipped
    const aboutLeft = round2(expLeft + expW + 1.8)
    const aboutW = round2(rightLeft - aboutLeft - 2.2)
    const isShort = h <= 680
    const aboutTop = isShort ? 6.0 : aspect >= 1.72 ? 11.6 : 12.6
    const aboutHeight = isShort ? 47.8 : aspect >= 1.72 ? 39.2 : 36.8

    // Browser is indented slightly from Experience for a natural stepped desk rhythm
    const browserLeft = 4.2
    const browserW = round2(rightLeft - browserLeft - 2.0)
    const browserTop = 55.6
    const browserHeight = 33.4

    return {
      mode: "four-up",
      openWindows: [...WORKSPACE_WINDOWS],
      zOrder: [...WORKSPACE_Z_ORDER],
      geometries: {
        experience: {
          left: expLeft,
          top: expTop,
          width: expW,
          height: expHeight,
          maximized: false,
        },
        about: {
          left: aboutLeft,
          top: aboutTop,
          width: aboutW,
          height: aboutHeight,
          maximized: false,
        },
        browser: {
          left: browserLeft,
          top: browserTop,
          width: browserW,
          height: browserHeight,
          maximized: false,
        },
        resume: {
          left: rightLeft,
          top: resumeTop,
          width: rightW,
          height: resumeHeight,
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

  // Compact laptop / tablet landscape: readable fanned stack so all four windows stay visible
  const stackW = w <= 900 ? 78 : 66
  const stackH = 70
  const baseLeft = 4.0
  const baseTop = 6.2

  const slotRect = (slot: number): WindowGeometry => ({
    left: round2(Math.min(98 - stackW, Math.max(1, baseLeft + slot * 4.2))),
    top: round2(Math.min(88 - stackH, baseTop + slot * 2.8)),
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
