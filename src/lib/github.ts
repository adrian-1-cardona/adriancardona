export interface PublicGitHubRepo {
  name: string
  htmlUrl: string
  homepage: string | null
  description: string | null
  language: string | null
  stars: number
  forks: number
  pushedAt: string
}

export interface GitHubActivityResult {
  reposByName: Record<string, PublicGitHubRepo>
  latestRepos: PublicGitHubRepo[]
  fetchedAt: number
  fromCache: boolean
  rateLimited: boolean
}

const GITHUB_USER = "adrian-1-cardona"
const CACHE_KEY = "portfolioOS.github.v1"
const CACHE_TTL_MS = 30 * 60 * 1000
const RATE_LIMIT_COOLDOWN_MS = 15 * 60 * 1000
const MAX_COOLDOWN_MS = 60 * 60 * 1000

const FALLBACK_REPOS: PublicGitHubRepo[] = [
  {
    name: "overcooked-ai-research",
    htmlUrl: "https://github.com/adrian-1-cardona/overcooked-ai-research",
    homepage: null,
    description: "Overcooked AI Research (Python)",
    language: "Python",
    stars: 0,
    forks: 0,
    pushedAt: "2026-12-14T08:35:20Z",
  },
  {
    name: "Guppty",
    htmlUrl: "https://github.com/adrian-1-cardona/Guppty",
    homepage: "https://adrian-1-cardona.github.io/Guppty/",
    description: "The Guppty Programming Language (Rust)",
    language: "Rust",
    stars: 0,
    forks: 0,
    pushedAt: "2026-12-03T23:13:54Z",
  },
]

interface StoredGitHubCache {
  fetchedAt: number
  etag?: string
  cooldownUntil?: number
  repos: PublicGitHubRepo[]
}

let inFlightRequest: Promise<GitHubActivityResult> | null = null

export function resetGitHubClientState(): void {
  inFlightRequest = null
}

function indexByName(
  repos: PublicGitHubRepo[],
): Record<string, PublicGitHubRepo> {
  const map: Record<string, PublicGitHubRepo> = {}
  for (const repo of repos) {
    map[repo.name.toLowerCase()] = repo
  }
  return map
}

export function getFallbackGitHubActivity(): GitHubActivityResult {
  return {
    reposByName: indexByName(FALLBACK_REPOS),
    latestRepos: FALLBACK_REPOS,
    fetchedAt: 0,
    fromCache: false,
    rateLimited: false,
  }
}

function readCachedGitHub(): StoredGitHubCache | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null
    const raw = window.localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredGitHubCache
    if (
      !Array.isArray(parsed?.repos) ||
      typeof parsed?.fetchedAt !== "number"
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

function writeCachedGitHub(entry: StoredGitHubCache): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(entry))
  } catch {
    // Ignore storage quota issues
  }
}

function computeRateLimitCooldownUntil(
  response: Response,
  now: number,
): number {
  const resetHeader = response.headers?.get?.("x-ratelimit-reset")
  if (resetHeader) {
    const resetSeconds = Number(resetHeader)
    if (Number.isFinite(resetSeconds) && resetSeconds > 0) {
      const resetMs = resetSeconds * 1000
      if (resetMs > now) {
        return Math.min(resetMs, now + MAX_COOLDOWN_MS)
      }
    }
  }
  return now + RATE_LIMIT_COOLDOWN_MS
}

async function performPublicGitHubFetch(
  signal?: AbortSignal,
): Promise<GitHubActivityResult> {
  const now = Date.now()
  const cached = readCachedGitHub()

  if (cached) {
    const fresh = now - cached.fetchedAt < CACHE_TTL_MS
    const inCooldown =
      typeof cached.cooldownUntil === "number" && now < cached.cooldownUntil
    if ((fresh || inCooldown) && cached.repos.length > 0) {
      return {
        reposByName: indexByName(cached.repos),
        latestRepos: cached.repos.slice(0, 6),
        fetchedAt: cached.fetchedAt,
        fromCache: true,
        rateLimited: Boolean(inCooldown),
      }
    }
  }

  try {
    const controller = new AbortController()
    const timeoutId = globalThis.setTimeout(() => controller.abort(), 5000)
    const onAbort = () => controller.abort()
    signal?.addEventListener("abort", onAbort, { once: true })

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    }
    if (cached?.etag) {
      headers["If-None-Match"] = cached.etag
    }

    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=15`,
      {
        signal: controller.signal,
        headers,
      },
    )

    globalThis.clearTimeout(timeoutId)
    signal?.removeEventListener("abort", onAbort)

    // 304 Not Modified revalidates cache without consuming GitHub rate quota
    if (response.status === 304 && cached?.repos?.length) {
      writeCachedGitHub({
        fetchedAt: now,
        etag: cached.etag,
        repos: cached.repos,
      })
      return {
        reposByName: indexByName(cached.repos),
        latestRepos: cached.repos.slice(0, 6),
        fetchedAt: now,
        fromCache: true,
        rateLimited: false,
      }
    }

    const remainingHeader = response.headers?.get?.("x-ratelimit-remaining")
    if (
      response.status === 403 ||
      response.status === 429 ||
      remainingHeader === "0"
    ) {
      const repos = cached?.repos?.length ? cached.repos : FALLBACK_REPOS
      const cooldownUntil = computeRateLimitCooldownUntil(response, now)
      if (!response.ok) {
        writeCachedGitHub({
          fetchedAt: cached?.fetchedAt ?? now,
          etag: cached?.etag,
          cooldownUntil,
          repos,
        })
        return {
          reposByName: indexByName(repos),
          latestRepos: repos.slice(0, 6),
          fetchedAt: cached?.fetchedAt ?? now,
          fromCache: Boolean(cached),
          rateLimited: true,
        }
      }
    }

    if (!response.ok) {
      throw new Error(`GitHub status ${response.status}`)
    }

    const payload = (await response.json()) as Array<Record<string, unknown>>
    if (!Array.isArray(payload)) {
      throw new Error("Invalid GitHub payload")
    }

    const normalized: PublicGitHubRepo[] = payload
      .filter((r) => !r.fork)
      .map((r) => ({
        name: String(r.name ?? ""),
        htmlUrl: String(r.html_url ?? ""),
        homepage:
          typeof r.homepage === "string" && r.homepage ? r.homepage : null,
        description:
          typeof r.description === "string" ? r.description : null,
        language: typeof r.language === "string" ? r.language : null,
        stars: typeof r.stargazers_count === "number" ? r.stargazers_count : 0,
        forks: typeof r.forks_count === "number" ? r.forks_count : 0,
        pushedAt: String(r.pushed_at ?? ""),
      }))
      .filter((r) => r.name && r.htmlUrl)

    const etag = response.headers?.get?.("etag") ?? undefined
    const cooldownUntil =
      remainingHeader === "0"
        ? computeRateLimitCooldownUntil(response, now)
        : undefined

    writeCachedGitHub({
      fetchedAt: now,
      etag,
      cooldownUntil,
      repos: normalized,
    })

    return {
      reposByName: indexByName(normalized),
      latestRepos: normalized.slice(0, 6),
      fetchedAt: now,
      fromCache: false,
      rateLimited: false,
    }
  } catch {
    const repos = cached?.repos?.length ? cached.repos : FALLBACK_REPOS
    return {
      reposByName: indexByName(repos),
      latestRepos: repos.slice(0, 6),
      fetchedAt: cached?.fetchedAt ?? 0,
      fromCache: Boolean(cached),
      rateLimited: false,
    }
  }
}

export function fetchPublicGitHubRepos(
  signal?: AbortSignal,
): Promise<GitHubActivityResult> {
  if (!inFlightRequest) {
    inFlightRequest = performPublicGitHubFetch(signal).finally(() => {
      inFlightRequest = null
    })
  }
  return inFlightRequest
}

export function formatRelativeRepoDate(isoDate: string): string {
  if (!isoDate) return ""
  const ts = Date.parse(isoDate)
  if (!Number.isFinite(ts)) return ""
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}
