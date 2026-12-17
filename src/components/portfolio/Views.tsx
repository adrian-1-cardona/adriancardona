import { useState } from "react"
import {
  ABOUT_COPY,
  ASSETS,
  EXPERIENCE_LIST,
  PROJECTS_LIST,
  SKILL_GROUPS,
  type AboutSubView,
  type SkillGroupId,
  type TabId,
} from "@/data/portfolioOsData"

interface AboutViewProps {
  subView: AboutSubView
  onChangeSubView: (next: AboutSubView) => void
  openToOpportunities: boolean
  onToggleOpportunities: () => void
}

export function AboutView({
  subView,
  onChangeSubView,
  openToOpportunities,
  onToggleOpportunities,
}: AboutViewProps) {
  return (
    <div className="screen-panel hello-panel">
      <div className="about-utility">
        {subView === "overview" && (
          <div className="about-overview">
            <h3>Profile</h3>
            <div className="about-native-list">
              <button type="button" onClick={() => onChangeSubView("profile")}>
                <img alt="" src={ABOUT_COPY.profileRow.icon} />
                <span>
                  <strong>{ABOUT_COPY.profileRow.name}</strong>
                  <small>{ABOUT_COPY.profileRow.subtitle}</small>
                </span>
                <b>›</b>
              </button>
            </div>

            <h3>Education</h3>
            <div className="about-native-list">
              <button type="button" onClick={() => onChangeSubView("education")}>
                <img
                  className="about-education-icon"
                  alt=""
                  src={ABOUT_COPY.educationRow.icon}
                />
                <span>
                  <strong>{ABOUT_COPY.educationRow.name}</strong>
                  <small>{ABOUT_COPY.educationRow.subtitle}</small>
                </span>
                <b>›</b>
              </button>
            </div>

            <div className="availability-setting">
              <span>
                <strong>{ABOUT_COPY.availability.title}</strong>
                <small>{ABOUT_COPY.availability.subtitle}</small>
              </span>
              <button
                type="button"
                className={openToOpportunities ? "enabled" : ""}
                role="switch"
                aria-checked={openToOpportunities}
                aria-label={ABOUT_COPY.availability.title}
                onClick={onToggleOpportunities}
              >
                <i />
              </button>
            </div>
          </div>
        )}

        {subView === "profile" && (
          <>
            <header className="about-utility-header">
              <button
                type="button"
                aria-label="Back to About"
                onClick={() => onChangeSubView("overview")}
              >
                ‹
              </button>
              <h2>{ABOUT_COPY.profileDetail.title}</h2>
              <span />
            </header>
            <div className="about-detail">
              <img alt="" src={ABOUT_COPY.profileRow.icon} />
              <h3>{ABOUT_COPY.profileDetail.name}</h3>
              <p>{ABOUT_COPY.profileDetail.bio}</p>
              <div className="about-detail-list">
                <a href={`mailto:${ABOUT_COPY.profileDetail.email}`}>
                  <span>email</span>
                  <strong>{ABOUT_COPY.profileDetail.email}</strong>
                </a>
                <a
                  href={ABOUT_COPY.profileDetail.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>LinkedIn</span>
                  <strong>{ABOUT_COPY.profileDetail.linkedinHandle}</strong>
                </a>
                <div>
                  <span>location</span>
                  <strong>{ABOUT_COPY.profileDetail.location}</strong>
                </div>
              </div>
            </div>
          </>
        )}

        {subView === "education" && (
          <>
            <header className="about-utility-header">
              <button
                type="button"
                aria-label="Back to About"
                onClick={() => onChangeSubView("overview")}
              >
                ‹
              </button>
              <h2>{ABOUT_COPY.educationDetail.title}</h2>
              <span />
            </header>
            <div className="about-detail education-detail">
              <img
                className="about-education-icon large"
                alt=""
                src={ABOUT_COPY.educationRow.icon}
              />
              <h3>{ABOUT_COPY.educationDetail.school}</h3>
              <p>{ABOUT_COPY.educationDetail.degree}</p>
              <div className="about-detail-list">
                <div>
                  <span>graduation</span>
                  <strong>{ABOUT_COPY.educationDetail.graduation}</strong>
                </div>
                <div>
                  <span>GPA</span>
                  <strong>{ABOUT_COPY.educationDetail.gpa}</strong>
                </div>
                <div>
                  <span>location</span>
                  <strong>{ABOUT_COPY.educationDetail.location}</strong>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export function ProjectsView() {
  return (
    <div className="screen-panel work-panel">
      <div className="finder-column-headings">
        <span>Name</span>
        <span>Project details</span>
        <span>Kind</span>
      </div>
      <div className="finder-project-grid">
        {PROJECTS_LIST.map((project) => (
          <a
            key={project.id}
            className="project-file"
            href={project.href}
            target="_blank"
            rel="noreferrer"
          >
            <img alt={project.iconAlt} src={project.icon} />
            <div>
              <strong>{project.name}</strong>
              <small>{project.stack}</small>
              <p>{project.description}</p>
            </div>
            <span>{project.kind}</span>
          </a>
        ))}
      </div>
      <p className="finder-status">2 items · Selected engineering projects</p>
    </div>
  )
}

export function ExperienceView() {
  const [showToday, setShowToday] = useState(false)
  const [compact, setCompact] = useState(false)

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <div className="screen-panel experience-panel">
      <div className="calendar-native-header">
        <button
          type="button"
          aria-pressed={showToday}
          onClick={() => setShowToday((prev) => !prev)}
        >
          Today
        </button>
        <div>
          <strong>Work Experience</strong>
          <span>4 events</span>
        </div>
        <button
          className="calendar-list-mode"
          type="button"
          aria-pressed={compact}
          onClick={() => setCompact((prev) => !prev)}
        >
          {compact ? "List" : "Compact"}
        </button>
      </div>

      {showToday && (
        <div className="calendar-today-summary" role="status">
          <span className="calendar-today-dot" />
          <div>
            <strong>{todayFormatted}</strong>
            <small>No scheduled portfolio events today</small>
          </div>
          <button type="button" onClick={() => setShowToday(false)}>
            Done
          </button>
        </div>
      )}

      <div className={`calendar-event-list${compact ? " compact" : ""}`}>
        {EXPERIENCE_LIST.map((exp) => (
          <article key={exp.id} className="calendar-event">
            <div className="calendar-event-date">
              <span>{exp.month}</span>
              <strong>{exp.year}</strong>
            </div>
            <div className={`calendar-event-card ${exp.colorClass}`}>
              <div className="calendar-event-time">{exp.period}</div>
              <h3>{exp.role}</h3>
              <strong>{exp.company}</strong>
              <p>{exp.description}</p>
            </div>
          </article>
        ))}
      </div>

      <a
        className="screen-download calendar-resume-link"
        href={ASSETS.resumePdf}
        download=""
      >
        View full experience in resume <span aria-hidden="true">↗</span>
      </a>
    </div>
  )
}

interface SkillsViewProps {
  selectedGroup: SkillGroupId | null
  onSelectGroup: (group: SkillGroupId | null) => void
  onNavigateTab: (tab: TabId) => void
}

export function SkillsView({
  selectedGroup,
  onSelectGroup,
  onNavigateTab,
}: SkillsViewProps) {
  const activeGroup = selectedGroup
    ? SKILL_GROUPS.find((g) => g.id === selectedGroup) ?? null
    : null

  return (
    <div className="screen-panel skills-panel">
      {!activeGroup ? (
        <>
          <div className="settings-heading">
            <img alt="" src={ASSETS.skillsIcon} />
            <div>
              <strong>Engineering Toolkit</strong>
              <span>Languages, frameworks, and systems</span>
            </div>
          </div>
          <div className="settings-list">
            {SKILL_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                className="settings-row"
                onClick={() => onSelectGroup(group.id)}
              >
                <img className="settings-app-icon" alt="" src={group.icon} />
                <strong>{group.title}</strong>
                <span>{group.summary}</span>
                <b>›</b>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="skills-detail">
          <header className="settings-detail-header">
            <button
              type="button"
              aria-label="Back to Engineering Toolkit"
              onClick={() => onSelectGroup(null)}
            >
              ‹
            </button>
            <img className="settings-app-icon" alt="" src={activeGroup.icon} />
            <div>
              <strong>{activeGroup.title}</strong>
              <span>{activeGroup.summary}</span>
            </div>
          </header>
          <div className="settings-list settings-detail-list">
            {activeGroup.items.map((item) => (
              <button
                key={item.name}
                type="button"
                className="settings-detail-row"
                onClick={() => {
                  if (item.targetTab) onNavigateTab(item.targetTab)
                }}
              >
                <strong>{item.name}</strong>
                <span>{item.context}</span>
                <b>↗</b>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function ResumeView() {
  const [zoomPercent, setZoomPercent] = useState(100)

  const cycleZoom = () => {
    setZoomPercent((prev) => (prev === 100 ? 120 : prev === 120 ? 85 : 100))
  }

  return (
    <div className="screen-panel resume-panel">
      <div className="pages-document-bar">
        <span>1 page</span>
        <strong>Adrian Cardona — Resume</strong>
        <button
          type="button"
          className="pages-zoom-btn"
          title="Click to adjust preview zoom"
          onClick={cycleZoom}
        >
          {zoomPercent}%
        </button>
      </div>
      <div className="resume-document">
        <img
          alt="Adrian Cardona resume"
          src={ASSETS.resumePageImage}
          style={{
            width: `min(${Math.round(0.88 * zoomPercent)}%, ${Math.round(7.2 * zoomPercent)}px)`,
          }}
        />
      </div>
      <a className="screen-download" href={ASSETS.resumePdf} download="">
        Download full PDF <span aria-hidden="true">↗</span>
      </a>
    </div>
  )
}
