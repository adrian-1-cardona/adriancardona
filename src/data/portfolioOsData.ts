export type TabId = "about" | "projects" | "experience" | "skills" | "resume"

export type AboutSubView = "overview" | "profile" | "education"

export type SkillGroupId = "languages" | "frameworks" | "toolbox" | "ai-systems"

export interface TabMeta {
  id: TabId
  sidebarLabel: string
  appName: string
  toolbarTitle: string
  sidebarIcon: string
  dockIcon: string
  dockLabel: string
  dockAriaLabel: string
  searchSubtitle: string
  keywords: string[]
}

export const PORTFOLIO_TABS: TabMeta[] = [
  {
    id: "about",
    sidebarLabel: "About Adrian",
    appName: "Contacts",
    toolbarTitle: "About Adrian",
    sidebarIcon: "/assets/a0a65a6d1bf30335.png",
    dockIcon: "/assets/a0a65a6d1bf30335.png",
    dockLabel: "About Adrian",
    dockAriaLabel: "Show introduction",
    searchSubtitle: "Contacts",
    keywords: [
      "about",
      "adrian",
      "cardona",
      "contacts",
      "profile",
      "education",
      "cal poly",
      "slo",
      "san luis obispo",
      "gpa",
      "opportunities",
      "linkedin",
      "email",
    ],
  },
  {
    id: "projects",
    sidebarLabel: "Projects",
    appName: "Finder",
    toolbarTitle: "Selected Work",
    sidebarIcon: "/assets/6e99d2c4425a7c79.png",
    dockIcon: "/assets/8ce9dfb7684a7bdf.png",
    dockLabel: "Projects",
    dockAriaLabel: "Show projects",
    searchSubtitle: "Guppty and Gitex",
    keywords: [
      "projects",
      "selected work",
      "finder",
      "guppty",
      "gitex",
      "rust",
      "compiler",
      "interpreter",
      "typescript",
      "react",
      "gemini",
      "sentry",
      "codebase",
    ],
  },
  {
    id: "experience",
    sidebarLabel: "Experience",
    appName: "Calendar",
    toolbarTitle: "Work Experience",
    sidebarIcon: "",
    dockIcon: "",
    dockLabel: "Experience",
    dockAriaLabel: "Show experience",
    searchSubtitle: "Four roles",
    keywords: [
      "experience",
      "work",
      "calendar",
      "intern",
      "researcher",
      "extern",
      "bailey",
      "sharepoint",
      "power automate",
      "onedrive",
      "drupal",
      "csse",
      "ray rllib",
      "fafsa",
      "foundation",
      "rag",
    ],
  },
  {
    id: "skills",
    sidebarLabel: "Skills",
    appName: "System Settings",
    toolbarTitle: "Engineering Toolkit",
    sidebarIcon: "/assets/b2ff165cb8b7b910.png",
    dockIcon: "/assets/b2ff165cb8b7b910.png",
    dockLabel: "Skills",
    dockAriaLabel: "Show skills",
    searchSubtitle: "Engineering toolkit",
    keywords: [
      "skills",
      "toolkit",
      "settings",
      "languages",
      "frameworks",
      "toolbox",
      "ai systems",
      "python",
      "typescript",
      "javascript",
      "rust",
      "java",
      "c++",
      "sql",
      "react",
      "next.js",
      "node.js",
      "fastapi",
      "rllib",
      "git",
      "docker",
      "github actions",
      "sentry",
      "llamaindex",
      "gemini",
      "reinforcement learning",
    ],
  },
  {
    id: "resume",
    sidebarLabel: "Resume",
    appName: "Pages",
    toolbarTitle: "Adrian Cardona — Resume",
    sidebarIcon: "/assets/095de492256868bb.png",
    dockIcon: "/assets/095de492256868bb.png",
    dockLabel: "Resume",
    dockAriaLabel: "Show resume",
    searchSubtitle: "PDF document",
    keywords: ["resume", "pdf", "pages", "cv", "download"],
  },
]

export const DOCK_APP_ORDER: TabId[] = [
  "about",
  "projects",
  "experience",
  "resume",
  "skills",
]

export const ABOUT_COPY = {
  profileRow: {
    name: "Adrian Cardona",
    subtitle: "Software Engineer · AI Researcher",
    icon: "/assets/a0a65a6d1bf30335.png",
  },
  educationRow: {
    name: "Cal Poly San Luis Obispo",
    subtitle: "B.S. Computer Science · Graduating May 2027",
    icon: "/assets/095de492256868bb.png",
  },
  availability: {
    title: "Open to opportunities",
    subtitle: "Software engineering and AI roles",
  },
  profileDetail: {
    title: "Profile",
    name: "Adrian Cardona",
    bio: "Software engineer building developer tools and intelligent systems.",
    email: "cardonaadrian101@gmail.com",
    linkedinHandle: "adrian-cardona",
    linkedinUrl: "https://linkedin.com/in/adrian-cardona",
    location: "San Luis Obispo, California",
  },
  educationDetail: {
    title: "Education",
    school: "Cal Poly San Luis Obispo",
    degree: "Bachelor of Science in Computer Science",
    graduation: "May 2027",
    gpa: "3.5 / 4.0",
    location: "San Luis Obispo, California",
  },
  sidebarEducation: {
    schoolShort: "Cal Poly SLO",
    degreeShort: "B.S. Computer Science",
    graduationShort: "Graduating May 2027",
    icon: "/assets/095de492256868bb.png",
  },
}

export interface ProjectItem {
  id: string
  name: string
  stack: string
  description: string
  kind: string
  href: string
  icon: string
  iconAlt: string
}

export const PROJECTS_LIST: ProjectItem[] = [
  {
    id: "guppty",
    name: "Guppty",
    stack: "Rust · Compiler · Interpreter",
    description:
      "A programming language built from the ground up in Rust, complete with a compiler, interpreter, and automated CI testing.",
    kind: "Programming language",
    href: "https://adrian-1-cardona.github.io/Guppty/#installation",
    icon: "/assets/rust-logo.svg",
    iconAlt: "Guppty icon",
  },
  {
    id: "gitex",
    name: "Gitex",
    stack: "TypeScript · React · Gemini",
    description:
      "A codebase Q&A app that helps developers understand unfamiliar repositories, with CI/CD and Sentry monitoring built in.",
    kind: "Codebase intelligence",
    href: "https://gitex.dev",
    icon: "/assets/gitex-favicon.ico",
    iconAlt: "Gitex icon",
  },
]

export interface ExperienceItem {
  id: string
  month: string
  year: string
  period: string
  role: string
  company: string
  description: string
  colorClass: string
}

export const EXPERIENCE_LIST: ExperienceItem[] = [
  {
    id: "bailey",
    month: "JAN",
    year: "2026",
    period: "JAN 2026 — NOW",
    role: "Software Engineering Intern",
    company: "Cal Poly Bailey College of Science & Mathematics",
    description:
      "Building a TypeScript media system across SharePoint, Power Automate, and OneDrive, while improving college websites in Drupal.",
    colorClass: "event-color-1",
  },
  {
    id: "csse",
    month: "AUG",
    year: "2026",
    period: "AUG 2026 — NOW",
    role: "Undergraduate Researcher",
    company: "Cal Poly CSSE",
    description:
      "Developing a multi-agent reinforcement learning platform with Ray RLlib, automated cross-play tests, and visual analysis tools.",
    colorClass: "event-color-2",
  },
  {
    id: "fccc",
    month: "JUL",
    year: "2025",
    period: "JUL 2025 — MAR 2026",
    role: "Technology Solutions Research Intern",
    company: "Foundation for California Community Colleges",
    description:
      "Analyzed financial aid and student data to identify barriers to FAFSA access and reveal where support was needed most.",
    colorClass: "event-color-3",
  },
  {
    id: "extern",
    month: "FEB",
    year: "2025",
    period: "FEB 2025 — APR 2025",
    role: "AI Document Insights Extern",
    company: "Extern",
    description:
      "Built RAG pipelines for searching mortgage and lease documents and generating grounded answers from retrieved information.",
    colorClass: "event-color-4",
  },
]

export interface SkillGroup {
  id: SkillGroupId
  title: string
  summary: string
  icon: string
  items: { name: string; targetTab?: TabId; context: string }[]
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "languages",
    title: "Languages",
    summary: "Python, TypeScript, JavaScript, Rust, Java, C++, SQL",
    icon: "/assets/88b4d5756abc7f60.png",
    items: [
      { name: "Python", targetTab: "experience", context: "Multi-agent RL & RAG pipelines" },
      { name: "TypeScript", targetTab: "projects", context: "Gitex & SharePoint media system" },
      { name: "JavaScript", targetTab: "projects", context: "Full-stack web applications" },
      { name: "Rust", targetTab: "projects", context: "Guppty compiler & interpreter" },
      { name: "Java", targetTab: "about", context: "Systems & object-oriented coursework" },
      { name: "C++", targetTab: "about", context: "Systems programming & algorithms" },
      { name: "SQL", targetTab: "experience", context: "Student & financial aid analytics" },
    ],
  },
  {
    id: "frameworks",
    title: "Frameworks",
    summary: "React, Next.js, Node.js, FastAPI, Ray RLlib",
    icon: "/assets/82b62067f1237fa2.png",
    items: [
      { name: "React", targetTab: "projects", context: "Gitex & interactive UI interfaces" },
      { name: "Next.js", targetTab: "projects", context: "Full-stack application architecture" },
      { name: "Node.js", targetTab: "projects", context: "Backend services & tooling" },
      { name: "FastAPI", targetTab: "experience", context: "Python APIs for AI services" },
      { name: "Ray RLlib", targetTab: "experience", context: "Cal Poly CSSE RL platform" },
    ],
  },
  {
    id: "toolbox",
    title: "Toolbox",
    summary: "Git, Docker, GitHub Actions, Sentry, Power Automate",
    icon: "/assets/b2ff165cb8b7b910.png",
    items: [
      { name: "Git", targetTab: "projects", context: "Version control & branch workflows" },
      { name: "Docker", targetTab: "experience", context: "Reproducible dev & test environments" },
      { name: "GitHub Actions", targetTab: "projects", context: "Automated CI testing for Guppty & Gitex" },
      { name: "Sentry", targetTab: "projects", context: "Production monitoring in Gitex" },
      { name: "Power Automate", targetTab: "experience", context: "Bailey College media workflow" },
    ],
  },
  {
    id: "ai-systems",
    title: "AI systems",
    summary: "RAG, LlamaIndex, Gemini, multi-agent reinforcement learning",
    icon: "/assets/75359d208992cf3b.png",
    items: [
      { name: "RAG", targetTab: "experience", context: "Grounded mortgage & lease retrieval" },
      { name: "LlamaIndex", targetTab: "experience", context: "Document indexing & querying" },
      { name: "Gemini", targetTab: "projects", context: "Repository Q&A intelligence in Gitex" },
      {
        name: "Multi-agent reinforcement learning",
        targetTab: "experience",
        context: "Cross-play evaluation at Cal Poly CSSE",
      },
    ],
  },
]

export const ASSETS = {
  wallpaper: "/assets/77fbc64a8de8d359.png",
  appleLogo: "/assets/apple-logo.svg",
  wifiIcon: "/assets/5c1a7c727fcd695e.svg",
  controlCenterIcon: "/assets/94305a89ecb5dc6b.svg",
  mailIcon: "/assets/b382641f68b5fc26.png",
  trashIcon: "/assets/174de4e6d88e3cac.png",
  skillsIcon: "/assets/b2ff165cb8b7b910.png",
  resumePageImage: "/assets/adrian-resume-page.png",
  resumePdf: "/adrian-cardona-resume.pdf",
  emailHref: "mailto:cardonaadrian101@gmail.com",
} as const
