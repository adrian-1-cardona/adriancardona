import { useCallback, useEffect, useState } from "react"
import MacDock from "@/components/portfolio/MacDock"
import MenuBar from "@/components/portfolio/MenuBar"
import PortfolioWindow from "@/components/portfolio/PortfolioWindow"
import SpotlightModal from "@/components/portfolio/SpotlightModal"
import {
  ASSETS,
  PORTFOLIO_TABS,
  type AboutSubView,
  type SkillGroupId,
  type TabId,
} from "@/data/portfolioOsData"

interface PortfolioDesktopProps {
  interactive: boolean
  onReplayIntro: () => void
  onView3DMacBook: () => void
}

const DEFAULT_WINDOW_POS = { left: 14, top: 10 }

export default function PortfolioDesktop({
  interactive,
  onReplayIntro,
  onView3DMacBook,
}: PortfolioDesktopProps) {
  const [activeTab, setActiveTab] = useState<TabId>("about")
  const [aboutSubView, setAboutSubView] = useState<AboutSubView>("overview")
  const [selectedSkillGroup, setSelectedSkillGroup] =
    useState<SkillGroupId | null>(null)
  const [openToOpportunities, setOpenToOpportunities] = useState(true)
  const [windowOpen, setWindowOpen] = useState(true)
  const [windowMinimized, setWindowMinimized] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const [position, setPosition] = useState(DEFAULT_WINDOW_POS)
  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const [brightness, setBrightness] = useState(100)
  const [toast, setToast] = useState<string | null>(null)

  const notify = useCallback((message: string) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(null), 2200)
    return () => window.clearTimeout(id)
  }, [toast])

  const selectTab = useCallback((tab: TabId) => {
    setActiveTab(tab)
    if (tab !== "about") setAboutSubView("overview")
    if (tab !== "skills") setSelectedSkillGroup(null)
    setWindowOpen(true)
    setWindowMinimized(false)
  }, [])

  useEffect(() => {
    if (!interactive) return
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setSpotlightOpen((prev) => !prev)
        return
      }
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return
      }
      if (!spotlightOpen && e.key >= "1" && e.key <= "5") {
        const tab = PORTFOLIO_TABS[Number(e.key) - 1]
        if (tab) selectTab(tab.id)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [interactive, selectTab, spotlightOpen])

  return (
    <div
      className={`mac-desktop-shell${interactive ? " is-interactive" : ""}`}
      style={{ filter: `brightness(${brightness}%)` }}
      aria-hidden={!interactive}
    >
      <div className="mac-screen" data-node-id="121:13244">
        <img className="mac-wallpaper" alt="" src={ASSETS.wallpaper} />

        <MenuBar
          activeTab={activeTab}
          windowOpen={windowOpen}
          windowMinimized={windowMinimized}
          maximized={maximized}
          openToOpportunities={openToOpportunities}
          brightness={brightness}
          onChangeBrightness={setBrightness}
          onSelectTab={selectTab}
          onOpenWindow={() => {
            setWindowOpen(true)
            setWindowMinimized(false)
          }}
          onCloseWindow={() => {
            setWindowOpen(false)
            setWindowMinimized(false)
          }}
          onMinimizeWindow={() => setWindowMinimized(true)}
          onToggleMaximize={() => setMaximized((prev) => !prev)}
          onCenterWindow={() => {
            setMaximized(false)
            setPosition(DEFAULT_WINDOW_POS)
            setWindowOpen(true)
            setWindowMinimized(false)
          }}
          onToggleOpportunities={() =>
            setOpenToOpportunities((prev) => !prev)
          }
          onOpenSpotlight={() => setSpotlightOpen(true)}
          onReplayIntro={onReplayIntro}
          onView3DMacBook={onView3DMacBook}
          onNotify={notify}
        />

        <PortfolioWindow
          activeTab={activeTab}
          aboutSubView={aboutSubView}
          selectedSkillGroup={selectedSkillGroup}
          openToOpportunities={openToOpportunities}
          windowOpen={windowOpen}
          windowMinimized={windowMinimized}
          maximized={maximized}
          position={position}
          onChangePosition={setPosition}
          onSelectTab={selectTab}
          onChangeAboutSubView={setAboutSubView}
          onSelectSkillGroup={setSelectedSkillGroup}
          onToggleOpportunities={() =>
            setOpenToOpportunities((prev) => !prev)
          }
          onClose={() => {
            setWindowOpen(false)
            setWindowMinimized(false)
          }}
          onMinimize={() => setWindowMinimized(true)}
          onToggleMaximize={() => setMaximized((prev) => !prev)}
        />

        <MacDock
          activeTab={activeTab}
          windowOpen={windowOpen}
          windowMinimized={windowMinimized}
          onSelectApp={selectTab}
          onCloseAllWindows={() => {
            setWindowOpen(false)
            setWindowMinimized(false)
          }}
        />

        <SpotlightModal
          open={spotlightOpen}
          onClose={() => setSpotlightOpen(false)}
          onSelectTab={selectTab}
          onView3DMacBook={onView3DMacBook}
          onReplayIntro={onReplayIntro}
        />

        {toast && (
          <div className="os-toast" role="status">
            {toast}
          </div>
        )}
      </div>
    </div>
  )
}
