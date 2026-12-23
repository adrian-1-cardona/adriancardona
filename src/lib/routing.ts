import type { AboutSubView, SkillGroupId, TabId } from "@/data/portfolioOsData"

export interface AppRouteState {
  tab: TabId
  aboutSubView?: AboutSubView
  projectId?: string
  experienceId?: string
  skillGroup?: SkillGroupId | null
}

const VALID_TABS = new Set<TabId>([
  "about",
  "projects",
  "experience",
  "skills",
  "resume",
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

    let tab: TabId | null = null
    if (appParam && VALID_TABS.has(appParam as TabId)) {
      tab = (appParam as TabId)
    } else if (pathSegment && VALID_TABS.has(pathSegment as TabId)) {
      tab = (pathSegment as TabId)
    } else if (hashTab && VALID_TABS.has(hashTab as TabId)) {
      tab = (hashTab as TabId)
    }

    if (!tab) return null

    const viewParam = (params.get("view") || hashDetail || "").toLowerCase()
    const aboutSubView =
      tab === "about" && VALID_ABOUT_VIEWS.has(viewParam as AboutSubView)
        ? viewParam as AboutSubView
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
        ? groupParam as SkillGroupId
        : null

    return {
      tab,
      aboutSubView,
      projectId,
      experienceId,
      skillGroup,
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
