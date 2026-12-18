export type TimeOfDay = "morning" | "day" | "sunset" | "night"

export type WallpaperMode = "auto" | TimeOfDay

export interface EnvironmentPreset {
  id: TimeOfDay
  label: string
  hoursLabel: string
  wallpaperFilter: string
  glazeGradient: string
  windowSurfaceTint: string
  menubarTint: string
  ambientAccent: string
}

export const ENVIRONMENT_PRESETS: Record<TimeOfDay, EnvironmentPreset> = {
  morning: {
    id: "morning",
    label: "Morning",
    hoursLabel: "6 AM – 12 PM",
    wallpaperFilter: "brightness(1.03) saturate(0.95) contrast(1.02)",
    glazeGradient:
      "radial-gradient(ellipse 86% 68% at 74% 18%, rgba(164, 190, 236, 0.15) 0%, rgba(18, 22, 38, 0.05) 56%, rgba(8, 10, 18, 0.24) 100%)",
    windowSurfaceTint: "rgba(29, 30, 35, 0.94)",
    menubarTint: "rgba(20, 22, 32, 0.42)",
    ambientAccent: "rgba(152, 180, 238, 0.14)",
  },
  day: {
    id: "day",
    label: "Daytime",
    hoursLabel: "12 PM – 5 PM",
    wallpaperFilter: "brightness(1.03) saturate(1.0) contrast(1.02)",
    glazeGradient:
      "radial-gradient(ellipse 92% 72% at 50% 34%, rgba(126, 144, 214, 0.10) 0%, rgba(14, 16, 28, 0.04) 58%, rgba(8, 9, 16, 0.22) 100%)",
    windowSurfaceTint: "rgba(28, 28, 32, 0.95)",
    menubarTint: "rgba(16, 17, 22, 0.38)",
    ambientAccent: "rgba(128, 152, 232, 0.12)",
  },
  sunset: {
    id: "sunset",
    label: "Sunset",
    hoursLabel: "5 PM – 8 PM",
    wallpaperFilter: "brightness(0.95) saturate(1.06) hue-rotate(-7deg)",
    glazeGradient:
      "radial-gradient(ellipse 82% 64% at 22% 82%, rgba(208, 126, 94, 0.13) 0%, rgba(76, 52, 112, 0.08) 46%, rgba(10, 10, 18, 0.30) 100%)",
    windowSurfaceTint: "rgba(31, 28, 33, 0.95)",
    menubarTint: "rgba(26, 19, 28, 0.44)",
    ambientAccent: "rgba(218, 138, 108, 0.14)",
  },
  night: {
    id: "night",
    label: "Night",
    hoursLabel: "8 PM – 6 AM",
    wallpaperFilter: "brightness(0.84) saturate(0.9) contrast(1.05)",
    glazeGradient:
      "radial-gradient(ellipse 88% 72% at 50% 42%, rgba(56, 62, 118, 0.07) 0%, rgba(8, 10, 18, 0.36) 68%, rgba(4, 5, 10, 0.54) 100%)",
    windowSurfaceTint: "rgba(24, 24, 28, 0.96)",
    menubarTint: "rgba(10, 11, 16, 0.52)",
    ambientAccent: "rgba(110, 124, 210, 0.12)",
  },
}

export function resolveTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours()
  if (hour >= 6 && hour < 12) return "morning"
  if (hour >= 12 && hour < 17) return "day"
  if (hour >= 17 && hour < 20) return "sunset"
  return "night"
}

export function resolveEffectiveTimeOfDay(
  mode: WallpaperMode,
  date: Date = new Date(),
): TimeOfDay {
  return mode === "auto" ? resolveTimeOfDay(date) : mode
}

export function prefersSystemReducedMotion(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function isCoarsePointerDevice(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false
  }
  return window.matchMedia("(pointer: coarse)").matches
}
