export const LINKEDIN_PROFILE_URL = "https://www.linkedin.com/in/adrian-cardona/"

export type BrowserTargetKind =
  | "linkedin-preview"
  | "embeddable"
  | "snapshot-fallback"
  | "self"
  | "external-only"

export interface BrowserBookmark {
  id: string
  label: string
  url: string
}

export const BROWSER_BOOKMARKS: BrowserBookmark[] = [
  { id: "linkedin", label: "LinkedIn", url: LINKEDIN_PROFILE_URL },
  {
    id: "guppty",
    label: "Guppty Docs",
    url: "https://adrian-1-cardona.github.io/Guppty/",
  },
  { id: "gitex", label: "Gitex", url: "https://gitex.dev/" },
  {
    id: "github",
    label: "GitHub",
    url: "https://github.com/adrian-1-cardona",
  },
]

// Hosts verified directly via HTTP headers to permit iframe embedding (no X-Frame-Options / frame-ancestors).
const EMBEDDABLE_HOSTS = new Set(["adrian-1-cardona.github.io"])

// Hosts verified to block framing where PortfolioOS has a real local snapshot.
const SNAPSHOT_FALLBACKS: Record<string, { image: string, alt: string, note: string }> = {
  "gitex.dev": {
    image: "/assets/gitex-preview.webp",
    alt: "Gitex workspace snapshot at gitex.dev",
    note: "gitex.dev restricts iframe embedding (X-Frame-Options: DENY).",
  },
  "www.gitex.dev": {
    image: "/assets/gitex-preview.webp",
    alt: "Gitex workspace snapshot at gitex.dev",
    note: "gitex.dev restricts iframe embedding (X-Frame-Options: DENY).",
  },
}

const PORTFOLIO_HOSTS = new Set(["adriancardona.tech", "www.adriancardona.tech"])

export interface UrlValidationResult {
  ok: true
  url: string
}

export interface UrlValidationError {
  ok: false
  error: string
}

/**
 * Normalizes and validates user-entered or deep-linked browser URLs.
 * Restricts strictly to HTTP/HTTPS and rejects executable schemes (javascript:, data:, etc.).
 */
export function validateBrowserUrl(
  raw: string,
): UrlValidationResult | UrlValidationError {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { ok: false, error: "Enter a website address (http or https)." }
  }

  // Reject explicit non-http(s) schemes before attempting prefixing
  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(trimmed)
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase()
    if (scheme !== "http" && scheme !== "https") {
      return {
        ok: false,
        error: `Blocked unsupported URL scheme (${scheme}:). Only http and https are allowed.`,
      }
    }
  }

  const candidate = schemeMatch ? trimmed : `https://${trimmed}`

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        ok: false,
        error: "Only http and https URLs are supported.",
      }
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return {
        ok: false,
        error: "Enter a valid web domain (for example, github.com/adrian-1-cardona).",
      }
    }
    return { ok: true, url: parsed.toString() }
  } catch {
    return {
      ok: false,
      error: "That does not look like a valid web address.",
    }
  }
}

export function formatAddressDisplay(url: string): string {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, "")
    const path = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/$/, "")
    return `${host}${path}`
  } catch {
    return url
  }
}

export interface ClassifiedBrowserTarget {
  kind: BrowserTargetKind
  url: string
  host: string
  display: string
  reason?: string
  snapshot?: { image: string, alt: string, note: string }
}

export function classifyBrowserTarget(
  url: string,
  currentOrigin?: string,
): ClassifiedBrowserTarget {
  const parsed = new URL(url)
  const host = parsed.hostname.toLowerCase()
  const bareHost = host.replace(/^www\./, "")
  const normalizedPath = parsed.pathname.replace(/\/+$/, "").toLowerCase()
  const display = formatAddressDisplay(url)

  // Match Adrian's public LinkedIn profile for the honest local preview card
  if (
    bareHost === "linkedin.com" &&
    normalizedPath === "/in/adrian-cardona"
  ) {
    return {
      kind: "linkedin-preview",
      url,
      host,
      display,
      reason:
        "LinkedIn does not permit full profile embedding inside third-party frames.",
    }
  }

  // Prevent recursive iframe loading of this portfolio itself
  if (
    PORTFOLIO_HOSTS.has(host) ||
    (currentOrigin && parsed.origin === currentOrigin)
  ) {
    return {
      kind: "self",
      url,
      host,
      display,
      reason:
        "You are already inside PortfolioOS. Use the Dock or sidebar to switch windows directly.",
    }
  }

  if (EMBEDDABLE_HOSTS.has(host)) {
    return { kind: "embeddable", url, host, display }
  }

  if (host in SNAPSHOT_FALLBACKS) {
    return {
      kind: "snapshot-fallback",
      url,
      host,
      display,
      snapshot: SNAPSHOT_FALLBACKS[host],
      reason: SNAPSHOT_FALLBACKS[host].note,
    }
  }

  if (bareHost === "github.com") {
    return {
      kind: "external-only",
      url,
      host,
      display,
      reason:
        "GitHub restricts iframe embedding (X-Frame-Options: DENY). Open it in a browser tab instead.",
    }
  }

  if (bareHost === "linkedin.com") {
    return {
      kind: "external-only",
      url,
      host,
      display,
      reason:
        "LinkedIn restricts iframe embedding. Open this page in a browser tab instead.",
    }
  }

  return {
    kind: "external-only",
    url,
    host,
    display,
    reason:
      "This site is not verified for safe iframe embedding. Open it in a browser tab instead.",
  }
}
