export type TabId = "about" | "projects" | "experience" | "skills" | "resume"

export type AboutSubView = "overview" | "profile" | "education"

export type SkillGroupId = "languages" | "frameworks" | "toolbox" | "ai-systems"

interface TabMeta {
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
    sidebarIcon: "/assets/a0a65a6d1bf30335.webp",
    dockIcon: "/assets/app-contacts.webp",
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
    sidebarIcon: "/assets/6e99d2c4425a7c79.webp",
    dockIcon: "/assets/app-finder.webp",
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
    sidebarIcon: "/assets/b2ff165cb8b7b910.webp",
    dockIcon: "/assets/app-settings.webp",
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
    sidebarIcon: "/assets/095de492256868bb.webp",
    dockIcon: "/assets/app-pages.webp",
    dockLabel: "Resume",
    dockAriaLabel: "Show resume",
    searchSubtitle: "PDF document",
    keywords: ["resume", "pdf", "pages", "cv", "download"],
  },
]


export const ABOUT_COPY = {
  name: "Adrian Cardona",
  role: "Software Engineer & Undergraduate Researcher",
  intro:
    "I'm a computer science student at Cal Poly SLO, currently building developer tools and researching multi-agent reinforcement learning.",
  graduation: "Graduating May 2027.",
  availability: {
    availableText: "Available for full-time roles · May 2027.",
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
    icon: "/assets/095de492256868bb.webp",
  },
} as const

interface ProjectArchitectureStage {
  stage: string
  detail: string
}

interface ProjectItem {
  id: string
  name: string
  githubRepoName?: string
  stack: string
  tagline: string
  description: string
  problemSolved: string
  kind: string
  href: string
  liveUrl?: string
  githubUrl: string
  icon: string
  iconAlt: string
  previewImage: string
  previewAlt: string
  previewUrlLabel: string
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
    stack: "TypeScript · React · Next.js · Gemini API · CI/CD · Sentry",
    tagline:
      "Developer onboarding & repository intelligence workspace built with TypeScript, React, Next.js, and Gemini API.",
    problemSolved:
      "Helps engineers and onboarding teammates understand unfamiliar GitHub repositories through interactive chat, file source inspection, and impact analysis.",
    description:
      "Developer onboarding and codebase Q&A web application allowing teams to load a repository, preview highlighted source files, analyze change impact, and run Gemini-powered conversations directly in chat.",
    kind: "Codebase intelligence",
    href: "https://gitex.dev",
    liveUrl: "https://gitex.dev",
    githubUrl: "https://github.com/adrian-1-cardona",
    icon: "/assets/gitex-favicon.ico",
    iconAlt: "Gitex icon",
    previewImage: "/assets/gitex-preview.webp",
    previewAlt: "Gitex workspace chat UI at gitex.dev",
    previewUrlLabel: "gitex.dev",
    architecture: [
      {
        stage: "Workspace & Chat UI",
        detail:
          "Built with TypeScript, React, and Next.js to coordinate repository loading, guided Q&A sessions, and interactive source file inspection.",
      },
      {
        stage: "Repository Intelligence",
        detail:
          "Integrates Gemini API with repository file previews and change-impact analysis to help engineers trace unfamiliar code paths.",
      },
      {
        stage: "Delivery & Telemetry",
        detail:
          "Automated CI/CD verification paired with Sentry runtime monitoring before and after production releases.",
      },
    ],
    engineeringDecisions: [
      "Unified repository chat, inline line-range source previews, and impact analysis triggers inside a single workspace view.",
      "Structured indexing pipelines to support incremental repository sync and code symbol intelligence while keeping production error paths observable via Sentry.",
    ],
    testingAndReliability:
      "Automated CI/CD verification combined with live Sentry error tracking in production.",
  },
  {
    id: "guppty",
    name: "Guppty",
    githubRepoName: "Guppty",
    stack: "Rust · Lexer & AST · Bytecode Compiler · Stack VM · CLI & Debugger",
    tagline:
      "Indentation-based programming language in Rust with a bytecode compiler, stack VM, and interactive debugger.",
    problemSolved:
      "Delivers clean end-to-end language tooling in Rust with strict indentation lexing, zero-overhead standard VM execution, interactive debugging, and native packaging.",
    description:
      "Small indentation-based (.gup) programming language implemented from scratch in Rust. Compiles 4-space indented programs to bytecode executed on a stack virtual machine, alongside a tree-walking interpreter (--interp), CLI scaffolding, and breakpoint debugger.",
    kind: "Programming language",
    href: "https://adrian-1-cardona.github.io/Guppty/#installation",
    githubUrl: "https://github.com/adrian-1-cardona/Guppty",
    icon: "/assets/rust-logo.svg",
    iconAlt: "Guppty icon",
    previewImage: "/assets/guppty-preview.webp",
    previewAlt:
      "Guppty 0.2.0 documentation covering setup, CLI commands, language syntax, and VM benchmarks",
    previewUrlLabel: "adrian-1-cardona.github.io/Guppty",
    architecture: [
      {
        stage: "Lexing & Parsing",
        detail:
          "Enforces 4-space indentation rules (rejecting mixed tabs or partial indents with clear source diagnostics) and lowers into an AST.",
      },
      {
        stage: "Bytecode Compiler & VM",
        detail:
          "Compiles ASTs to bytecode for a stack-based virtual machine by default, decoupling fast dispatch from debugger hooks (--interp kept as reference interpreter).",
      },
      {
        stage: "CLI & Interactive Debugger",
        detail:
          "Ships guppty new, check, run, build (standalone executable packaging), and interactive source/bytecode breakpoint debugging.",
      },
    ],
    engineeringDecisions: [
      "Decoupled the standard VM fast path from debugger hooks so normal bytecode execution incurs 0.0% instrumentation overhead.",
      "Centralized syntax keywords in src/syntax.rs with clean phase separation across lexer, parser, compiler, VM, and debugger.",
    ],
    testingAndReliability:
      "Automated GitHub Actions CI suite running cargo test and verifying example .gup programs against expected outputs on every change.",
    benchmarks: [
      {
        label: "fib(18) Deep Recursion",
        value: "8.57 ms VM vs 14.28 ms --interp (up to 40% faster bytecode)",
      },
      {
        label: "Standard Fast Path",
        value: "0.0% debugger overhead when detached (Apple Silicon release)",
      },
      {
        label: "Debugger Attached (fib 18)",
        value: "10.88 ms passive (+27%) · 10.56 ms active BP (+23%)",
      },
      {
        label: "Tight Loop (5,000 iters)",
        value: "7.05 ms VM · 6.39 ms interpreter · 3.39 ms fib(6)",
      },
    ],
  },
]

interface ExperienceItem {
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

interface SkillGroup {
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
    icon: "/assets/88b4d5756abc7f60.webp",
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
    icon: "/assets/82b62067f1237fa2.webp",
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
    icon: "/assets/b2ff165cb8b7b910.webp",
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
    icon: "/assets/75359d208992cf3b.webp",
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
  mailIcon: "/assets/b382641f68b5fc26.webp",
  trashIcon: "/assets/app-trash.webp",
  skillsIcon: "/assets/b2ff165cb8b7b910.webp",
  resumePageImage: "/assets/adrian-resume-page.webp",
  resumePdf: "/adrian-cardona-resume.pdf",
  emailHref: "mailto:cardonaadrian101@gmail.com",
} as const

export type DockLinkId = "safari" | "messages" | "mail"

interface DockLink {
  label: string
  ariaLabel: string
  href: string
  icon: string
  newTab: boolean
}

// Apps that open somewhere outside the portfolio window
export const DOCK_LINKS: Record<DockLinkId, DockLink> = {
  safari: {
    label: "GitHub",
    ariaLabel: "Open Adrian's GitHub in a new tab",
    href: ABOUT_COPY.profileDetail.githubUrl,
    icon: "/assets/app-safari.webp",
    newTab: true,
  },
  messages: {
    label: "LinkedIn",
    ariaLabel: "Message Adrian on LinkedIn (opens in a new tab)",
    href: ABOUT_COPY.profileDetail.linkedinUrl,
    icon: "/assets/app-messages.webp",
    newTab: true,
  },
  mail: {
    label: "Email",
    ariaLabel: "Email Adrian",
    href: ASSETS.emailHref,
    icon: "/assets/app-mail.webp",
    newTab: false,
  },
}

// Same left-to-right order as the default macOS Dock: Finder, Safari, Messages, Mail, Calendar, Contacts, Pages, System Settings
export const DOCK_ORDER: (TabId | DockLinkId)[] = [
  "projects",
  "safari",
  "messages",
  "mail",
  "experience",
  "about",
  "resume",
  "skills",
]
