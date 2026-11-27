import { useEffect, useRef } from "react"
import { EXPERIENCES, PROFILE, PROJECTS, SKILLS_DATA } from "@/data/portfolioData"
import ResearchShowcase from "@/components/ResearchShowcase"
import GitexShowcase from "@/components/GitexShowcase"
import GupptyShowcase from "@/components/GupptyShowcase"
import FaqSection from "@/components/FaqSection"
import Footer from "@/components/Footer"

interface ResumeScreenProps {
  onNavigateSection: (sectionProgress: number) => void
}

export default function ResumeScreen({ onNavigateSection }: ResumeScreenProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    const sync = () => {
      raf = requestAnimationFrame(sync)
      const viewport = viewportRef.current
      const content = contentRef.current
      if (!viewport || !content) return

      const raw = getComputedStyle(document.documentElement).getPropertyValue(
        "--resume-scroll",
      )
      const progress = Math.max(0, Math.min(1, parseFloat(raw) || 0))
      const maxOffset = Math.max(0, content.scrollHeight - viewport.clientHeight)
      content.style.transform = `translate3d(0, ${-progress * maxOffset}px, 0)`
    }
    raf = requestAnimationFrame(sync)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="resume-overlay" aria-hidden="false">
      <div className="safari-window">
        {/* Light macOS + Safari Chrome — zero weird arrows */}
        <div className="safari-chrome">
          <div className="safari-traffic-lights" aria-hidden="true">
            <span className="tl-red" />
            <span className="tl-yellow" />
            <span className="tl-green" />
          </div>
          <div className="safari-url-bar">
            <span className="safari-site-dot" />
            <span className="safari-url-text">Resume — adriancardona.tech</span>
          </div>
          <div className="safari-chrome-actions">
            <a
              href={PROFILE.links.resume}
              target="_blank"
              rel="noreferrer"
              className="safari-pdf-pill"
            >
              PDF
            </a>
          </div>
        </div>

        {/* Sticky Sub-Navigation inside Safari */}
        <div className="safari-subnav">
          <button
            type="button"
            className="safari-brand"
            onClick={() => onNavigateSection(0)}
          >
            Adrian Cardona
          </button>
          <nav className="safari-links" aria-label="Resume sections">
            <button type="button" onClick={() => onNavigateSection(0.14)}>
              Education
            </button>
            <button type="button" onClick={() => onNavigateSection(0.28)}>
              Experience
            </button>
            <button type="button" onClick={() => onNavigateSection(0.58)}>
              Projects
            </button>
            <button type="button" onClick={() => onNavigateSection(0.84)}>
              Skills
            </button>
          </nav>
        </div>

        {/* Scroll-driven Inner Portfolio Website (Sky-Blue & Crisp White Theme) */}
        <div className="safari-viewport" ref={viewportRef}>
          <div className="safari-content safari-content-full" ref={contentRef}>
            {/* Sky-Blue Hero + Floating Window Card */}
            <section className="rs-hero">
              <p className="rs-eyebrow">RESUME</p>
              <h1 className="rs-title">{PROFILE.name}</h1>
              <p className="rs-subtitle">{PROFILE.headline}</p>
              <p className="rs-lead">{PROFILE.bio}</p>
              <div className="rs-contact-row">
                <a href={`tel:${PROFILE.phone}`}>{PROFILE.phone}</a>
                <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                <a
                  href={PROFILE.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                </a>
                <a href={PROFILE.links.github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
                <a
                  href={PROFILE.links.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="rs-cta-primary"
                >
                  Download Resume
                </a>
              </div>

              {/* Floating macOS Resume Window Preview (Image 1 Hero Style) */}
              <div className="rs-hero-window">
                <div className="rs-hero-window-bar">
                  <span className="tl-red" />
                  <span className="tl-yellow" />
                  <span className="tl-green" />
                  <span className="rs-hero-window-title">
                    {PROFILE.education.school} · {PROFILE.education.degree}
                  </span>
                </div>
                <div className="rs-hero-window-body">
                  <div className="rs-hero-window-grid">
                    <div className="rs-hw-blue">
                      <p className="rs-eyebrow-sm text-white/80">EDUCATION</p>
                      <h3>{PROFILE.education.school}</h3>
                      <p>
                        {PROFILE.education.degree} · GPA: {PROFILE.education.gpa}
                      </p>
                      <p className="text-xs opacity-80 mt-1">
                        {PROFILE.education.graduation} ·{" "}
                        {PROFILE.education.location}
                      </p>
                      <div className="rs-tags mt-4">
                        {PROFILE.education.coursework.map((c) => (
                          <span
                            key={c}
                            className="px-2.5 py-1 rounded-full text-[11px] bg-white/20 text-white border border-white/25"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="rs-hw-light">
                      <p className="rs-eyebrow-sm">CURRENT APPOINTMENTS</p>
                      <div className="space-y-3 mt-2 text-left">
                        {EXPERIENCES.slice(0, 2).map((e) => (
                          <div
                            key={e.id}
                            className="p-3 rounded-xl bg-white border border-slate-200/80"
                          >
                            <div className="font-semibold text-sm text-slate-900">
                              {e.role}
                            </div>
                            <div className="text-xs text-slate-500">
                              {e.company} · {e.period}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Full Experience List */}
            <section className="rs-section rs-inner-container">
              <div className="rs-section-header text-center">
                <p className="rs-eyebrow">EXPERIENCE</p>
                <h2>Engineering &amp; Research</h2>
              </div>
              <div className="rs-stack">
                {EXPERIENCES.map((exp, idx) => (
                  <article className="rs-card" key={exp.id}>
                    <div className="rs-card-top">
                      <div>
                        <span className="rs-index">0{idx + 1}</span>
                        <h3>{exp.role}</h3>
                        <p className="rs-role">{exp.company}</p>
                      </div>
                      <div className="rs-meta">
                        <span>{exp.period}</span>
                        <span>{exp.location}</span>
                      </div>
                    </div>
                    <ul className="rs-bullets">
                      {exp.achievements.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="rs-tags">
                      {exp.skills.map((skill) => (
                        <span className="rs-tag" key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Interactive Showcases (Cluely-Style Rich Product Sections) */}
            <div className="rs-showcases">
              <ResearchShowcase />
              <GitexShowcase />
              <GupptyShowcase />
            </div>

            {/* Projects Summary Cards */}
            <section className="rs-section rs-inner-container">
              <div className="rs-section-header text-center">
                <p className="rs-eyebrow">PROJECTS</p>
                <h2>Selected Systems</h2>
              </div>
              <div className="rs-grid-2">
                {PROJECTS.map((proj) => (
                  <article className="rs-card rs-project-card" key={proj.id}>
                    <div className="rs-card-top">
                      <div>
                        <p className="rs-eyebrow-sm">{proj.category}</p>
                        <h3>{proj.name}</h3>
                      </div>
                    </div>
                    <p className="rs-project-desc">{proj.description}</p>
                    <div className="rs-tags">
                      {proj.stack.map((tech) => (
                        <span className="rs-tag" key={tech}>
                          {tech}
                        </span>
                      ))}
                    </div>
                    <div className="rs-project-links">
                      {proj.links.map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="rs-link-pill"
                        >
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Skills & Metrics */}
            <section className="rs-section rs-inner-container">
              <div className="rs-section-header text-center">
                <p className="rs-eyebrow">SKILLS</p>
                <h2>Technical Stack</h2>
              </div>
              <div className="rs-grid-2">
                <div className="rs-card">
                  <h3 className="rs-skill-heading">Languages</h3>
                  <div className="rs-tags">
                    {SKILLS_DATA.languages.map((s) => (
                      <span className="rs-tag" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rs-card">
                  <h3 className="rs-skill-heading">Frameworks</h3>
                  <div className="rs-tags">
                    {SKILLS_DATA.frameworks.map((s) => (
                      <span className="rs-tag" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rs-card">
                  <h3 className="rs-skill-heading">Tools</h3>
                  <div className="rs-tags">
                    {SKILLS_DATA.tools.map((s) => (
                      <span className="rs-tag" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rs-card">
                  <h3 className="rs-skill-heading">AI &amp; Developer Tools</h3>
                  <div className="rs-tags">
                    {SKILLS_DATA.aiAndDevTools.map((s) => (
                      <span className="rs-tag" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <FaqSection />
            <Footer onScrollTop={() => onNavigateSection(0)} />
          </div>
        </div>
      </div>
    </div>
  )
}
