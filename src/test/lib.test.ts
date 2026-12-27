import { describe, expect, it, vi } from "vitest"
import {
  LINKEDIN_PROFILE_URL,
  classifyBrowserTarget,
  validateBrowserUrl,
} from "@/lib/browser"
import { resolveEffectiveTimeOfDay, resolveTimeOfDay } from "@/lib/environment"
import {
  fetchPublicGitHubRepos,
  getFallbackGitHubActivity,
  resetGitHubClientState,
} from "@/lib/github"
import { computeOverviewTransforms } from "@/lib/missionControl"
import {
  DEFAULT_PERSISTED_STATE,
  DEFAULT_WINDOW_GEOMETRY,
  STARTUP_WINDOWS,
  STORAGE_KEY,
  WINDOW_LAYOUT_REVISION,
  clampWindowGeometry,
  defaultWindowGeometry,
  loadPersistedState,
  sanitizePersistedState,
} from "@/lib/persistence"
import { buildUrlForRoute, parseRouteFromUrl } from "@/lib/routing"
import {
  buildSearchIndex,
  searchPortfolioIndex,
  splitHighlightParts,
} from "@/lib/search"
import { computeWorkspaceLayout } from "@/lib/workspaceLayout"

function rectsOverlap(
  a: { left: number, top: number, width: number, height: number },
  b: { left: number, top: number, width: number, height: number },
): boolean {
  return (
    a.left < b.left + b.width &&
    b.left < a.left + a.width &&
    a.top < b.top + b.height &&
    b.top < a.top + a.height
  )
}

describe("environment time-of-day resolution", () => {
  it("maps local hours to morning, day, sunset, and night", () => {
    expect(resolveTimeOfDay(new Date(2026, 5, 1, 8, 30))).toBe("morning")
    expect(resolveTimeOfDay(new Date(2026, 5, 1, 14, 0))).toBe("day")
    expect(resolveTimeOfDay(new Date(2026, 5, 1, 18, 15))).toBe("sunset")
    expect(resolveTimeOfDay(new Date(2026, 5, 1, 22, 45))).toBe("night")
    expect(resolveTimeOfDay(new Date(2026, 5, 1, 3, 15))).toBe("night")
  })

  it("honors explicit wallpaper override modes over local clock", () => {
    const noon = new Date(2026, 5, 1, 13, 0)
    expect(resolveEffectiveTimeOfDay("auto", noon)).toBe("day")
    expect(resolveEffectiveTimeOfDay("sunset", noon)).toBe("sunset")
    expect(resolveEffectiveTimeOfDay("night", noon)).toBe("night")
  })
})

describe("adaptive four-window workspace layout", () => {
  it("tiles four non-overlapping windows inside desktop bounds on standard/large displays", () => {
    for (const [w, h] of [
      [1920, 1080],
      [1440, 900],
      [1280, 800],
      [1280, 620],
    ]) {
      const plan = computeWorkspaceLayout(w, h)
      expect(plan.mode).toBe("four-up")
      expect(plan.openWindows).toEqual(["experience", "about", "resume", "browser"])
      expect(plan.zOrder.at(-1)).toBe("about")

      const rects = plan.openWindows.map((id) => plan.geometries[id])
      for (const id of plan.openWindows) {
        const g = plan.geometries[id]
        // Must pass through clampWindowGeometry unmodified so layout stays exact
        expect(clampWindowGeometry(g, w, h)).toEqual(g)
        expect(g.maximized).toBe(false)
        expect(g.left).toBeGreaterThanOrEqual(1)
        expect(g.left + g.width).toBeLessThanOrEqual(99)
        expect(g.top).toBeGreaterThanOrEqual(5)
        expect(g.top + g.height).toBeLessThanOrEqual(90)
      }

      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          expect(rectsOverlap(rects[i], rects[j])).toBe(false)
        }
      }
    }
  })

  it("spreads all four windows non-overlapping in a 2x2 layout on compact viewports and single window on mobile", () => {
    for (const [w, h] of [
      [1024, 768],
      [960, 720],
      [822, 777],
      [768, 1024],
    ]) {
      const compact = computeWorkspaceLayout(w, h)
      expect(compact.mode).toBe("compact-spread")
      expect(compact.openWindows).toEqual(["experience", "about", "resume", "browser"])
      const rects = compact.openWindows.map((id) => compact.geometries[id])
      for (const id of compact.openWindows) {
        const g = compact.geometries[id]
        expect(clampWindowGeometry(g, w, h)).toEqual(g)
      }
      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          expect(rectsOverlap(rects[i], rects[j])).toBe(false)
        }
      }
    }

    const mobile = computeWorkspaceLayout(390, 844)
    expect(mobile.mode).toBe("mobile-single")
    expect(mobile.openWindows).toEqual(["about"])
  })
})

describe("integrated browser URL validation and embed classification", () => {
  it("accepts safe http/https URLs and bare domains, rejecting executable schemes", () => {
    expect(validateBrowserUrl("linkedin.com/in/adrian-cardona")).toEqual({
      ok: true,
      url: "https://linkedin.com/in/adrian-cardona",
    })
    expect(validateBrowserUrl("https://gitex.dev/")).toEqual({
      ok: true,
      url: "https://gitex.dev/",
    })
    expect(validateBrowserUrl("http://example.com")).toEqual({
      ok: true,
      url: "http://example.com/",
    })

    for (const bad of [
      "",
      "   ",
      "javascript:alert(1)",
      "JAVASCRIPT:void(0)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
      "file:///etc/passwd",
      "not a domain",
    ]) {
      expect(validateBrowserUrl(bad).ok).toBe(false)
    }
  })

  it("classifies LinkedIn as local preview, Guppty docs as embeddable, Gitex as snapshot, GitHub as external-only, and self cleanly", () => {
    expect(classifyBrowserTarget(LINKEDIN_PROFILE_URL).kind).toBe("linkedin-preview")
    expect(
      classifyBrowserTarget("https://adrian-1-cardona.github.io/Guppty/").kind,
    ).toBe("embeddable")
    expect(classifyBrowserTarget("https://gitex.dev/").kind).toBe("snapshot-fallback")
    expect(classifyBrowserTarget("https://github.com/adrian-1-cardona").kind).toBe(
      "external-only",
    )
    expect(
      classifyBrowserTarget("https://adriancardona.tech/", "https://adriancardona.tech")
        .kind,
    ).toBe("self")
    expect(
      classifyBrowserTarget("https://example.org/", "https://adriancardona.tech").kind,
    ).toBe("external-only")
  })
})

describe("persistence and window geometry validation", () => {
  it("clamps window dimensions and prevents unreachable off-screen placement", () => {
    const clamped = clampWindowGeometry(
      { left: 96, top: -20, width: 140, height: 10 },
      1280,
      800,
    )
    expect(clamped.width).toBeLessThanOrEqual(98)
    expect(clamped.height).toBeGreaterThanOrEqual(30)
    expect(clamped.top).toBeGreaterThanOrEqual(5)
    expect(clamped.left).toBeLessThan(80)
  })

  it("recovers safely from invalid JSON in localStorage", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not-valid-json")
    const loaded = loadPersistedState()
    expect(loaded.version).toBe(1)
    expect(loaded.wallpaperMode).toBe(DEFAULT_PERSISTED_STATE.wallpaperMode)
    expect(loaded.brightness).toBe(100)
  })

  it("sanitizes corrupted field values and deduplicates workspace window lists", () => {
    const sanitized = sanitizePersistedState({
      wallpaperMode: "invalid-mode",
      startupMode: "bogus",
      brightness: 999,
      windowLayoutRevision: WINDOW_LAYOUT_REVISION,
      openWindows: ["about", "about", "bogus", "browser"],
      minimizedWindows: ["browser", "browser"],
      zOrder: ["browser", "about", "bogus"],
      windowGeometries: { about: { left: -999, top: 999 }, bogus: { left: 5 } },
    })
    expect(sanitized.wallpaperMode).toBe("auto")
    expect(sanitized.startupMode).toBe("auto")
    expect(sanitized.brightness).toBe(115)
    expect(sanitized.openWindows).toEqual(["about", "browser"])
    expect(sanitized.minimizedWindows).toEqual(["browser"])
    expect(sanitized.zOrder).toEqual(["browser", "about"])
    expect(sanitized.windowGeometries.about!.top).toBeLessThanOrEqual(86)
    expect(Object.keys(sanitized.windowGeometries)).toEqual(["about"])
  })

  it("drops window positions and workspace state saved under an older layout revision", () => {
    const legacy = sanitizePersistedState({
      hasVisited: true,
      wallpaperMode: "sunset",
      windowLayoutRevision: 4,
      openWindows: ["about"],
      windowGeometry: { left: 1, top: 5, width: 98, height: 87, maximized: true },
    })
    expect(legacy.windowGeometries).toEqual({})
    expect(legacy.openWindows).toBeUndefined()
    expect(legacy.windowLayoutRevision).toBe(WINDOW_LAYOUT_REVISION)
    expect(legacy.hasVisited).toBe(true)
    expect(legacy.wallpaperMode).toBe("sunset")
  })

  it("exposes four default startup windows with valid bounded geometries", () => {
    expect(STARTUP_WINDOWS).toEqual(["experience", "about", "resume", "browser"])
    for (const id of [
      "about",
      "experience",
      "projects",
      "skills",
      "resume",
      "browser",
    ] as const) {
      const g = defaultWindowGeometry(id, 1440, 900)
      expect(clampWindowGeometry(g, 1440, 900)).toEqual(g)
    }
  })
})

describe("Mission Control layout", () => {
  const g = { ...DEFAULT_WINDOW_GEOMETRY }
  it("returns nothing when no windows are open or viewport is invalid", () => {
    expect(computeOverviewTransforms([], 1440, 900)).toEqual({})
    expect(computeOverviewTransforms([{ id: "a", geometry: g }], 0, 900)).toEqual({})
  })
  it("scales windows into distinct non-overlapping grid cells including maximized windows", () => {
    for (const count of [1, 2, 3, 4]) {
      const items = Array.from({ length: count }, (_, i) => ({
        id: `w${i}`,
        geometry: i === 0 ? { ...g, maximized: true } : g,
      }))
      const out = computeOverviewTransforms(items, 1440, 900)
      const scales = Object.values(out).map((t) =>
        Number(/scale\(([\d.]+)\)/.exec(t as string)?.[1]),
      )
      expect(scales).toHaveLength(count)
      for (const s of scales) {
        expect(s).toBeGreaterThan(0)
        expect(s).toBeLessThanOrEqual(1)
      }
      expect(new Set(Object.values(out)).size).toBe(count)
    }
  })
})

describe("shareable URL routing", () => {
  it("parses query parameters, clean pathnames, hashes, and safe browser URLs", () => {
    expect(
      parseRouteFromUrl({
        pathname: "/",
        search: "?app=projects&project=gitex",
        hash: "",
      }),
    ).toEqual({
      tab: "projects",
      aboutSubView: "overview",
      projectId: "gitex",
      experienceId: undefined,
      skillGroup: null,
      browserUrl: undefined,
    })

    expect(
      parseRouteFromUrl({
        pathname: "/",
        search: "?app=browser&url=https://adrian-1-cardona.github.io/Guppty/",
        hash: "",
      }),
    ).toMatchObject({
      tab: "browser",
      browserUrl: "https://adrian-1-cardona.github.io/Guppty/",
    })

    // Reject dangerous javascript: deep links into the browser
    expect(
      parseRouteFromUrl({
        pathname: "/",
        search: "?app=browser&url=javascript:alert(1)",
        hash: "",
      })?.browserUrl,
    ).toBeUndefined()

    expect(
      parseRouteFromUrl({
        pathname: "/experience",
        search: "",
        hash: "",
      })?.tab,
    ).toBe("experience")

    for (const loc of [
      { pathname: "/", search: "?app=skills", hash: "" },
      { pathname: "/skills", search: "", hash: "" },
      { pathname: "/", search: "", hash: "#skills" },
    ]) {
      expect(parseRouteFromUrl(loc)).toEqual({
        tab: "skills",
        aboutSubView: "overview",
        projectId: undefined,
        experienceId: undefined,
        skillGroup: null,
        browserUrl: undefined,
      })
    }
  })

  it("builds clean shareable URLs and omits query params on default home", () => {
    expect(buildUrlForRoute({ tab: "about", aboutSubView: "overview" })).toBe("/")
    expect(buildUrlForRoute({ tab: "projects", projectId: "guppty" })).toBe(
      "/?app=projects&project=guppty",
    )
    expect(buildUrlForRoute({ tab: "resume" })).toBe("/?app=resume")
    expect(
      buildUrlForRoute({
        tab: "browser",
        browserUrl: "https://gitex.dev/",
      }),
    ).toBe("/?app=browser&url=https%3A%2F%2Fgitex.dev%2F")
  })
})

describe("Spotlight & toolbar search ranking and highlighting", () => {
  const index = buildSearchIndex()

  it("ranks Python across skills and research experience", () => {
    const results = searchPortfolioIndex(index, "Python", 10)
    expect(results.length).toBeGreaterThan(0)
    expect(results[0].entry.title).toBe("Python")
    const joined = results
      .map((r) => `${r.entry.title} ${r.entry.subtitle}`)
      .join(" ")
    expect(joined).toContain("Overcooked-AI")
  })

  it("surfaces LinkedIn Browser, Bailey College, and Gitex", () => {
    const li = searchPortfolioIndex(index, "LinkedIn", 5)
    expect(li[0]?.entry.payload?.tab).toBe("browser")
    const results = searchPortfolioIndex(index, "SharePoint", 8)
    expect(results.some((r) => r.entry.id === "exp-bailey")).toBe(true)
    const astResults = searchPortfolioIndex(index, "AST Convex", 8)
    expect(astResults[0]?.entry.id).toBe("project-gitex")
  })

  it("splits matched tokens accurately for highlighting", () => {
    const parts = splitHighlightParts("Rust Bytecode Compiler", "rust")
    expect(parts.some((p) => p.match && p.text.toLowerCase() === "rust")).toBe(true)
  })
})

describe("public GitHub integration caching and rate-limit fallback", () => {
  it("serves cached repos, revalidates with ETag 304, and handles 403 rate limits gracefully", async () => {
    resetGitHubClientState()
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({
        etag: 'W/"abc123"',
        "x-ratelimit-remaining": "58",
      }),
      json: async () => [
        {
          name: "Guppty",
          html_url: "https://github.com/adrian-1-cardona/Guppty",
          homepage: "https://adrian-1-cardona.github.io/Guppty/",
          description: "The Guppty Programming Language (Rust)",
          language: "Rust",
          stargazers_count: 2,
          forks_count: 0,
          pushed_at: "2026-12-03T23:13:54Z",
          fork: false,
        },
      ],
    })
    vi.stubGlobal("fetch", fetchMock)

    const live = await fetchPublicGitHubRepos()
    expect(live.fromCache).toBe(false)
    expect(live.reposByName.guppty.language).toBe("Rust")

    const cached = await fetchPublicGitHubRepos()
    expect(cached.fromCache).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    const stored = JSON.parse(
      window.localStorage.getItem("portfolioOS.github.v1")!,
    )
    stored.fetchedAt = Date.now() - 31 * 60 * 1000
    window.localStorage.setItem("portfolioOS.github.v1", JSON.stringify(stored))
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 304,
      headers: new Headers(),
    })

    const revalidated = await fetchPublicGitHubRepos()
    expect(revalidated.fromCache).toBe(true)
    expect(revalidated.reposByName.guppty.language).toBe("Rust")
    expect(fetchMock.mock.calls[1][1].headers["If-None-Match"]).toBe(
      'W/"abc123"',
    )

    window.localStorage.clear()
    resetGitHubClientState()
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 403,
      headers: new Headers({
        "x-ratelimit-remaining": "0",
        "x-ratelimit-reset": String(Math.floor(Date.now() / 1000) + 1200),
      }),
      json: async () => ({ message: "API rate limit exceeded" }),
    })

    const rateLimited = await fetchPublicGitHubRepos()
    expect(rateLimited.rateLimited).toBe(true)
    expect(rateLimited.reposByName.guppty.name).toBe("Guppty")
    expect(
      getFallbackGitHubActivity().reposByName["overcooked-ai-research"],
    ).toBeDefined()

    vi.unstubAllGlobals()
  })
})
