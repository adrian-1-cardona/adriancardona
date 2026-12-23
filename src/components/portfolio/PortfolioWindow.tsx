import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import CalendarBadge from "@/components/portfolio/CalendarBadge"
import SystemIcon from "@/components/portfolio/SystemIcon"
import {
  AboutView,
  ExperienceView,
  ProjectsView,
  ResumeView,
  SkillsView,
} from "@/components/portfolio/Views"
import {
  ABOUT_COPY,
  ASSETS,
  PORTFOLIO_TABS,
  type AboutSubView,
  type SkillGroupId,
  type TabId,
} from "@/data/portfolioOsData"
import type { GitHubActivityResult } from "@/lib/github"
import {
  clampNumber,
  clampWindowGeometry,
  type WindowGeometry,
} from "@/lib/persistence"
import {
  getSearchIndex,
  searchPortfolioIndex,
  splitHighlightParts,
  type SearchEntry,
  type SearchNavigatePayload,
} from "@/lib/search"

type ResizeEdge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

const RESIZE_EDGES: ResizeEdge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"]

// "closing" keeps the window mounted long enough to fade out; "opening" plays the reopen animation
type WindowPresence = "open" | "opening" | "closing" | "closed"

// Match the .mac-window.closing transition and mac-window-open animation in index.css
const WINDOW_CLOSE_MS = 180
const WINDOW_OPEN_MS = 240

interface PortfolioWindowProps {
  activeTab: TabId
  aboutSubView: AboutSubView
  selectedProjectId: string | null
  selectedExperienceId: string | null
  selectedSkillGroup: SkillGroupId | null
  windowOpen: boolean
  windowMinimized: boolean
  windowFocused: boolean
  // Frontmost window; on phones only this one is shown
  isFront: boolean
  zIndex: number
  /** CSS transform placing the window in the Mission Control grid; null outside the overview */
  overviewTransform?: string | null
  sidebarCollapsed: boolean
  geometry: WindowGeometry
  githubData: GitHubActivityResult | null
  canGoBack: boolean
  canGoForward: boolean
  onGoBack: () => void
  onGoForward: () => void
  onFocusWindow: () => void
  onChangeGeometry: (tab: TabId, next: WindowGeometry) => void
  onOverviewKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void
  onToggleSidebar: () => void
  onSelectTab: (tab: TabId) => void
  onNavigate: (payload: SearchNavigatePayload) => void
  onChangeAboutSubView: (sub: AboutSubView) => void
  onSelectProject: (projectId: string | null) => void
  onSelectExperience: (experienceId: string | null) => void
  onSelectSkillGroup: (group: SkillGroupId | null) => void
  onCopyShareUrl: (projectId?: string) => void
  onClose: () => void
  onMinimize: () => void
  onToggleMaximize: () => void
}

function HighlightInline({ text, query }: { text: string, query: string }) {
  return (
    <>
      {splitHighlightParts(text, query).map((part, idx) =>
        part.match ? (
          <mark key={idx} className="spotlight-mark">
            {part.text}
          </mark>
        ) : (
          <span key={idx}>{part.text}</span>
        ),
      )}
    </>
  )
}

function TrafficLights({
  maximized,
  onClose,
  onMinimize,
  onToggleMaximize,
}: {
  maximized: boolean
  onClose: () => void
  onMinimize: () => void
  onToggleMaximize: () => void
}) {
  return (
    <div className="window-controls">
      <button
        type="button"
        className="close"
        aria-label="Close window"
        onClick={onClose}
      />
      <button
        type="button"
        className="minimize"
        aria-label="Minimize window"
        onClick={onMinimize}
      />
      <button
        type="button"
        className="zoom"
        aria-label={maximized ? "Restore window size" : "Enter full screen"}
        onClick={onToggleMaximize}
      />
    </div>
  )
}

export default function PortfolioWindow({
  activeTab,
  aboutSubView,
  selectedProjectId,
  selectedExperienceId,
  selectedSkillGroup,
  windowOpen,
  windowMinimized,
  windowFocused,
  isFront,
  zIndex,
  overviewTransform = null,
  sidebarCollapsed,
  geometry,
  githubData,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
  onFocusWindow,
  onChangeGeometry,
  onOverviewKeyDown,
  onToggleSidebar,
  onSelectTab,
  onNavigate,
  onChangeAboutSubView,
  onSelectProject,
  onSelectExperience,
  onSelectSkillGroup,
  onCopyShareUrl,
  onClose,
  onMinimize,
  onToggleMaximize,
}: PortfolioWindowProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchActiveIndex, setSearchActiveIndex] = useState(0)
  const [mobileMenuTab, setMobileMenuTab] = useState<TabId | null>(null)
  const mobileMenuOpen = mobileMenuTab === activeTab
  const closeMobileMenu = () => setMobileMenuTab(null)
  const [interacting, setInteracting] = useState(false)
  const windowRef = useRef<HTMLDivElement>(null)
  const searchBlurTimerRef = useRef<number | null>(null)
  const interactionRef = useRef<{
    kind: "drag" | "resize"
    edge?: ResizeEdge
    startX: number
    startY: number
    orig: WindowGeometry
    parentW: number
    parentH: number
  } | null>(null)

  const currentTabMeta =
    PORTFOLIO_TABS.find((t) => t.id === activeTab) ?? PORTFOLIO_TABS[0]

  const searchIndex = useMemo(() => getSearchIndex(), [])
  const trimmedQuery = searchQuery.trim()
  const searchMatches = useMemo(
    () =>
      trimmedQuery ? searchPortfolioIndex(searchIndex, trimmedQuery, 7) : [],
    [searchIndex, trimmedQuery],
  )

  const [presence, setPresence] = useState<WindowPresence>(
    windowOpen ? "open" : "closed",
  )
  const [prevWindowOpen, setPrevWindowOpen] = useState(windowOpen)
  if (prevWindowOpen !== windowOpen) {
    setPrevWindowOpen(windowOpen)
    setPresence(
      windowOpen ? (presence === "closed" ? "opening" : "open") : "closing",
    )
  }

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileMenu()
    }
    window.addEventListener("keydown", onEsc)
    return () => window.removeEventListener("keydown", onEsc)
  }, [mobileMenuOpen])

  useEffect(() => {
    if (presence !== "opening" && presence !== "closing") return
    const id = window.setTimeout(
      () => setPresence(presence === "closing" ? "closed" : "open"),
      presence === "closing" ? WINDOW_CLOSE_MS : WINDOW_OPEN_MS,
    )
    return () => window.clearTimeout(id)
  }, [presence])

  // Minimize into this app's Dock icon, like the macOS "Scale" effect
  useLayoutEffect(() => {
    if (!windowMinimized) return
    const win = windowRef.current
    const screenEl = win?.offsetParent
    const dockIcon = document.querySelector(
      `.mac-dock [data-app="${activeTab}"]`,
    )
    if (!win || !(screenEl instanceof HTMLElement) || !dockIcon) return
    const screenRect = screenEl.getBoundingClientRect()
    const iconRect = dockIcon.getBoundingClientRect()
    const dx =
      iconRect.left - screenRect.left + iconRect.width / 2 -
      (win.offsetLeft + win.offsetWidth / 2)
    const dy =
      iconRect.top - screenRect.top + iconRect.height / 2 -
      (win.offsetTop + win.offsetHeight / 2)
    const scale = Math.min(
      0.3,
      Math.max(0.02, iconRect.width / Math.max(1, win.offsetWidth)),
    )
    win.style.setProperty("--minimize-x", `${Math.round(dx)}px`)
    win.style.setProperty("--minimize-y", `${Math.round(dy)}px`)
    win.style.setProperty("--minimize-scale", scale.toFixed(3))
  }, [activeTab, windowMinimized])

  useEffect(() => {
    return () => {
      if (searchBlurTimerRef.current !== null) {
        window.clearTimeout(searchBlurTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!interacting) return

    const onPointerMove = (e: PointerEvent) => {
      const action = interactionRef.current
      if (!action) return
      const dxPct =
        ((e.clientX - action.startX) / Math.max(1, action.parentW)) * 100
      const dyPct =
        ((e.clientY - action.startY) / Math.max(1, action.parentH)) * 100

      if (action.kind === "drag") {
        onChangeGeometry(
          activeTab,
          clampWindowGeometry(
            {
              ...action.orig,
              left: action.orig.left + dxPct,
              top: action.orig.top + dyPct,
            },
            action.parentW,
            action.parentH,
          ),
        )
        return
      }

      const edge = action.edge ?? "se"
      const minW = Math.min(94, Math.max(26, (360 / Math.max(320, action.parentW)) * 100))
      const minH = Math.min(82, Math.max(38, (360 / Math.max(400, action.parentH)) * 100))
      let nextLeft = action.orig.left
      let nextTop = action.orig.top
      let nextWidth = action.orig.width
      let nextHeight = action.orig.height

      if (edge.includes("e")) nextWidth = action.orig.width + dxPct
      if (edge.includes("s")) nextHeight = action.orig.height + dyPct
      if (edge.includes("w")) {
        const anchorRight = action.orig.left + action.orig.width
        nextLeft = clampNumber(
          action.orig.left + dxPct,
          0.5,
          anchorRight - minW,
        )
        nextWidth = anchorRight - nextLeft
      }
      if (edge.includes("n")) {
        const anchorBottom = action.orig.top + action.orig.height
        nextTop = clampNumber(
          action.orig.top + dyPct,
          5,
          anchorBottom - minH,
        )
        nextHeight = anchorBottom - nextTop
      }

      onChangeGeometry(
        activeTab,
        clampWindowGeometry(
          {
            left: nextLeft,
            top: nextTop,
            width: nextWidth,
            height: nextHeight,
            maximized: false,
          },
          action.parentW,
          action.parentH,
        ),
      )
    }

    const onPointerUp = () => {
      interactionRef.current = null
      setInteracting(false)
    }

    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerUp)
    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerUp)
    }
  }, [activeTab, interacting, onChangeGeometry])

  if (presence === "closed") return null
  const closing = presence === "closing"

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    onFocusWindow()
    if (geometry.maximized || window.innerWidth <= 720) return
    const target = e.target as HTMLElement
    if (target.closest("button, input, label, a")) return
    const parent = windowRef.current?.parentElement
    if (!parent) return
    interactionRef.current = {
      kind: "drag",
      startX: e.clientX,
      startY: e.clientY,
      orig: geometry,
      parentW: parent.clientWidth,
      parentH: parent.clientHeight,
    }
    setInteracting(true)
  }

  const startResize = (
    edge: ResizeEdge,
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    e.stopPropagation()
    onFocusWindow()
    if (geometry.maximized || window.innerWidth <= 720) return
    const parent = windowRef.current?.parentElement
    if (!parent) return
    interactionRef.current = {
      kind: "resize",
      edge,
      startX: e.clientX,
      startY: e.clientY,
      orig: geometry,
      parentW: parent.clientWidth,
      parentH: parent.clientHeight,
    }
    setInteracting(true)
  }

  const handleToolbarSearchRun = (entry: SearchEntry) => {
    setSearchQuery("")
    setSearchFocused(false)
    if (entry.actionType === "navigate" && entry.payload) {
      onNavigate(entry.payload)
    } else if (entry.actionType === "external" && entry.href) {
      window.open(entry.href, "_blank", "noopener,noreferrer")
    } else if (entry.actionType === "download" && entry.href) {
      const link = document.createElement("a")
      link.href = entry.href
      link.download = ""
      link.click()
    }
  }

  const inOverview = Boolean(overviewTransform)

  return (
    <section
      ref={windowRef}
      role="region"
      data-window-tab={activeTab}
      aria-label={`${currentTabMeta.toolbarTitle} window`}
      aria-description={inOverview ? "Press Enter to focus window" : undefined}
      tabIndex={inOverview ? 0 : undefined}
      className={`mac-window${geometry.maximized ? " maximized" : ""}${
        windowMinimized ? " minimized" : ""
      }${interacting ? " dragging" : ""}${
        windowFocused ? " focused" : " unfocused"
      }${isFront ? " front" : ""}${closing ? " closing" : ""}${presence === "opening" ? " opening" : ""}${inOverview ? " in-overview" : ""}`}
      aria-hidden={closing || undefined}
      inert={closing || undefined}
      data-node-id="4365:31852"
      style={{
        zIndex,
        left: `${geometry.left}%`,
        top: `${geometry.top}%`,
        width: `${geometry.width}%`,
        height: `${geometry.height}%`,
        ...(overviewTransform
          ? ({ "--overview-transform": overviewTransform } as CSSProperties)
          : null),
      }}
      onPointerDown={onFocusWindow}
      onKeyDown={inOverview ? onOverviewKeyDown : undefined}
    >
      {!geometry.maximized &&
        RESIZE_EDGES.map((edge) => (
          <div
            key={edge}
            aria-hidden="true"
            className={`window-resize-handle resize-${edge}`}
            onPointerDown={(e) => startResize(edge, e)}
          />
        ))}

      {mobileMenuOpen && (
        <div
          className="mobile-sidebar-backdrop"
          aria-hidden="true"
          onClick={closeMobileMenu}
        />
      )}

      <aside
        className={`window-sidebar${sidebarCollapsed ? " collapsed" : ""}${
          mobileMenuOpen ? " mobile-open" : ""
        }`}
        aria-label="Portfolio sections"
        inert={inOverview || undefined}
      >
        <div className="sidebar-header-row">
          <TrafficLights
            maximized={geometry.maximized}
            onClose={onClose}
            onMinimize={onMinimize}
            onToggleMaximize={onToggleMaximize}
          />
          <button
            type="button"
            className="liquid-glass-pill sidebar-toggle-btn"
            aria-label={sidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
            title={sidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
            onClick={() => {
              closeMobileMenu()
              onToggleSidebar()
            }}
          >
            <SystemIcon name="sidebar.left" size={14} />
          </button>
        </div>

        <p className="sidebar-label">Favorites</p>
        <nav
          aria-label="Primary portfolio sections"
          className="sidebar-nav-list"
        >
          {PORTFOLIO_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={activeTab === tab.id ? "selected" : ""}
              onClick={() => {
                closeMobileMenu()
                onSelectTab(tab.id)
              }}
            >
              {tab.id === "experience" ? (
                <CalendarBadge />
              ) : (
                <img alt="" src={tab.sidebarIcon} decoding="async" />
              )}{" "}
              <span>{tab.sidebarLabel}</span>
            </button>
          ))}
        </nav>

        <p className="sidebar-label">Education</p>
        <button
          type="button"
          className="sidebar-education"
          onClick={() => {
            closeMobileMenu()
            onNavigate({ tab: "about", aboutSubView: "education" })
          }}
        >
          <img
            className="education-mark"
            alt=""
            src={ABOUT_COPY.sidebarEducation.icon}
            decoding="async"
          />
          <div>
            <small>{ABOUT_COPY.sidebarEducation.schoolShort}</small>
            <strong>{ABOUT_COPY.sidebarEducation.degreeShort}</strong>
          </div>
        </button>

        <a className="sidebar-contact" href={ASSETS.emailHref}>
          <img alt="" src={ASSETS.mailIcon} decoding="async" /> Contact me
        </a>
      </aside>

      <div className="window-content" inert={inOverview || undefined}>
        <div
          className="window-toolbar"
          onPointerDown={startDrag}
          onDoubleClick={(e) => {
            const target = e.target as HTMLElement
            if (!target.closest("button, input, label")) onToggleMaximize()
          }}
        >
          <div className="toolbar-mobile-leading">
            <button
              type="button"
              className="liquid-glass-pill mobile-nav-toggle"
              aria-label={
                mobileMenuOpen ? "Close sections menu" : "Open sections menu"
              }
              aria-expanded={mobileMenuOpen}
              onClick={() =>
                setMobileMenuTab((prev) => (prev === activeTab ? null : activeTab))
              }
            >
              <SystemIcon name="sidebar.left" size={14} />
            </button>
          </div>

          <div className="toolbar-collapsed-leading">
            <TrafficLights
              maximized={geometry.maximized}
              onClose={onClose}
              onMinimize={onMinimize}
              onToggleMaximize={onToggleMaximize}
            />
            <button
              type="button"
              className="liquid-glass-pill sidebar-toggle-btn"
              aria-label={mobileMenuOpen ? "Hide sidebar" : "Show sidebar"}
              title={mobileMenuOpen ? "Hide sidebar" : "Show sidebar"}
              aria-expanded={mobileMenuOpen || undefined}
              onClick={() => {
                const w = windowRef.current?.clientWidth ?? window.innerWidth
                if (w < 640) {
                  setMobileMenuTab((prev) =>
                    prev === activeTab ? null : activeTab,
                  )
                } else {
                  onToggleSidebar()
                }
              }}
            >
              <SystemIcon name="sidebar.left" size={14} />
            </button>
          </div>

          <div className="toolbar-group liquid-glass-pill">
            <button
              type="button"
              aria-label="Navigate back"
              disabled={!canGoBack}
              onClick={onGoBack}
            >
              <SystemIcon name="chevron.left" />
            </button>
            <button
              type="button"
              aria-label="Navigate forward"
              disabled={!canGoForward}
              onClick={onGoForward}
            >
              <SystemIcon name="chevron.right" />
            </button>
          </div>

          <h1 className="window-toolbar-heading">
            {currentTabMeta.toolbarTitle}
          </h1>

          <div className="toolbar-actions">
            <label className="toolbar-search liquid-glass-pill">
              <SystemIcon name="magnifyingglass" size={13} />
              <input
                role="combobox"
                aria-label="Search portfolio"
                aria-expanded={trimmedQuery.length > 0 && searchFocused}
                aria-controls={`quick-search-list-${activeTab}`}
                aria-activedescendant={
                  trimmedQuery.length > 0 &&
                  searchFocused &&
                  searchMatches[searchActiveIndex]
                    ? `quick-search-opt-${activeTab}-${searchMatches[searchActiveIndex].entry.id}`
                    : undefined
                }
                placeholder="Search"
                value={searchQuery}
                onFocus={() => {
                  if (searchBlurTimerRef.current !== null) {
                    window.clearTimeout(searchBlurTimerRef.current)
                    searchBlurTimerRef.current = null
                  }
                  setSearchFocused(true)
                }}
                onBlur={() => {
                  searchBlurTimerRef.current = window.setTimeout(
                    () => setSearchFocused(false),
                    160,
                  )
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setSearchActiveIndex(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setSearchQuery("")
                    setSearchActiveIndex(0)
                    ;(e.target as HTMLInputElement).blur()
                  } else if (e.key === "ArrowDown" && searchMatches.length > 0) {
                    e.preventDefault()
                    setSearchActiveIndex(
                      (prev) => (prev + 1) % searchMatches.length,
                    )
                  } else if (e.key === "ArrowUp" && searchMatches.length > 0) {
                    e.preventDefault()
                    setSearchActiveIndex(
                      (prev) =>
                        (prev - 1 + searchMatches.length) %
                        searchMatches.length,
                    )
                  } else if (e.key === "Enter" && searchMatches.length > 0) {
                    const selected =
                      searchMatches[searchActiveIndex] ?? searchMatches[0]
                    handleToolbarSearchRun(selected.entry)
                  }
                }}
              />
            </label>
          </div>
        </div>

        {trimmedQuery.length > 0 && searchFocused && (
          <div
            id={`quick-search-list-${activeTab}`}
            className="search-results"
            role="listbox"
            aria-label="Quick search results"
          >
            {searchMatches.length === 0 ? (
              <div className="search-results-empty">
                No matches for &ldquo;{trimmedQuery}&rdquo;
              </div>
            ) : (
              searchMatches.map(({ entry }, idx) => (
                <button
                  key={entry.id}
                  id={`quick-search-opt-${activeTab}-${entry.id}`}
                  type="button"
                  role="option"
                  aria-selected={idx === searchActiveIndex}
                  className={idx === searchActiveIndex ? "active" : ""}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setSearchActiveIndex(idx)}
                  onClick={() => handleToolbarSearchRun(entry)}
                >
                  <div>
                    <strong>
                      <HighlightInline
                        text={entry.title}
                        query={trimmedQuery}
                      />
                    </strong>
                    <span className="search-result-sub">
                      <HighlightInline
                        text={entry.subtitle}
                        query={trimmedQuery}
                      />
                    </span>
                  </div>
                  <span className="spotlight-badge">{entry.badge}</span>
                </button>
              ))
            )}
          </div>
        )}

        <div className="window-view-body">
          {activeTab === "about" && (
            <AboutView
              subView={aboutSubView}
              onChangeSubView={onChangeAboutSubView}
              onNavigateTab={(tab, projectId) =>
                onNavigate(projectId ? { tab, projectId } : { tab })
              }
            />
          )}
          {activeTab === "projects" && (
            <ProjectsView
              selectedProjectId={selectedProjectId}
              onSelectProject={onSelectProject}
              githubData={githubData}
              onCopyShareUrl={(projectId) => onCopyShareUrl(projectId)}
            />
          )}
          {activeTab === "experience" && (
            <ExperienceView
              selectedExperienceId={selectedExperienceId}
              onSelectExperience={onSelectExperience}
              githubData={githubData}
            />
          )}
          {activeTab === "skills" && (
            <SkillsView
              selectedGroup={selectedSkillGroup}
              onSelectGroup={onSelectSkillGroup}
              onNavigateTab={onSelectTab}
            />
          )}
          {activeTab === "resume" && <ResumeView />}
        </div>
      </div>
    </section>
  )
}
