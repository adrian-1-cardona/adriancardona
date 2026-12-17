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
    wallpaperFilter: "brightness(1.03) saturate(0.96) contrast(1.01)",
    glazeGradient:
      "radial-gradient(ellipse 85% 65% at 74% 18%, rgba(162, 186, 232, 0.14) 0%, rgba(18, 22, 38, 0.04) 55%, rgba(8, 10, 18, 0.22) 100%)",
    windowSurfaceTint: "rgba(32, 33, 38, 0.94)",
    menubarTint: "rgba(22, 24, 34, 0.36)",
    ambientAccent: "rgba(152, 180, 238, 0.16)",
  },
  day: {
    id: "day",
    label: "Daytime",
    hoursLabel: "12 PM – 5 PM",
    wallpaperFilter: "brightness(1.04) saturate(1.02) contrast(1.02)",
    glazeGradient:
      "radial-gradient(ellipse 90% 70% at 50% 35%, rgba(124, 140, 210, 0.09) 0%, rgba(14, 16, 28, 0.02) 60%, rgba(8, 9, 16, 0.18) 100%)",
    windowSurfaceTint: "rgba(30, 30, 33, 0.95)",
    menubarTint: "rgba(16, 17, 22, 0.34)",
    ambientAccent: "rgba(128, 152, 232, 0.14)",
  },
  sunset: {
    id: "sunset",
    label: "Sunset",
    hoursLabel: "5 PM – 8 PM",
    wallpaperFilter: "brightness(0.96) saturate(1.08) hue-rotate(-8deg)",
    glazeGradient:
      "radial-gradient(ellipse 80% 62% at 22% 82%, rgba(214, 128, 96, 0.13) 0%, rgba(82, 54, 118, 0.08) 46%, rgba(10, 10, 18, 0.28) 100%)",
    windowSurfaceTint: "rgba(33, 29, 34, 0.95)",
    menubarTint: "rgba(28, 20, 30, 0.40)",
    ambientAccent: "rgba(218, 138, 108, 0.16)",
  },
  night: {
    id: "night",
    label: "Night",
    hoursLabel: "8 PM – 6 AM",
    wallpaperFilter: "brightness(0.84) saturate(0.9) contrast(1.05)",
    glazeGradient:
      "radial-gradient(ellipse 88% 72% at 50% 42%, rgba(56, 62, 118, 0.06) 0%, rgba(8, 10, 18, 0.34) 68%, rgba(4, 5, 10, 0.5) 100%)",
    windowSurfaceTint: "rgba(26, 26, 30, 0.96)",
    menubarTint: "rgba(10, 11, 16, 0.48)",
    ambientAccent: "rgba(110, 124, 210, 0.14)",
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
