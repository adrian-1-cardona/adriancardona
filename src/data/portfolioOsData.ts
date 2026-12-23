export type TabId = "about" | "projects" | "experience" | "skills" | "resume"

export type WindowId = TabId | "browser"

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

export interface WindowMeta {
  id: WindowId
  sidebarLabel: string
  appName: string
  toolbarTitle: string
  dockLabel: string
  dockAriaLabel: string
}

export const BROWSER_WINDOW_META: WindowMeta = {
  id: "browser",
  sidebarLabel: "LinkedIn",
  appName: "Safari",
  toolbarTitle: "LinkedIn — Browser",
  dockLabel: "LinkedIn — Browser",
  dockAriaLabel: "Show LinkedIn browser",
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
      "rest apis",
      "javascript",
      "python",
      "drupal",
      "183 tests",
      "link audit",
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
      "next.js",
      "react",
      "convex",
      "rest apis",
      "ast",
      "dependency graph",
      "incremental sync",
      "aes-256-gcm",
      "sentry",
      "codebase",
      "onboarding",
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
      "convex",
      "rest apis",
      "ast",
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
    "Computer science at Cal Poly SLO. Currently developing internal software systems at Bailey College, building Gitex, and researching how AI agents learn to cooperate.",
  availability: {
    availableText: "Available for full-time software engineering roles · May 2027",
  },
  profileDetail: {
    title: "Profile",
    name: "Adrian Cardona",
    bio: "Computer science student at Cal Poly San Luis Obispo building internal software systems, developer tools, and cooperative multi-agent reinforcement learning tooling.",
    email: "cardonaadrian101@gmail.com",
    linkedinHandle: "linkedin.com/in/adrian-cardona",
    linkedinUrl: "https://www.linkedin.com/in/adrian-cardona/",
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
  githubLabel?: string
  githubAriaLabel?: string
  icon: string
  iconAlt: string
  previewImage: string
  previewAlt: string
  previewUrlLabel: string
  architecture: ProjectArchitectureStage[]
  engineeringDecisions: string[]
  testingAndReliability: string
  /** Optional structured slots reserved for verified additions */
  benchmarks?: { label: string, value: string }[]
  codeSnippet?: { label: string, code: string }
}

export const PROJECTS_LIST: ProjectItem[] = [
  {
    id: "gitex",
    name: "Gitex",
    stack:
      "Next.js · TypeScript · React · Convex · REST APIs · AST Analysis · Clerk · Sentry",
    tagline:
      "Developer onboarding and code intelligence platform that maps unfamiliar codebases cleanly.",
    problemSolved:
      "Joining an unfamiliar repository typically requires days of manual code reading before an engineer can change code safely. Gitex indexes repositories statically and builds searchable symbol maps and dependency graphs that work without an API key, with optional user-owned LLM citations.",
    description:
      "Built with Next.js, TypeScript, React, Convex, and REST APIs to automate repository indexing and onboarding. Parses TypeScript abstract syntax trees, runs deterministic multi-signal ranked code search, computes graph-traversal change impact analysis, and supports incremental sync on repository updates.",
    kind: "Codebase intelligence",
    href: "https://gitex.dev",
    liveUrl: "https://gitex.dev",
    githubUrl: "https://github.com/adrian-1-cardona",
    githubLabel: "GitHub Profile",
    githubAriaLabel:
      "Open Adrian's GitHub profile (Gitex source repository is private)",
    icon: "/assets/gitex-favicon.ico",
    iconAlt: "Gitex icon",
    previewImage: "/assets/gitex-preview.webp",
    previewAlt: "Gitex workspace chat UI at gitex.dev",
    previewUrlLabel: "gitex.dev",
    architecture: [
      {
        stage: "Full-Stack Platform & Auth",
        detail:
          "Next.js and React workspace backed by Convex, REST APIs, Clerk authorization checks, Stripe billing, and Sentry error monitoring.",
      },
      {
        stage: "Static AST & Dependency Graphs",
        detail:
          "Parses TypeScript ASTs to index symbols, resolves cross-file imports into dependency graphs with cycle checks, and ranks code search across symbol, prefix, path, BM25, and graph centrality.",
      },
      {
        stage: "Incremental Sync & Security",
        detail:
          "Re-indexes changed files on repository updates and isolates optional user-owned LLM credentials per user with server-side AES-256-GCM encryption and SSRF guards.",
      },
    ],
    engineeringDecisions: [
      "Kept core code intelligence (AST indexing, search ranking, dependency graphs, change impact analysis) deterministic and functional without any LLM API key.",
      "Required file-and-line source citations on generated answers and focused auth test coverage on Clerk session boundaries and encrypted per-user API keys.",
    ],
    testingAndReliability:
      "Automated unit, integration, security, and Playwright end-to-end suites run in GitHub Actions CI, paired with live Sentry telemetry.",
    benchmarks: [
      {
        label: "Incremental vs. Full Static Indexing",
        value:
          "Nearly 9× faster on a 240-file synthetic test fixture (controlled benchmark, not production telemetry)",
      },
      {
        label: "Deterministic Offline Analysis",
        value:
          "Multi-signal AST search (exact, prefix, path, kind, BM25, centrality) and impact graphs run without an API key",
      },
    ],
  },
  {
    id: "guppty",
    name: "Guppty",
    githubRepoName: "Guppty",
    stack: "Rust · Lexer & AST · Bytecode Compiler · Stack VM · CLI & Debugger",
    tagline:
      "Indentation-based programming language in Rust with a bytecode compiler, stack VM, and interactive debugger.",
    problemSolved:
      "Implementing a language from scratch demonstrates how source text turns into verified behavior—keeping lexical indentation checks, recursive parsing, AST representation, bytecode compilation, stack VM execution, and source debugging cleanly separated.",
    description:
      "Small indentation-based (.gup) programming language implemented from scratch in Rust. Compiles 4-space indented programs to bytecode executed on a stack virtual machine, while retaining a reference tree-walking interpreter (--interp), project CLI (new, check, run, build), and breakpoint debugger.",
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
        stage: "Lexing & AST Parsing",
        detail:
          "Enforces strict 4-space indentation blocks (rejecting mixed tabs or partial indents with source errors) and parses statements, functions, and control flow into an AST.",
      },
      {
        stage: "Compiler & Dual Backends",
        detail:
          "Lowers ASTs into bytecode for a stack-based virtual machine by default, keeping debugger hooks off the fast dispatch path and preserving --interp as a reference tree-walking interpreter.",
      },
      {
        stage: "CLI & Interactive Debugger",
        detail:
          "Ships guppty new, check, run, build (standalone native executable), and debug with line/function breakpoints and VM inspection.",
      },
    ],
    engineeringDecisions: [
      "Decoupled the standard VM fast path from debugger hooks so normal execution avoids instrumentation overhead.",
      "Centralized syntax keywords in src/syntax.rs with clean compiler phase separation and .gup example files doubling as regression checks.",
    ],
    testingAndReliability:
      "Cross-platform GitHub Actions CI matrix (Ubuntu, macOS, Windows on Rust 1.82 and stable) running cargo fmt --check, cargo clippy -D warnings, cargo test, and automated .gup behavior suites.",
    codeSnippet: {
      label: "Verified example (examples/recursion_fib.gup)",
      code: "fib(n)\n    if n <= 1\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nout(fib(6))",
    },
    benchmarks: [
      {
        label: "fib(18) Deep Recursion",
        value: "8.57 ms VM vs 14.28 ms --interp (40% faster bytecode)",
      },
      {
        label: "Detached Fast Path",
        value:
          "Separate run_loop dispatch (no per-opcode hook check, Apple Silicon release)",
      },
      {
        label: "Debugger Attached (fib 18)",
        value: "10.88 ms passive (+27%) · 10.56 ms active BP (+23%)",
      },
      {
        label: "Tight Loop (5,000 iters)",
        value: "7.05 ms VM vs 6.39 ms --interp (10% slower on tight loop)",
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
      "Building internal web tools and data workflows to organize a 58,000+ photo collection and monitor 16 college websites.",
    highlights: [
      "Designed and deployed a media management platform using JavaScript and REST APIs, centralizing organization and search across a collection of 58,000+ college photos.",
      "Automated SharePoint and OneDrive transfers with batch processing, persistent progress tracking, and duplicate prevention, paired with local Python validation tools backed by 183 passing automated tests (54 JavaScript, 129 Python).",
      "Built a local Python website auditing tool that automatically detects broken links across 16 college websites and generates operational reports for staff.",
      "Completed 30 HTML and Drupal website update requests and deployed a shared magazine widget across 16 college websites.",
    ],
    scopeNote:
      "Source collection spans 58,000+ photos (~455 GB); full migration reconciliation awaits a destination library export.",
    techTags: [
      "JavaScript",
      "Python",
      "REST APIs",
      "SharePoint",
      "Power Automate",
      "Drupal",
      "HTML",
      "Automated Testing",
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
      "Researching how AI agents learn to cooperate and complete shared tasks together, under Prof. Rodrigo Canaan.",
    highlights: [
      "Built a reproducible Python experimentation platform with Ray RLlib on Overcooked-AI to study how AI agents learn to cooperate on shared tasks.",
      "Automated cross-play evaluation suites pairing separately trained policies to surface coordination failures, role conflicts, and deadlocks.",
      "Developed a Pygame simulator and Streamlit coordination matrix dashboard so researchers can inspect episodes and compare policy pairs side by side.",
      "Maintained experimental reproducibility with pytest contract checks running in GitHub Actions CI.",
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
      "Analyzed student financial aid and enrollment data to understand where California community college students struggle to complete the FAFSA.",
    highlights: [
      "Queried financial aid and enrollment datasets with SQL to trace completion drop-off across student cohorts.",
      "Summarized common completion barriers so advising and student support efforts could target high-need steps.",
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
      "Built Python document retrieval tools so reviewers can ask questions over multi-page mortgage and lease records and check source passages.",
    highlights: [
      "Implemented retrieval-augmented generation (RAG) pipelines in Python with LlamaIndex to index and query long mortgage and lease PDFs.",
      "Grounded generated answers in retrieved excerpts so reviewers could verify outputs directly against the source document.",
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
    icon: "/assets/app-terminal.webp",
    items: [
      {
        name: "Python",
        targetTab: "experience",
        context: "CSSE Overcooked-AI, Bailey tools & Extern RAG",
      },
      {
        name: "TypeScript",
        targetTab: "projects",
        context: "Gitex code intelligence platform & PortfolioOS",
      },
      {
        name: "JavaScript",
        targetTab: "experience",
        context: "Bailey College 58k-photo media platform & Gitex UI",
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
        context: "Production error monitoring in Gitex",
      },
      {
        name: "Power Automate & SharePoint",
        targetTab: "experience",
        context: "Bailey College 58k-photo transfers & REST integration",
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
      "RAG, LlamaIndex, LLM APIs, Multi-Agent RL",
    icon: "/assets/75359d208992cf3b.webp",
    items: [
      {
        name: "LLM APIs",
        targetTab: "projects",
        context: "Grounded, cited repository answers in Gitex",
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
  skillsIcon: "/assets/b2ff165cb8b7b910.webp",
  resumePageImage: "/assets/adrian-resume-page.webp",
  resumePdf: "/adrian-cardona-resume.pdf",
  emailHref: "mailto:cardonaadrian101@gmail.com",
} as const

export const ALL_WINDOW_METAS: WindowMeta[] = [
  ...PORTFOLIO_TABS,
  BROWSER_WINDOW_META,
]

export type DockLinkId = "github" | "mail"

interface DockLink {
  label: string
  ariaLabel: string
  href: string
  icon: string
  newTab: boolean
}

// Apps that open something outside the portfolio windows
export const DOCK_LINKS: Record<DockLinkId, DockLink> = {
  github: {
    label: "GitHub",
    ariaLabel: "Open Adrian's GitHub in a new tab",
    href: ABOUT_COPY.profileDetail.githubUrl,
    icon: "/assets/github.svg",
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

// The five portfolio sections, then GitHub, LinkedIn (integrated browser), and Mail after the divider
export const DOCK_ORDER: (WindowId | DockLinkId)[] = [
  ...PORTFOLIO_TABS.map((tab) => tab.id),
  "github",
  "browser",
  "mail",
]
