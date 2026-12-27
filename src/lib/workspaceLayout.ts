import type { WindowId } from "@/data/portfolioOsData"
import type { WindowGeometry } from "@/lib/persistence"

export type WorkspaceLayoutMode = "four-up" | "compact-spread" | "mobile-single"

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

  // Compact desktop / tablet (721..1079px wide or short height): spread all four windows in a 2x2 layout so none are buried behind About
  const colGap = 2.0
  const sidePad = 2.0
  const halfW = round2((100 - sidePad * 2 - colGap) / 2) // 47.0

  return {
    mode: "compact-spread",
    openWindows: [...WORKSPACE_WINDOWS],
    zOrder: [...WORKSPACE_Z_ORDER],
    geometries: {
      experience: {
        left: sidePad,
        top: 5.4,
        width: halfW,
        height: 41.0,
        maximized: false,
      },
      about: {
        left: round2(sidePad + halfW + colGap),
        top: 6.4,
        width: halfW,
        height: 39.2,
        maximized: false,
      },
      browser: {
        left: sidePad,
        top: 48.2,
        width: halfW,
        height: 40.4,
        maximized: false,
      },
      resume: {
        left: round2(sidePad + halfW + colGap),
        top: 47.4,
        width: halfW,
        height: 41.2,
        maximized: false,
      },
      projects: {
        left: 8,
        top: 8.5,
        width: 84,
        height: 76,
        maximized: false,
      },
      skills: {
        left: 10,
        top: 10.2,
        width: 80,
        height: 74,
        maximized: false,
      },
    },
  }
}
