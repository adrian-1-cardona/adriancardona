import { useEffect, useRef, useState } from "react"
import CalendarBadge from "@/components/portfolio/CalendarBadge"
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

interface PortfolioWindowProps {
  activeTab: TabId
  aboutSubView: AboutSubView
  selectedSkillGroup: SkillGroupId | null
  openToOpportunities: boolean
  windowOpen: boolean
  windowMinimized: boolean
  maximized: boolean
  position: { left: number; top: number }
  onChangePosition: (next: { left: number; top: number }) => void
  onSelectTab: (tab: TabId) => void
  onChangeAboutSubView: (sub: AboutSubView) => void
  onSelectSkillGroup: (group: SkillGroupId | null) => void
  onToggleOpportunities: () => void
  onClose: () => void
  onMinimize: () => void
  onToggleMaximize: () => void
}

export default function PortfolioWindow({
  activeTab,
  aboutSubView,
  selectedSkillGroup,
  openToOpportunities,
  windowOpen,
  windowMinimized,
  maximized,
  position,
  onChangePosition,
  onSelectTab,
  onChangeAboutSubView,
  onSelectSkillGroup,
  onToggleOpportunities,
  onClose,
  onMinimize,
  onToggleMaximize,
}: PortfolioWindowProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchFocused, setSearchFocused] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [dragging, setDragging] = useState(false)
  const windowRef = useRef<HTMLDivElement>(null)
  const dragStateRef = useRef<{
    startX: number
    startY: number
    origLeft: number
    origTop: number
    parentW: number
    parentH: number
  } | null>(null)

  const currentTabMeta =
    PORTFOLIO_TABS.find((t) => t.id === activeTab) ?? PORTFOLIO_TABS[0]

  const trimmedQuery = searchQuery.trim().toLowerCase()
  const searchMatches = trimmedQuery
    ? PORTFOLIO_TABS.filter(
        (tab) =>
          tab.sidebarLabel.toLowerCase().includes(trimmedQuery) ||
          tab.searchSubtitle.toLowerCase().includes(trimmedQuery) ||
          tab.keywords.some((kw) => kw.includes(trimmedQuery)),
      )
    : []

  useEffect(() => {
    if (!dragging) return

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current
      if (!drag) return
      const dxPct = ((e.clientX - drag.startX) / Math.max(1, drag.parentW)) * 100
      const dyPct = ((e.clientY - drag.startY) / Math.max(1, drag.parentH)) * 100
      onChangePosition({
        left: Math.max(-10, Math.min(48, drag.origLeft + dxPct)),
        top: Math.max(5, Math.min(40, drag.origTop + dyPct)),
      })
    }

    const onPointerUp = () => {
      dragStateRef.current = null
      setDragging(false)
    }

    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerUp)
    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerUp)
    }
  }, [dragging, onChangePosition])

  if (!windowOpen) return null

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (maximized || window.innerWidth <= 700) return
    const target = e.target as HTMLElement
    if (target.closest("button, input, label, a")) return
    const parent = windowRef.current?.parentElement
    if (!parent) return
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origLeft: position.left,
      origTop: position.top,
      parentW: parent.clientWidth,
      parentH: parent.clientHeight,
    }
    setDragging(true)
  }

  return (
    <div
      ref={windowRef}
      className={`mac-window${maximized ? " maximized" : ""}${windowMinimized ? " minimized" : ""}${dragging ? " dragging" : ""}`}
      data-node-id="4365:31852"
      style={{
        left: `${position.left}%`,
        top: `${position.top}%`,
      }}
    >
      <aside className={`window-sidebar${sidebarCollapsed ? " collapsed" : ""}`}>
        <div className="sidebar-header-row">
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
              aria-label="Enter full screen"
              onClick={onToggleMaximize}
            />
          </div>
          <button
            type="button"
            className="liquid-glass-pill sidebar-toggle-btn"
            aria-label={sidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
            title={sidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
            onClick={() => setSidebarCollapsed((prev) => !prev)}
          >
            <svg width="14" height="12" viewBox="0 0 14 12" fill="none" aria-hidden="true">
              <rect x="0.75" y="0.75" width="12.5" height="10.5" rx="2.2" stroke="currentColor" strokeWidth="1.2" />
              <line x1="4.75" y1="1" x2="4.75" y2="11" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>
        </div>

        <p className="sidebar-label">Favorites</p>
        {PORTFOLIO_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={activeTab === tab.id ? "selected" : ""}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.id === "experience" ? (
              <CalendarBadge />
            ) : (
              <img alt="" src={tab.sidebarIcon} />
            )}{" "}
            {tab.sidebarLabel}
          </button>
        ))}

        <p className="sidebar-label">Education</p>
        <button
          type="button"
          className="sidebar-education"
          onClick={() => {
            onSelectTab("about")
            onChangeAboutSubView("education")
          }}
        >
          <img
            className="education-mark"
            alt=""
            src={ABOUT_COPY.sidebarEducation.icon}
          />
          <div>
            <small>{ABOUT_COPY.sidebarEducation.schoolShort}</small>
            <strong>{ABOUT_COPY.sidebarEducation.degreeShort}</strong>
            <p>{ABOUT_COPY.sidebarEducation.graduationShort}</p>
          </div>
        </button>

        <a className="sidebar-contact" href={ASSETS.emailHref}>
          <img alt="" src={ASSETS.mailIcon} /> Contact me
        </a>
      </aside>

      <div className="window-content">
        <div
          className="window-toolbar"
          onPointerDown={startDrag}
          onDoubleClick={(e) => {
            const target = e.target as HTMLElement
            if (!target.closest("button, input, label")) onToggleMaximize()
          }}
        >
          {sidebarCollapsed && (
            <div className="toolbar-collapsed-leading">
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
                  aria-label="Enter full screen"
                  onClick={onToggleMaximize}
                />
              </div>
              <button
                type="button"
                className="liquid-glass-pill sidebar-toggle-btn"
                aria-label="Show sidebar"
                title="Show sidebar"
                onClick={() => setSidebarCollapsed(false)}
              >
                <svg width="14" height="12" viewBox="0 0 14 12" fill="none" aria-hidden="true">
                  <rect x="0.75" y="0.75" width="12.5" height="10.5" rx="2.2" stroke="currentColor" strokeWidth="1.2" />
                  <line x1="4.75" y1="1" x2="4.75" y2="11" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </button>
            </div>
          )}

          <div className="toolbar-group liquid-glass-pill">
            <button
              type="button"
              aria-label="Open About"
              onClick={() => {
                onSelectTab("about")
                onChangeAboutSubView("overview")
              }}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Open Projects"
              onClick={() => onSelectTab("projects")}
            >
              ›
            </button>
          </div>

          <strong>{currentTabMeta.toolbarTitle}</strong>

          <div className="toolbar-actions">
            <button
              type="button"
              className="liquid-glass-pill"
              aria-label="Maximize window"
              onClick={onToggleMaximize}
            >
              ▦
            </button>
            <label className="toolbar-search liquid-glass-pill">
              <span>⌕</span>
              <input
                aria-label="Search portfolio"
                placeholder="Search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => {
                  window.setTimeout(() => setSearchFocused(false), 140)
                }}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setSearchQuery("")
                    ;(e.target as HTMLInputElement).blur()
                  } else if (e.key === "Enter" && searchMatches.length > 0) {
                    onSelectTab(searchMatches[0].id)
                    setSearchQuery("")
                  }
                }}
              />
            </label>
          </div>
        </div>

        {trimmedQuery.length > 0 && (searchFocused || searchMatches.length > 0) && (
          <div className="search-results">
            {searchMatches.map((match) => (
              <button
                key={match.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelectTab(match.id)
                  setSearchQuery("")
                }}
              >
                <strong>{match.sidebarLabel}</strong>
                <span>{match.searchSubtitle}</span>
              </button>
            ))}
          </div>
        )}

        {activeTab === "about" && (
          <AboutView
            subView={aboutSubView}
            onChangeSubView={onChangeAboutSubView}
            openToOpportunities={openToOpportunities}
            onToggleOpportunities={onToggleOpportunities}
          />
        )}
        {activeTab === "projects" && <ProjectsView />}
        {activeTab === "experience" && <ExperienceView />}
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
  )
}
