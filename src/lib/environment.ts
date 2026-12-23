export type TimeOfDay = "morning" | "day" | "sunset" | "night"

export type WallpaperMode = "auto" | TimeOfDay

interface EnvironmentPreset {
  id: TimeOfDay
  label: string
  hoursLabel: string
  wallpaperFilter: string
  glazeTint: string
  windowSurfaceTint: string
  menubarTint: string
}

export const ENVIRONMENT_PRESETS: Record<TimeOfDay, EnvironmentPreset> = {
  morning: {
    id: "morning",
    label: "Morning",
    hoursLabel: "6 AM – 12 PM",
    wallpaperFilter: "brightness(1.03) saturate(0.95) contrast(1.02)",
    glazeTint: "rgba(18, 22, 34, 0.14)",
    windowSurfaceTint: "rgba(29, 30, 35, 0.975)",
    menubarTint: "rgba(20, 22, 32, 0.42)",
  },
  day: {
    id: "day",
    label: "Daytime",
    hoursLabel: "12 PM – 5 PM",
    wallpaperFilter: "brightness(1.03) saturate(1.0) contrast(1.02)",
    glazeTint: "rgba(12, 14, 22, 0.10)",
    windowSurfaceTint: "rgba(28, 28, 32, 0.978)",
    menubarTint: "rgba(16, 17, 22, 0.38)",
  },
  sunset: {
    id: "sunset",
    label: "Sunset",
    hoursLabel: "5 PM – 8 PM",
    wallpaperFilter: "brightness(0.95) saturate(1.06) hue-rotate(-7deg)",
    glazeTint: "rgba(52, 30, 48, 0.18)",
    windowSurfaceTint: "rgba(31, 28, 33, 0.978)",
    menubarTint: "rgba(26, 19, 28, 0.44)",
  },
  night: {
    id: "night",
    label: "Night",
    hoursLabel: "8 PM – 6 AM",
    wallpaperFilter: "brightness(0.84) saturate(0.9) contrast(1.05)",
    glazeTint: "rgba(6, 8, 16, 0.42)",
    windowSurfaceTint: "rgba(24, 24, 28, 0.982)",
    menubarTint: "rgba(10, 11, 16, 0.52)",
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
