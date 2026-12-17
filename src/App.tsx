import { useCallback, useState } from "react"
import MacBookCanvas, { type EntryStage } from "@/components/MacBookCanvas"
import PortfolioDesktop from "@/components/PortfolioDesktop"

export default function App() {
  const [stage, setStage] = useState<EntryStage>(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "inside"
      : "entering",
  )

  const handleEnterComplete = useCallback(() => {
    setStage("inside")
  }, [])

  const handleRequestEnter = useCallback(() => {
    setStage("entering")
  }, [])

  const handleReplayIntro = useCallback(() => {
    setStage("entering")
  }, [])

  const handleView3DMacBook = useCallback(() => {
    setStage("outside")
  }, [])

  return (
    <main className="portfolio-os-root">
      <div className="studio-backdrop" aria-hidden="true" />

      <MacBookCanvas
        stage={stage}
        onEnterComplete={handleEnterComplete}
        onRequestEnter={handleRequestEnter}
      />

      <PortfolioDesktop
        interactive={stage === "inside"}
        onReplayIntro={handleReplayIntro}
        onView3DMacBook={handleView3DMacBook}
      />
    </main>
  )
}
