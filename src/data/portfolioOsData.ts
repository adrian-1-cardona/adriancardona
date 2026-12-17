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
      "may 2027",
      "opportunities",
      "github",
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
    searchSubtitle: "Gitex and Guppty",
    keywords: [
      "projects",
      "selected work",
      "finder",
      "gitex",
      "guppty",
      "rust",
      "compiler",
      "interpreter",
      "bytecode",
      "vm",
      "typescript",
      "react",
      "gemini",
      "sentry",
      "codebase",
      "onboarding",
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
    searchSubtitle: "Four engineering & research roles",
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
      "58000",
      "455 gb",
      "csse",
      "ray rllib",
      "overcooked",
      "pygame",
      "streamlit",
      "pytest",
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
      "power automate",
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
  intro:
    "I'm a software engineer and undergraduate researcher at Cal Poly San Luis Obispo, graduating in May 2027. I'm interested in building developer tools, reliable software systems, and intelligent applications.",
  seeking:
    "Seeking software engineering and applied AI internships or full-time engineering roles (Graduating May 2027).",
  profileRow: {
    name: "Adrian Cardona",
    subtitle: "Software Engineer · Undergraduate Researcher",
    icon: "/assets/a0a65a6d1bf30335.png",
  },
  educationRow: {
    name: "Cal Poly San Luis Obispo",
    subtitle: "B.S. Computer Science · Graduating May 2027",
    icon: "/assets/095de492256868bb.png",
  },
  availability: {
    title: "Open to opportunities",
    subtitle: "Software engineering & AI roles · Graduating May 2027",
  },
  profileDetail: {
    title: "Profile",
    name: "Adrian Cardona",
    bio: "Software engineer and undergraduate researcher at Cal Poly San Luis Obispo building developer tools, reliable software systems, and intelligent applications.",
    email: "cardonaadrian101@gmail.com",
    linkedinHandle: "linkedin.com/in/adrian-cardona",
    linkedinUrl: "https://linkedin.com/in/adrian-cardona",
    githubHandle: "github.com/adrian-1-cardona",
    githubUrl: "https://github.com/adrian-1-cardona",
    location: "San Luis Obispo, California",
  },
  educationDetail: {
    title: "Education",
    school: "Cal Poly San Luis Obispo",
    degree: "Bachelor of Science in Computer Science",
    graduation: "Expected May 2027",
    gpa: "3.5 / 4.0",
    location: "San Luis Obispo, California",
  },
  sidebarEducation: {
    schoolShort: "Cal Poly SLO",
    degreeShort: "B.S. Computer Science",
    graduationShort: "Graduating May 2027",
    icon: "/assets/095de492256868bb.png",
  },
} as const

export interface ProjectArchitectureStage {
  stage: string
  detail: string
}

export interface ProjectItem {
  id: string
  name: string
  featured?: boolean
  githubRepoName?: string
  stack: string
  tagline: string
  description: string
  problemSolved: string
  kind: string
  href: string
  liveUrl?: string
  docsUrl?: string
  githubUrl: string
  icon: string
  iconAlt: string
  architecture: ProjectArchitectureStage[]
  engineeringDecisions: string[]
  testingAndReliability: string
  /** Optional structured slots reserved for future verified additions (never shown unless populated cleanly) */
  benchmarks?: { label: string, value: string }[]
}

export const PROJECTS_LIST: ProjectItem[] = [
  {
    id: "gitex",
    name: "Gitex",
    featured: true,
    stack: "TypeScript · React · JavaScript · Gemini API · CI/CD · Sentry",
    tagline:
      "Developer onboarding and codebase intelligence platform built with TypeScript, React, and Gemini API.",
    problemSolved:
      "Helps developers and onboarding teammates orient quickly inside unfamiliar GitHub repositories without manually grepping across hundreds of files.",
    description:
      "Developer onboarding and codebase Q&A web application allowing teams to load a GitHub repository, inspect its engineering map, and run Gemini-powered conversations across the codebase.",
    kind: "Codebase intelligence",
    href: "https://gitex.dev",
    liveUrl: "https://gitex.dev",
    githubUrl: "https://github.com/adrian-1-cardona",
    icon: "/assets/gitex-favicon.ico",
    iconAlt: "Gitex icon",
    architecture: [
      {
        stage: "Frontend & Workspace UI",
        detail:
          "Built with TypeScript and React to manage repository onboarding workflows, chat sessions, and workspace navigation.",
      },
      {
        stage: "Codebase Q&A Engine",
        detail:
          "Integrates the Gemini API to explain repository behavior, summarize recent changes, and map system architecture.",
      },
      {
        stage: "Delivery & Monitoring",
        detail:
          "Automated CI/CD checks paired with Sentry instrumentation to catch issues before and after production release.",
      },
    ],
    engineeringDecisions: [
      "Scoped core onboarding workflows around repository URLs and guided prompts (explain codebase, map architecture, review recent changes).",
      "Paired TypeScript static typing with Sentry production error telemetry to surface runtime issues early.",
    ],
    testingAndReliability:
      "CI/CD verification before release combined with live Sentry error tracking in production.",
  },
  {
    id: "guppty",
    name: "Guppty",
    featured: true,
    githubRepoName: "Guppty",
    stack: "Rust · Lexer & AST · Bytecode Compiler · Stack VM · CLI & Debugger",
    tagline:
      "Indentation-based programming language engineered in Rust with a bytecode compiler, stack VM, and interactive debugger.",
    problemSolved:
      "Demonstrates clean end-to-end language implementation in Rust with clear phase separation, source error reporting, and reproducible native builds.",
    description:
      "Small indentation-based (.gup) programming language implemented from scratch in Rust. Compiles 4-space indented programs into bytecode running on a stack-based virtual machine, alongside a CLI scaffolder and interactive debugger.",
    kind: "Programming language",
    href: "https://adrian-1-cardona.github.io/Guppty/#installation",
    docsUrl: "https://adrian-1-cardona.github.io/Guppty/#installation",
    githubUrl: "https://github.com/adrian-1-cardona/Guppty",
    icon: "/assets/rust-logo.svg",
    iconAlt: "Guppty icon",
    architecture: [
      {
        stage: "Lexing & Parsing",
        detail:
          "Tokenizes `.gup` files enforcing strict 4-space indentation (rejecting tabs/partial indents with source errors) and constructs an AST.",
      },
      {
        stage: "Compiler & Dual Backends",
        detail:
          "Compiles ASTs to bytecode for a stack-based virtual machine (default), with `--interp` retained for the tree-walking interpreter.",
      },
      {
        stage: "CLI & Debugger",
        detail:
          "Provides `guppty new`, `init`, `check`, `run`, `build` (standalone executable output), and `debug` with source/bytecode breakpoints.",
      },
    ],
    engineeringDecisions: [
      "Centralized keyword syntax definitions (`src/syntax.rs`) and split the compiler into explicit language phases for maintainability.",
      "Built an interactive debugger (`break`, line/function breakpoints, stepping) directly over both source lines and bytecode VM state.",
    ],
    testingAndReliability:
      "Automated GitHub Actions CI/CD suite validating example programs and compiler/interpreter behavior on changes.",
  },
]

export interface ExperienceItem {
  id: string
  month: string
  year: string
  period: string
  role: string
  company: string
  location: string
  description: string
  highlights: string[]
  techTags: string[]
  scopeNote?: string
  repoUrl?: string
  githubRepoName?: string
  colorClass: string
}

export const EXPERIENCE_LIST: ExperienceItem[] = [
  {
    id: "bailey",
    month: "JAN",
    year: "2026",
    period: "JAN 2026 — PRESENT",
    role: "Software Engineering Intern",
    company: "Cal Poly Bailey College of Science & Mathematics",
    location: "San Luis Obispo, CA",
    description:
      "Building internal software tools in TypeScript across SharePoint, Power Automate, and OneDrive for automated media migration, metadata management, and college web systems.",
    highlights: [
      "Engineered a TypeScript media management and migration system connecting SharePoint, Power Automate, and OneDrive.",
      "Structured automated media migration, metadata tagging, integrity checks, and tracking across a source collection of ~58,000 assets (~455 GB).",
      "Iterated on system reliability and UX from staff feedback using Codex-assisted debugging, test coverage, and feature updates.",
      "Built and maintained college websites in HTML and Drupal to keep departmental content accurate.",
    ],
    scopeNote:
      "Source collection scope: ~58,000 assets (~455 GB), tracked separately from verified migrated batches for data integrity.",
    techTags: [
      "TypeScript",
      "SharePoint",
      "Power Automate",
      "OneDrive",
      "Drupal",
      "HTML",
    ],
    colorClass: "event-color-1",
  },
  {
    id: "csse",
    month: "AUG",
    year: "2026",
    period: "AUG 2026 — PRESENT",
    role: "Undergraduate Researcher",
    company: "Cal Poly Dept. of Computer Science & Software Engineering",
    location: "San Luis Obispo, CA",
    description:
      "Building a Python multi-agent reinforcement learning experimentation platform with Ray RLlib and Overcooked-AI to evaluate coordination, collisions, and deadlocks.",
    highlights: [
      "Built an automated Python multi-agent reinforcement learning training pipeline with Ray RLlib on Overcooked-AI (under Prof. Rodrigo Canaan).",
      "Engineered cross-play evaluation suites pairing distinct policies to measure teamwork outcomes and detect collisions or deadlocks.",
      "Developed Pygame visualizers and Streamlit coordination matrix dashboards to inspect agent behavior and compare policies side by side.",
      "Verified pipeline contracts and repeatable experiment behavior with pytest and GitHub Actions CI.",
    ],
    techTags: [
      "Python",
      "Ray RLlib",
      "Overcooked-AI",
      "Pygame",
      "Streamlit",
      "pytest",
      "GitHub Actions",
    ],
    repoUrl: "https://github.com/adrian-1-cardona/overcooked-ai-research",
    githubRepoName: "overcooked-ai-research",
    colorClass: "event-color-2",
  },
  {
    id: "fccc",
    month: "JUL",
    year: "2025",
    period: "JUL 2025 — MAR 2026",
    role: "Technology Solutions Research Intern",
    company: "Foundation for California Community Colleges",
    location: "Los Angeles, CA",
    description:
      "Analyzed student and financial aid datasets with SQL to identify barriers to FAFSA completion and surface where student support was needed.",
    highlights: [
      "Queried and analyzed financial aid and student enrollment datasets using SQL.",
      "Identified structural barriers affecting FAFSA access to prioritize institutional student support.",
    ],
    techTags: ["SQL", "Data Analysis", "Higher Education"],
    colorClass: "event-color-3",
  },
  {
    id: "extern",
    month: "FEB",
    year: "2025",
    period: "FEB 2025 — APR 2025",
    role: "AI Document Insights Extern",
    company: "Extern",
    location: "Los Angeles, CA",
    description:
      "Built retrieval-augmented generation (RAG) pipelines to index mortgage and lease documents and return grounded answers from retrieved passages.",
    highlights: [
      "Implemented Python and LlamaIndex document retrieval pipelines over complex mortgage and lease records.",
      "Focused retrieval prompts on citing grounded excerpts from source documents.",
    ],
    techTags: ["Python", "LlamaIndex", "RAG"],
    colorClass: "event-color-4",
  },
]

export interface SkillGroup {
  id: SkillGroupId
  title: string
  summary: string
  icon: string
  items: { name: string, targetTab: TabId, context: string, keywords?: string[] }[]
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "languages",
    title: "Languages",
    summary: "Python, TypeScript, JavaScript, Rust, Java, C++, SQL, HTML/CSS",
    icon: "/assets/88b4d5756abc7f60.png",
    items: [
      {
        name: "Python",
        targetTab: "experience",
        context: "Cal Poly CSSE Overcooked-AI / Ray RLlib & Extern RAG",
      },
      {
        name: "TypeScript",
        targetTab: "projects",
        context: "Gitex platform & Bailey College SharePoint media system",
      },
      {
        name: "JavaScript",
        targetTab: "projects",
        context: "Gitex interactive frontend & PortfolioOS",
      },
      {
        name: "Rust",
        targetTab: "projects",
        context: "Guppty compiler, stack VM, CLI & interactive debugger",
      },
      {
        name: "Java",
        targetTab: "about",
        context: "Object-oriented design & data structures coursework",
      },
      {
        name: "C++",
        targetTab: "about",
        context: "Systems programming & algorithmic problem solving",
      },
      {
        name: "SQL",
        targetTab: "experience",
        context: "Financial aid & FAFSA access data analysis at FCCC",
      },
      {
        name: "HTML/CSS",
        targetTab: "experience",
        context: "Cal Poly Bailey College Drupal sites & PortfolioOS UI",
      },
    ],
  },
  {
    id: "frameworks",
    title: "Frameworks",
    summary: "React, Next.js, Node.js, FastAPI, Ray RLlib, Streamlit, Pygame",
    icon: "/assets/82b62067f1237fa2.png",
    items: [
      {
        name: "React",
        targetTab: "projects",
        context: "Gitex & PortfolioOS interfaces",
      },
      {
        name: "Next.js",
        targetTab: "projects",
        context: "Full-stack React application routing",
      },
      {
        name: "Node.js",
        targetTab: "projects",
        context: "Backend tooling & scripts",
      },
      {
        name: "FastAPI",
        targetTab: "experience",
        context: "Python services for AI workflows",
      },
      {
        name: "Ray RLlib",
        targetTab: "experience",
        context: "Cal Poly CSSE multi-agent training",
      },
      {
        name: "Streamlit & Pygame",
        targetTab: "experience",
        context: "Coordination telemetry & visualizers",
      },
    ],
  },
  {
    id: "toolbox",
    title: "Toolbox",
    summary:
      "Git, Docker, GitHub Actions, Sentry, Power Automate, Drupal, pytest",
    icon: "/assets/b2ff165cb8b7b910.png",
    items: [
      {
        name: "Git",
        targetTab: "projects",
        context: "Version control & collaborative workflows",
      },
      {
        name: "Docker",
        targetTab: "experience",
        context: "Reproducible dev & research environments",
      },
      {
        name: "GitHub Actions",
        targetTab: "projects",
        context: "Automated CI tests for Guppty, Gitex & Overcooked-AI",
      },
      {
        name: "Sentry",
        targetTab: "projects",
        context: "Production monitoring in Gitex",
      },
      {
        name: "Power Automate & SharePoint",
        targetTab: "experience",
        context: "Bailey College 58k-asset media workflow",
      },
      {
        name: "Drupal",
        targetTab: "experience",
        context: "Cal Poly Bailey College web development",
      },
      {
        name: "pytest",
        targetTab: "experience",
        context: "Automated test verification in CSSE research",
      },
    ],
  },
  {
    id: "ai-systems",
    title: "AI Systems & Dev Tools",
    summary:
      "RAG, LlamaIndex, Gemini API, Multi-Agent RL, Cursor, Codex, Claude Code",
    icon: "/assets/75359d208992cf3b.png",
    items: [
      {
        name: "Gemini API",
        targetTab: "projects",
        context: "Repository Q&A intelligence in Gitex",
      },
      {
        name: "Multi-Agent RL (Overcooked-AI)",
        targetTab: "experience",
        context: "Cross-play teamwork evaluation at Cal Poly CSSE",
      },
      {
        name: "RAG & LlamaIndex",
        targetTab: "experience",
        context: "Grounded mortgage & lease retrieval",
      },
      {
        name: "AI Coding Workflows",
        targetTab: "experience",
        context: "Codex, Cursor, Claude Code, Antigravity & Copilot",
      },
    ],
  },
]

export const ASSETS = {
  wallpaper: "/assets/wallpaper-dark.webp",
  wallpaperSmall: "/assets/wallpaper-dark-1280.webp",
  appleLogo: "/assets/apple-logo.svg",
  wifiIcon: "/assets/5c1a7c727fcd695e.svg",
  controlCenterIcon: "/assets/94305a89ecb5dc6b.svg",
  mailIcon: "/assets/b382641f68b5fc26.png",
  trashIcon: "/assets/174de4e6d88e3cac.png",
  skillsIcon: "/assets/b2ff165cb8b7b910.png",
  resumePageImage: "/assets/adrian-resume-page.webp",
  resumePdf: "/adrian-cardona-resume.pdf",
  emailHref: "mailto:cardonaadrian101@gmail.com",
} as const
