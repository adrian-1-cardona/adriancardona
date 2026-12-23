import {
  ABOUT_COPY,
  ASSETS,
  EXPERIENCE_LIST,
  PORTFOLIO_TABS,
  PROJECTS_LIST,
  SKILL_GROUPS,
  type AboutSubView,
  type SkillGroupId,
  type WindowId,
} from "@/data/portfolioOsData"

export interface SearchNavigatePayload {
  tab: WindowId
  aboutSubView?: AboutSubView
  projectId?: string
  experienceId?: string
  skillGroup?: SkillGroupId | null
  browserUrl?: string
}

export interface SearchEntry {
  id: string
  title: string
  subtitle: string
  badge: string
  keywords: string[]
  scoreText?: string
  actionType: "navigate" | "external" | "download" | "command"
  payload?: SearchNavigatePayload
  href?: string
  command?: "view-3d" | "replay-intro" | "toggle-motion" | "cycle-wallpaper"
}

interface RankedSearchResult {
  entry: SearchEntry
  score: number
}

let cachedSearchIndex: SearchEntry[] | null = null

export function getSearchIndex(): SearchEntry[] {
  if (!cachedSearchIndex) {
    cachedSearchIndex = buildSearchIndex()
  }
  return cachedSearchIndex
}

export function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = []

  for (const tab of PORTFOLIO_TABS) {
    entries.push({
      id: `app-${tab.id}`,
      title: tab.sidebarLabel,
      subtitle: `${tab.appName} · ${tab.searchSubtitle}`,
      badge: "App",
      keywords: tab.keywords,
      actionType: "navigate",
      payload: { tab: tab.id },
    })
  }

  for (const project of PROJECTS_LIST) {
    entries.push({
      id: `project-${project.id}`,
      title: project.name,
      subtitle: project.stack,
      badge: "Project",
      keywords: [
        project.name,
        project.stack,
        project.kind,
        project.tagline,
        project.description,
        project.problemSolved,
        project.testingAndReliability,
        ...project.architecture.map((a) => `${a.stage} ${a.detail}`),
        ...project.engineeringDecisions,
        ...(project.benchmarks?.map((b) => `${b.label} ${b.value}`) ?? []),
      ],
      actionType: "navigate",
      payload: { tab: "projects", projectId: project.id },
    })
  }

  for (const exp of EXPERIENCE_LIST) {
    entries.push({
      id: `exp-${exp.id}`,
      title: exp.role,
      subtitle: `${exp.company} · ${exp.period}`,
      badge: "Experience",
      keywords: [
        exp.role,
        exp.company,
        exp.period,
        exp.description,
        ...exp.highlights,
        ...exp.techTags,
      ],
      actionType: "navigate",
      payload: { tab: "experience", experienceId: exp.id },
    })
  }

  for (const group of SKILL_GROUPS) {
    entries.push({
      id: `skill-group-${group.id}`,
      title: `${group.title} Skills`,
      subtitle: group.summary,
      badge: "Skills",
      keywords: [
        group.title,
        group.summary,
        ...group.items.map((item) => `${item.name} ${item.context}`),
      ],
      actionType: "navigate",
      payload: { tab: "skills", skillGroup: group.id },
    })

    for (const item of group.items) {
      entries.push({
        id: `skill-item-${group.id}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        title: item.name,
        subtitle: `${group.title} · ${item.context}`,
        badge: "Skill",
        keywords: [
          item.name,
          item.context,
          group.title,
          ...(item.keywords ?? []),
        ],
        actionType: "navigate",
        payload: { tab: item.targetTab, skillGroup: group.id },
      })
    }
  }

  entries.push(
    {
      id: "about-education",
      title: ABOUT_COPY.educationDetail.school,
      subtitle: `${ABOUT_COPY.educationDetail.degree} · ${ABOUT_COPY.educationDetail.graduation} · GPA ${ABOUT_COPY.educationDetail.gpa}`,
      badge: "Education",
      keywords: [
        "cal poly",
        "california polytechnic",
        "san luis obispo",
        "slo",
        "computer science",
        "may 2027",
        "gpa",
        "education",
        "degree",
      ],
      actionType: "navigate",
      payload: { tab: "about", aboutSubView: "education" },
    },
    {
      id: "about-contact",
      title: "Contact Adrian Cardona",
      subtitle: `${ABOUT_COPY.profileDetail.email} · ${ABOUT_COPY.profileDetail.location}`,
      badge: "Contact",
      keywords: [
        "contact",
        "email",
        "cardonaadrian101",
        "san luis obispo",
        "profile",
      ],
      actionType: "navigate",
      payload: { tab: "about", aboutSubView: "profile" },
    },
    {
      id: "link-github",
      title: "GitHub Profile",
      subtitle: ABOUT_COPY.profileDetail.githubUrl,
      badge: "Link",
      keywords: [
        "github",
        "adrian-1-cardona",
        "repositories",
        "open source",
        "code",
      ],
      actionType: "external",
      href: ABOUT_COPY.profileDetail.githubUrl,
    },
    {
      id: "link-linkedin",
      title: "LinkedIn — Browser",
      subtitle: ABOUT_COPY.profileDetail.linkedinUrl,
      badge: "App",
      keywords: [
        "linkedin",
        "browser",
        "safari",
        "adrian cardona",
        "profile",
        "recruiter",
        "network",
      ],
      actionType: "navigate",
      payload: {
        tab: "browser",
        browserUrl: ABOUT_COPY.profileDetail.linkedinUrl,
      },
    },
    {
      id: "action-resume-pdf",
      title: "Download Resume PDF",
      subtitle: "adrian-cardona-resume.pdf",
      badge: "Resume",
      keywords: ["resume", "pdf", "download", "cv", "pages"],
      actionType: "download",
      href: ASSETS.resumePdf,
    },
    {
      id: "cmd-wallpaper",
      title: "Cycle Atmosphere / Wallpaper",
      subtitle: "Switch between Auto, Morning, Daytime, Sunset, Night",
      badge: "System",
      keywords: [
        "wallpaper",
        "theme",
        "appearance",
        "time",
        "sunset",
        "night",
        "morning",
        "day",
      ],
      actionType: "command",
      command: "cycle-wallpaper",
    },
    {
      id: "cmd-motion",
      title: "Toggle Reduced Motion",
      subtitle: "Simplify window & parallax animations",
      badge: "System",
      keywords: ["reduced motion", "accessibility", "animation", "parallax"],
      actionType: "command",
      command: "toggle-motion",
    },
    {
      id: "cmd-3d",
      title: "View 3D MacBook Pro",
      subtitle: "Zoom out to interactive Space Black hardware",
      badge: "3D",
      keywords: ["3d", "macbook", "hardware", "space black", "zoom out"],
      actionType: "command",
      command: "view-3d",
    },
    {
      id: "cmd-replay",
      title: "Replay Startup Animation",
      subtitle: "Play the 3D Space Black MacBook entrance sequence",
      badge: "3D",
      keywords: ["replay", "startup", "boot", "entrance", "intro"],
      actionType: "command",
      command: "replay-intro",
    },
  )

  return entries
}

function scoreEntry(
  entry: SearchEntry,
  queryTokens: string[],
  fullQuery: string,
): number {
  const title = entry.title.toLowerCase()
  const subtitle = entry.subtitle.toLowerCase()
  const badge = entry.badge.toLowerCase()
  const keywordsBlob = entry.keywords.join(" ").toLowerCase()

  let total = 0
  for (const token of queryTokens) {
    let tokenScore = 0
    if (title === token) tokenScore = 100
    else if (title.startsWith(token)) tokenScore = 80
    else if (title.includes(token)) tokenScore = 60
    else if (subtitle.includes(token)) tokenScore = 40
    else if (keywordsBlob.includes(token)) tokenScore = 24
    else if (badge.includes(token)) tokenScore = 14

    if (tokenScore === 0) return 0
    total += tokenScore
  }

  if (title.startsWith(fullQuery)) total += 35
  else if (title.includes(fullQuery)) total += 20
  if (entry.badge === "Project") total += 8
  if (entry.badge === "Experience") total += 5
  if (entry.badge === "App") total += 4

  return total
}

export function searchPortfolioIndex(
  index: SearchEntry[],
  rawQuery: string,
  limit = 10,
): RankedSearchResult[] {
  const q = rawQuery.trim().toLowerCase()
  if (!q) {
    return index
      .slice(0, Math.min(limit, 8))
      .map((entry) => ({ entry, score: 1 }))
  }

  const tokens = q.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) {
    return index
      .slice(0, Math.min(limit, 8))
      .map((entry) => ({ entry, score: 1 }))
  }

  const ranked: RankedSearchResult[] = []
  for (const entry of index) {
    const score = scoreEntry(entry, tokens, q)
    if (score > 0) ranked.push({ entry, score })
  }

  ranked.sort(
    (a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title),
  )
  return ranked.slice(0, limit)
}

export function splitHighlightParts(
  text: string,
  rawQuery: string,
): { text: string, match: boolean }[] {
  const q = rawQuery.trim()
  if (!q) return [{ text, match: false }]

  const tokens = q
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))

  if (tokens.length === 0) return [{ text, match: false }]

  const regex = new RegExp(`(${tokens.join("|")})`, "ig")
  const parts: { text: string, match: boolean }[] = []
  let lastIndex = 0

  for (const match of text.matchAll(regex)) {
    const idx = match.index ?? 0
    if (idx > lastIndex) {
      parts.push({ text: text.slice(lastIndex, idx), match: false })
    }
    if (match[0]) {
      parts.push({ text: match[0], match: true })
    }
    lastIndex = idx + match[0].length
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), match: false })
  }

  return parts.length > 0 ? parts : [{ text, match: false }]
}
