import MacBookCanvas from "@/components/MacBookCanvas"
import ResumeScreen from "@/components/ResumeScreen"

export default function App() {
  const navigateResumeSection = (sectionProgress: number) => {
    const zoomInPanel = document.getElementById("zoom-in")
    const resumePanel = document.getElementById("resume")
    if (!zoomInPanel || !resumePanel) return
    const start =
      zoomInPanel.offsetTop +
      zoomInPanel.offsetHeight * 0.5 -
      window.innerHeight * 0.5
    const end =
      resumePanel.offsetTop +
      resumePanel.offsetHeight * 0.5 -
      window.innerHeight * 0.5
    const y = start + (end - start) * Math.max(0, Math.min(1, sectionProgress))
    window.scrollTo({ top: y, behavior: "smooth" })
  }

  return (
    <div className="portfolio">
      <div className="film-background" aria-hidden="true">
        <div className="light-world" />
        <div className="dark-world" />
      </div>

      <MacBookCanvas />
      <ResumeScreen onNavigateSection={navigateResumeSection} />

      <main id="story">
        <section className="story-panel opening" id="top" data-shot="closed" />
        <section className="story-panel open-panel" id="open" data-shot="open" />
        <section
          className="story-panel zoom-panel"
          id="zoom-in"
          data-shot="zoom-in"
        />
        <section
          className="story-panel resume-scroll-panel"
          id="resume"
          data-shot="resume-scroll"
        />
        <section
          className="story-panel zoom-panel"
          id="zoom-out"
          data-shot="zoom-out"
        />
        <section
          className="story-panel contact-panel"
          id="contact"
          data-shot="contact"
        />
      </main>
    </div>
  )
}
