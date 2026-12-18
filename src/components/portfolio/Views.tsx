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
import { formatRelativeRepoDate, type GitHubActivityResult } from "@/lib/github"

interface AboutViewProps {
  subView: AboutSubView
  onChangeSubView: (next: AboutSubView) => void
  onNavigateTab: (tab: TabId, projectId?: string) => void
  openToOpportunities: boolean
  onToggleOpportunities: () => void
}

export function AboutView({
  subView,
  onChangeSubView,
  onNavigateTab,
  openToOpportunities,
  onToggleOpportunities,
}: AboutViewProps) {
  return (
    <div className="screen-panel hello-panel">
      <div className="about-utility">
        {subView === "overview" && (
          <div className="about-overview">
            <header className="about-hero">
              <p className="about-hero-eyebrow">
                San Luis Obispo, CA · B.S. Computer Science · May 2027
              </p>
              <h2 className="about-hero-name">Adrian Cardona</h2>
              <p className="about-hero-role">
                Software Engineer &amp; Undergraduate Researcher at Cal Poly SLO
              </p>
              <p className="about-intro-lead">{ABOUT_COPY.intro}</p>
              <div
                className="about-quick-links"
                role="group"
                aria-label="Quick profile links"
              >
                <a
                  href={ABOUT_COPY.profileDetail.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="about-inline-link"
                >
                  GitHub ↗
                </a>
                <a
                  href={ABOUT_COPY.profileDetail.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="about-inline-link"
                >
                  LinkedIn ↗
                </a>
                <button
                  type="button"
                  className="about-inline-link"
                  onClick={() => onNavigateTab("resume")}
                >
                  Resume
                </button>
                <a href={ASSETS.emailHref} className="about-inline-link">
                  Email
                </a>
                <button
                  type="button"
                  className="about-inline-link"
                  onClick={() => onNavigateTab("projects", "gitex")}
                >
                  Gitex
                </button>
                <button
                  type="button"
                  className="about-inline-link"
                  onClick={() => onNavigateTab("projects", "guppty")}
                >
                  Guppty
                </button>
              </div>
            </header>

            <h3 className="about-section-label">Profile</h3>
            <div className="about-native-list">
              <button type="button" onClick={() => onChangeSubView("profile")}>
                <img alt="" src={ABOUT_COPY.profileRow.icon} decoding="async" />
                <span>
                  <strong>{ABOUT_COPY.profileRow.name}</strong>
                  <small>{ABOUT_COPY.profileRow.subtitle}</small>
                </span>
                <b aria-hidden="true">›</b>
              </button>
            </div>

            <h3 className="about-section-label">Education</h3>
            <div className="about-native-list">
              <button
                type="button"
                onClick={() => onChangeSubView("education")}
              >
                <img
                  className="about-education-icon"
                  alt=""
                  src={ABOUT_COPY.educationRow.icon}
                  decoding="async"
                />
                <span>
                  <strong>{ABOUT_COPY.educationRow.name}</strong>
                  <small>{ABOUT_COPY.educationRow.subtitle}</small>
                </span>
                <b aria-hidden="true">›</b>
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
              <img
                alt="Adrian Cardona profile icon"
                src={ABOUT_COPY.profileRow.icon}
                decoding="async"
              />
              <h3>{ABOUT_COPY.profileDetail.name}</h3>
              <p>{ABOUT_COPY.profileDetail.bio}</p>
              <div className="about-detail-list">
                <a href={`mailto:${ABOUT_COPY.profileDetail.email}`}>
                  <span>email</span>
                  <strong>{ABOUT_COPY.profileDetail.email}</strong>
                </a>
                <a
                  href={ABOUT_COPY.profileDetail.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>GitHub</span>
                  <strong>{ABOUT_COPY.profileDetail.githubHandle}</strong>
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
                alt="Education document icon"
                src={ABOUT_COPY.educationRow.icon}
                decoding="async"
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

interface ProjectsViewProps {
  selectedProjectId: string | null
  onSelectProject: (projectId: string | null) => void
  githubData: GitHubActivityResult | null
  onCopyShareUrl: (projectId: string) => void
}

export function ProjectsView({
  selectedProjectId,
  onSelectProject,
  githubData,
  onCopyShareUrl,
}: ProjectsViewProps) {
  const selectedProject =
    PROJECTS_LIST.find((p) => p.id === selectedProjectId) ?? null
  const latestRepo = githubData?.latestRepos?.[0] ?? null

  return (
    <div className="screen-panel work-panel">
      <div className="finder-column-headings">
        <span>Name</span>
        <span>Project details</span>
        <span>Kind</span>
      </div>
      <div className="finder-project-grid">
        {PROJECTS_LIST.map((project) => {
          const isSelected = selectedProject?.id === project.id
          const repoMeta = project.githubRepoName
            ? githubData?.reposByName[project.githubRepoName.toLowerCase()]
            : undefined
          const pushedDate = repoMeta
            ? formatRelativeRepoDate(repoMeta.pushedAt)
            : ""

          return (
            <div
              key={project.id}
              className={`project-row-wrap${isSelected ? " selected" : ""}`}
            >
              <div className="project-file">
                <img
                  className="project-app-icon"
                  alt={project.iconAlt}
                  src={project.icon}
                  decoding="async"
                />
                <div>
                  <div className="project-title-line">
                    <strong>{project.name}</strong>
                    {repoMeta && pushedDate && (
                      <span className="project-repo-meta">
                        {repoMeta.language ?? "Public"} · Updated {pushedDate}
                      </span>
                    )}
                  </div>
                  <small>{project.stack}</small>
                  <p>{project.tagline}</p>
                  <div className="project-inline-actions">
                    <button
                      type="button"
                      className="project-action-btn"
                      aria-expanded={isSelected}
                      onClick={() =>
                        onSelectProject(isSelected ? null : project.id)
                      }
                    >
                      {isSelected
                        ? "Hide details"
                        : "Inspect architecture"}
                    </button>
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="project-action-btn"
                    >
                      {project.liveUrl ? "Live App ↗" : "Docs ↗"}
                    </a>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="project-action-btn"
                    >
                      GitHub ↗
                    </a>
                  </div>
                </div>
                <div className="project-kind-col">
                  <span>{project.kind}</span>
                  {!isSelected && (
                    <button
                      type="button"
                      className="project-row-thumb"
                      aria-label={`Preview ${project.name} interface`}
                      onClick={() => onSelectProject(project.id)}
                    >
                      <img
                        src={project.previewImage}
                        alt=""
                        width={1200}
                        height={750}
                        decoding="async"
                      />
                    </button>
                  )}
                </div>
              </div>

              {isSelected && (
                <div
                  className="project-inspector"
                  role="region"
                  aria-label={`${project.name} technical overview`}
                >
                  <figure className="project-preview-frame">
                    <div className="project-preview-chrome">
                      <span className="project-preview-dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="project-preview-url">
                        {project.previewUrlLabel}
                      </span>
                    </div>
                    <img
                      className="project-preview-img"
                      src={project.previewImage}
                      alt={project.previewAlt}
                      width={1200}
                      height={750}
                      decoding="async"
                    />
                  </figure>
                  <p className="inspector-lead">{project.description}</p>
                  {project.benchmarks && project.benchmarks.length > 0 && (
                    <div className="inspector-benchmarks">
                      <h2 className="inspector-heading">
                        Measured benchmarks
                      </h2>
                      <dl className="inspector-benchmark-grid">
                        {project.benchmarks.map((item) => (
                          <div key={item.label}>
                            <dt>{item.label}</dt>
                            <dd>{item.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                  <div className="inspector-stages">
                    {project.architecture.map((arch) => (
                      <div key={arch.stage} className="inspector-stage-row">
                        <strong>{arch.stage}</strong>
                        <p>{arch.detail}</p>
                      </div>
                    ))}
                  </div>

                  <div className="inspector-meta-block">
                    <div>
                      <h2 className="inspector-heading">Engineering notes</h2>
                      <ul className="inspector-decisions">
                        {project.engineeringDecisions.map((decision) => (
                          <li key={decision}>{decision}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h2 className="inspector-heading">Testing & CI</h2>
                      <p>{project.testingAndReliability}</p>
                      {repoMeta && (
                        <p className="inspector-repo-stat">
                          Repository: <strong>{repoMeta.name}</strong>
                          {repoMeta.stars > 0
                            ? ` · ${repoMeta.stars} stars`
                            : ""}
                          {pushedDate ? ` · Last push ${pushedDate}` : ""}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="inspector-footer">
                    <button
                      type="button"
                      className="project-action-btn"
                      onClick={() => onCopyShareUrl(project.id)}
                    >
                      Copy Project Link
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <p className="finder-status">
        <span>2 items · Click a project to inspect verified architecture</span>
        {latestRepo && (
          <span className="finder-github-status">
            Latest public GitHub push:{" "}
            <a href={latestRepo.htmlUrl} target="_blank" rel="noreferrer">
              {latestRepo.name}
            </a>{" "}
            ({formatRelativeRepoDate(latestRepo.pushedAt)})
          </span>
        )}
      </p>
    </div>
  )
}

interface ExperienceViewProps {
  selectedExperienceId: string | null
  onSelectExperience: (id: string | null) => void
  githubData: GitHubActivityResult | null
}

export function ExperienceView({
  selectedExperienceId,
  onSelectExperience,
  githubData,
}: ExperienceViewProps) {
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
          <span>4 engineering & research roles</span>
        </div>
        <button
          className="calendar-list-mode"
          type="button"
          aria-pressed={compact}
          onClick={() => setCompact((prev) => !prev)}
        >
          {compact ? "Detailed" : "Compact"}
        </button>
      </div>

      {showToday && (
        <div className="calendar-today-summary" role="status">
          <span className="calendar-today-dot" />
          <div>
            <strong>{todayFormatted}</strong>
            <small>Cal Poly SLO B.S. CS · Graduating May 2027</small>
          </div>
          <button type="button" onClick={() => setShowToday(false)}>
            Done
          </button>
        </div>
      )}

      <div className={`calendar-event-list${compact ? " compact" : ""}`}>
        {EXPERIENCE_LIST.map((exp) => {
          const isExpanded =
            !compact &&
            (selectedExperienceId
              ? selectedExperienceId === exp.id
              : exp.id === "bailey" || exp.id === "csse")

          const repoMeta = exp.githubRepoName
            ? githubData?.reposByName[exp.githubRepoName.toLowerCase()]
            : undefined

          return (
            <article key={exp.id} className="calendar-event">
              <div className="calendar-event-date">
                <span>{exp.month}</span>
                <strong>{exp.year}</strong>
              </div>
              <div
                className={`calendar-event-card ${exp.colorClass}${
                  isExpanded ? " expanded" : ""
                }`}
              >
                <div className="calendar-event-top">
                  <div className="calendar-event-time">
                    {exp.period} · {exp.location}
                  </div>
                  {!compact && (
                    <button
                      type="button"
                      className="calendar-expand-btn"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        onSelectExperience(isExpanded ? null : exp.id)
                      }
                    >
                      {isExpanded ? "Less" : "Details"}
                    </button>
                  )}
                </div>

                <h2>{exp.role}</h2>
                <strong>{exp.company}</strong>
                <p>{exp.description}</p>

                {isExpanded && (
                  <div className="calendar-event-details">
                    <ul>
                      {exp.highlights.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                    {exp.scopeNote && (
                      <p className="calendar-scope-note">{exp.scopeNote}</p>
                    )}
                    <div className="calendar-tags-row">
                      {exp.techTags.map((tag) => (
                        <span key={tag} className="calendar-tech-tag">
                          {tag}
                        </span>
                      ))}
                      {exp.repoUrl && (
                        <a
                          href={exp.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="calendar-repo-link"
                        >
                          Research Repo{" "}
                          {repoMeta
                            ? `(${formatRelativeRepoDate(repoMeta.pushedAt)}) `
                            : ""}
                          ↗
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </article>
          )
        })}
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
    ? (SKILL_GROUPS.find((g) => g.id === selectedGroup) ?? null)
    : null

  return (
    <div className="screen-panel skills-panel">
      {!activeGroup ? (
        <>
          <div className="settings-heading">
            <img alt="" src={ASSETS.skillsIcon} decoding="async" />
            <div>
              <strong>Engineering Toolkit</strong>
              <span>Languages, frameworks, infrastructure, and AI systems</span>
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
                <img
                  className="settings-app-icon"
                  alt=""
                  src={group.icon}
                  decoding="async"
                />
                <strong>{group.title}</strong>
                <span>{group.summary}</span>
                <b aria-hidden="true">›</b>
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
            <img
              className="settings-app-icon"
              alt=""
              src={activeGroup.icon}
              decoding="async"
            />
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
                onClick={() => onNavigateTab(item.targetTab)}
              >
                <strong>{item.name}</strong>
                <span>{item.context}</span>
                <b aria-hidden="true">↗</b>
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
          alt="Adrian Cardona resume — Bachelor of Science in Computer Science, Cal Poly San Luis Obispo, May 2027"
          src={ASSETS.resumePageImage}
          decoding="async"
          style={{
            width: `min(${Math.round(0.88 * zoomPercent)}%, ${Math.round(7.2 * zoomPercent)}px)`,
          }}
        />
      </div>
      <div className="resume-actions-bar">
        <a
          className="screen-download secondary"
          href={ASSETS.resumePdf}
          target="_blank"
          rel="noreferrer"
        >
          Open PDF <span aria-hidden="true">↗</span>
        </a>
        <a className="screen-download" href={ASSETS.resumePdf} download="">
          Download full PDF <span aria-hidden="true">↓</span>
        </a>
      </div>
    </div>
  )
}
