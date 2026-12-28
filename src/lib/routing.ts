import type { AboutSubView, SkillGroupId, WindowId } from "@/data/portfolioOsData"
import { validateBrowserUrl } from "@/lib/browser"

export interface AppRouteState {
  tab: WindowId
  aboutSubView?: AboutSubView
  projectId?: string
  experienceId?: string
  skillGroup?: SkillGroupId | null
  browserUrl?: string
}

const VALID_TABS = new Set<WindowId>([
  "about",
  "projects",
  "experience",
  "skills",
  "resume",
  "browser",
  "messages",
])

const VALID_ABOUT_VIEWS = new Set<AboutSubView>([
  "overview",
  "profile",
  "education",
])

const VALID_SKILL_GROUPS = new Set<SkillGroupId>([
  "languages",
  "frameworks",
  "toolbox",
  "ai-systems",
])

export function parseRouteFromUrl(
  urlLike: Pick<Location, "pathname" | "search" | "hash">,
): AppRouteState | null {
  try {
    const params = new URLSearchParams(urlLike.search || "")
    const appParam = params.get("app")?.toLowerCase()
    const pathSegment = (urlLike.pathname || "/")
      .replace(/^\/+|\/+$/g, "")
      .toLowerCase()
      .split("/")[0]
    const hashRaw = (urlLike.hash || "").replace(/^#\/?/, "").toLowerCase()
    const [hashTab, hashDetail = ""] = hashRaw.split("/")

    let tab: WindowId | null = null
    if (appParam && VALID_TABS.has(appParam as WindowId)) {
      tab = appParam as WindowId
    } else if (pathSegment && VALID_TABS.has(pathSegment as WindowId)) {
      tab = pathSegment as WindowId
    } else if (hashTab && VALID_TABS.has(hashTab as WindowId)) {
      tab = hashTab as WindowId
    }

    if (!tab) return null

    const viewParam = (params.get("view") || hashDetail || "").toLowerCase()
    const aboutSubView =
      tab === "about" && VALID_ABOUT_VIEWS.has(viewParam as AboutSubView)
        ? (viewParam as AboutSubView)
        : "overview"

    const projectParam =
      params.get("project") || (tab === "projects" ? hashDetail : "")
    const projectId = projectParam ? projectParam.toLowerCase() : undefined

    const roleParam =
      params.get("role") || (tab === "experience" ? hashDetail : "")
    const experienceId = roleParam ? roleParam.toLowerCase() : undefined

    const groupParam = (
      params.get("group") || (tab === "skills" ? hashDetail : "")
    ).toLowerCase()
    const skillGroup =
      tab === "skills" && VALID_SKILL_GROUPS.has(groupParam as SkillGroupId)
        ? (groupParam as SkillGroupId)
        : null

    const rawBrowserUrl = params.get("url")
    const browserValidation =
      tab === "browser" && rawBrowserUrl
        ? validateBrowserUrl(rawBrowserUrl)
        : null
    const browserUrl =
      browserValidation && browserValidation.ok
        ? browserValidation.url
        : undefined

    return {
      tab,
      aboutSubView,
      projectId,
      experienceId,
      skillGroup,
      browserUrl,
    }
  } catch {
    return null
  }
}

export function buildUrlForRoute(route: AppRouteState): string {
  const params = new URLSearchParams()

  const isDefaultAbout =
    route.tab === "about" &&
    (!route.aboutSubView || route.aboutSubView === "overview")

  if (!isDefaultAbout) {
    params.set("app", route.tab)
    if (
      route.tab === "about" &&
      route.aboutSubView &&
      route.aboutSubView !== "overview"
    ) {
      params.set("view", route.aboutSubView)
    } else if (route.tab === "projects" && route.projectId) {
      params.set("project", route.projectId)
    } else if (route.tab === "experience" && route.experienceId) {
      params.set("role", route.experienceId)
    } else if (route.tab === "skills" && route.skillGroup) {
      params.set("group", route.skillGroup)
    } else if (route.tab === "browser" && route.browserUrl) {
      params.set("url", route.browserUrl)
    }
  }

  const query = params.toString()
  return query ? `/?${query}` : "/"
}

export function buildAbsoluteShareUrl(route: AppRouteState): string {
  const relative = buildUrlForRoute(route)
  if (typeof window === "undefined") {
    return `https://adriancardona.tech${relative}`
  }
  return `${window.location.origin}${relative}`
}
