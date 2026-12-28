import type { WindowId } from "@/data/portfolioOsData"
import type { WindowGeometry } from "@/lib/persistence"

export type WorkspaceLayoutMode = "three-up" | "mobile-single"

export const WORKSPACE_WINDOWS: WindowId[] = [
  "experience",
  "about",
  "resume",
]

// Focal window sits last in zOrder so it receives focus when the workspace opens
export const WORKSPACE_Z_ORDER: WindowId[] = [
  "experience",
  "resume",
  "about",
]

// Brief, understated restore cadence for first-time desktop visits (settles in ~310ms)
export const STARTUP_STAGGER_MS: Partial<Record<WindowId, number>> = {
  about: 0,
  experience: 35,
  resume: 70,
}

export interface WorkspaceLayoutPlan {
  mode: WorkspaceLayoutMode
  openWindows: WindowId[]
  zOrder: WindowId[]
  geometries: Record<WindowId, WindowGeometry>
}

const MOBILE_MAX_WIDTH = 720

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

/**
 * Computes a full-screen adaptive three-window layout (About Adrian, Work Experience, Resume).
 * - Desktop/laptop/tablet (> 720px): fills the full workspace between menu bar and Dock
 *   (About top-left, Experience bottom-left, single-page letter-proportioned Resume right).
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
        messages: mobileRect,
      },
    }
  }

  const padX = 1.0
  const gap = 1.0
  const top = 5.0
  const bottomSafe = h <= 680 ? 87.8 : 90.2
  const fullH = round2(bottomSafe - top)

  // Keep the Resume window near single-page letter ratio inside the full height
  const resumePaperHeightPx = Math.max(240, (fullH / 100) * h - 108)
  const idealResumePct = ((resumePaperHeightPx * 8.5) / 11 / 0.88 / w) * 100
  const rightW = round2(clamp(idealResumePct, 30.0, 45.0))
  const leftW = round2(100 - padX * 2 - gap - rightW)
  const rightLeft = round2(padX + leftW + gap)

  const aboutH = round2(h <= 680 ? 41.0 : h <= 840 ? 35.0 : 32.0)
  const expTop = round2(top + aboutH + gap)
  const expH = round2(bottomSafe - expTop)

  return {
    mode: "three-up",
    openWindows: [...WORKSPACE_WINDOWS],
    zOrder: [...WORKSPACE_Z_ORDER],
    geometries: {
      about: {
        left: padX,
        top,
        width: leftW,
        height: aboutH,
        maximized: false,
      },
      experience: {
        left: padX,
        top: expTop,
        width: leftW,
        height: expH,
        maximized: false,
      },
      resume: {
        left: rightLeft,
        top,
        width: rightW,
        height: fullH,
        maximized: false,
      },
      projects: {
        left: 8,
        top: 7.5,
        width: 84,
        height: 78,
        maximized: false,
      },
      skills: {
        left: 10,
        top: 9.0,
        width: 80,
        height: 75,
        maximized: false,
      },
      messages: { left: 18, top: 12, width: 64, height: 70, maximized: false },
      browser: {
        left: 10,
        top: 9.0,
        width: 80,
        height: 75,
        maximized: false,
      },
    },
  }
}
