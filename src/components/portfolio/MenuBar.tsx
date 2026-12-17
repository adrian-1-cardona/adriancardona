import { useEffect, useRef, useState } from "react"
import {
  ABOUT_COPY,
  ASSETS,
  PORTFOLIO_TABS,
  type TabId,
} from "@/data/portfolioOsData"

type ActiveMenu =
  | "apple"
  | "file"
  | "edit"
  | "view"
  | "go"
  | "window"
  | "help"
  | "wifi"
  | "control"
  | null

interface MenuBarProps {
  activeTab: TabId
  windowOpen: boolean
  windowMinimized: boolean
  maximized: boolean
  openToOpportunities: boolean
  brightness: number
  onChangeBrightness: (value: number) => void
  onSelectTab: (tab: TabId) => void
  onOpenWindow: () => void
  onCloseWindow: () => void
  onMinimizeWindow: () => void
  onToggleMaximize: () => void
  onCenterWindow: () => void
  onToggleOpportunities: () => void
  onOpenSpotlight: () => void
  onReplayIntro: () => void
  onView3DMacBook: () => void
  onNotify: (message: string) => void
}

export default function MenuBar({
  activeTab,
  windowOpen,
  windowMinimized,
  maximized,
  openToOpportunities,
  brightness,
  onChangeBrightness,
  onSelectTab,
  onOpenWindow,
  onCloseWindow,
  onMinimizeWindow,
  onToggleMaximize,
  onCenterWindow,
  onToggleOpportunities,
  onOpenSpotlight,
  onReplayIntro,
  onView3DMacBook,
  onNotify,
}: MenuBarProps) {
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null)
  const [showAboutMac, setShowAboutMac] = useState(false)
  const formatDate = () =>
    new Date().toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).replace(",", "")

  const formatTime = () =>
    new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })

  const [dateText, setDateText] = useState(formatDate)
  const [timeText, setTimeText] = useState(formatTime)
  const barRef = useRef<HTMLDivElement>(null)

  const currentTabMeta =
    PORTFOLIO_TABS.find((t) => t.id === activeTab) ?? PORTFOLIO_TABS[0]

  useEffect(() => {
    const id = window.setInterval(() => {
      setDateText(formatDate())
      setTimeText(formatTime())
    }, 15000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!activeMenu && !showAboutMac) return
    const handleOutside = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setActiveMenu(null)
        setShowAboutMac(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null)
        setShowAboutMac(false)
      }
    }
    window.addEventListener("pointerdown", handleOutside)
    window.addEventListener("keydown", handleEsc)
    return () => {
      window.removeEventListener("pointerdown", handleOutside)
      window.removeEventListener("keydown", handleEsc)
    }
  }, [activeMenu, showAboutMac])

  const toggleMenu = (menu: ActiveMenu) => {
    setShowAboutMac(false)
    setActiveMenu((prev) => (prev === menu ? null : menu))
  }

  const copyText = async (value: string, label: string) => {
    setActiveMenu(null)
    try {
      await navigator.clipboard.writeText(value)
      onNotify(`Copied ${label} to clipboard`)
    } catch {
      onNotify(value)
    }
  }

  const menuTitles: Record<Exclude<ActiveMenu, null | "wifi" | "control">, string> = {
    apple: "Apple",
    file: "File",
    edit: "Edit",
    view: "View",
    go: "Go",
    window: "Window",
    help: "Help",
  }

  return (
    <div ref={barRef} className="desktop-bar">
      <div className="menu-leading">
        <button
          type="button"
          className={`apple-menu${activeMenu === "apple" ? " selected" : ""}`}
          aria-label="Apple menu"
          onClick={() => toggleMenu("apple")}
        >
          <img alt="Apple menu" src={ASSETS.appleLogo} />
        </button>

        <strong>{currentTabMeta.appName}</strong>

        {(["file", "edit", "view", "go", "window", "help"] as const).map(
          (key) => (
            <button
              key={key}
              type="button"
              className={activeMenu === key ? "selected" : ""}
              onClick={() => toggleMenu(key)}
            >
              {menuTitles[key]}
            </button>
          ),
        )}
      </div>

      <div className="menu-trailing">
        <button
          type="button"
          className={`menu-tray-btn${activeMenu === "wifi" ? " selected" : ""}`}
          aria-label="Wi-Fi status"
          onClick={() => toggleMenu("wifi")}
        >
          <img alt="Wi-Fi" src={ASSETS.wifiIcon} />
        </button>

        <button
          type="button"
          className="menu-tray-btn spotlight"
          aria-label="Spotlight Search (Command+K)"
          title="Spotlight Search (⌘K)"
          onClick={() => {
            setActiveMenu(null)
            onOpenSpotlight()
          }}
        >
          ⌕
        </button>

        <button
          type="button"
          className={`menu-tray-btn${activeMenu === "control" ? " selected" : ""}`}
          aria-label="Control Center"
          onClick={() => toggleMenu("control")}
        >
          <img alt="Control Center" src={ASSETS.controlCenterIcon} />
        </button>

        <time
          className="menu-datetime"
          title={new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric",
          })}
        >
          <span className="menu-date">{dateText}</span>
          <span>{timeText}</span>
        </time>
      </div>

      {activeMenu && activeMenu !== "wifi" && activeMenu !== "control" && (
        <div
          className={`menu-dropdown menu-pos-${activeMenu}`}
          role="menu"
        >
          <strong>{menuTitles[activeMenu]}</strong>

          {activeMenu === "apple" && (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  setShowAboutMac(true)
                }}
              >
                About This Mac
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onView3DMacBook()
                }}
              >
                View 3D MacBook
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onReplayIntro()
                }}
              >
                Replay Entrance
              </button>
              <span className="dock-menu-separator" />
              <button type="button" onClick={() => setActiveMenu(null)}>
                Done
              </button>
            </>
          )}

          {activeMenu === "file" && (
            <>
              <a
                href={ASSETS.resumePdf}
                download=""
                onClick={() => setActiveMenu(null)}
              >
                Download Resume
              </a>
              {(!windowOpen || windowMinimized) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveMenu(null)
                    onOpenWindow()
                  }}
                >
                  Open Window
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onCloseWindow()
                }}
              >
                Close Window
              </button>
            </>
          )}

          {activeMenu === "edit" && (
            <>
              <button
                type="button"
                onClick={() =>
                  copyText(ABOUT_COPY.profileDetail.email, "email address")
                }
              >
                Copy Email Address
              </button>
              <button
                type="button"
                onClick={() =>
                  copyText(ABOUT_COPY.profileDetail.linkedinUrl, "LinkedIn URL")
                }
              >
                Copy LinkedIn URL
              </button>
              <span className="dock-menu-separator" />
              <button type="button" onClick={() => setActiveMenu(null)}>
                Done
              </button>
            </>
          )}

          {activeMenu === "view" && (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onToggleMaximize()
                }}
              >
                {maximized ? "Exit Full Screen" : "Enter Full Screen"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onView3DMacBook()
                }}
              >
                Zoom Out to MacBook
              </button>
              <span className="dock-menu-separator" />
              <button type="button" onClick={() => setActiveMenu(null)}>
                Done
              </button>
            </>
          )}

          {activeMenu === "go" && (
            <>
              {PORTFOLIO_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveMenu(null)
                    onSelectTab(tab.id)
                  }}
                >
                  {tab.sidebarLabel}
                </button>
              ))}
              <span className="dock-menu-separator" />
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onOpenSpotlight()
                }}
              >
                Spotlight Search (⌘K)
              </button>
            </>
          )}

          {activeMenu === "window" && (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onMinimizeWindow()
                }}
              >
                Minimize
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onToggleMaximize()
                }}
              >
                Zoom
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onCenterWindow()
                }}
              >
                Center Window
              </button>
              {(!windowOpen || windowMinimized) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveMenu(null)
                    onOpenWindow()
                  }}
                >
                  Bring Window Back
                </button>
              )}
            </>
          )}

          {activeMenu === "help" && (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveMenu(null)
                  onOpenSpotlight()
                }}
              >
                Search Portfolio (⌘K)
              </button>
              <a
                href={ASSETS.emailHref}
                onClick={() => setActiveMenu(null)}
              >
                Email Adrian
              </a>
              <span className="dock-menu-separator" />
              <button type="button" onClick={() => setActiveMenu(null)}>
                Done
              </button>
            </>
          )}
        </div>
      )}

      {activeMenu === "wifi" && (
        <div className="menu-dropdown menu-trailing-popover" role="dialog">
          <strong>Wi-Fi</strong>
          <div className="popover-status-row">
            <span>portfolioOS-5G</span>
            <span className="popover-pill">Connected</span>
          </div>
          <small className="popover-hint">
            San Luis Obispo, California · Cal Poly
          </small>
        </div>
      )}

      {activeMenu === "control" && (
        <div
          className="menu-dropdown menu-trailing-popover control-center-popover"
          role="dialog"
        >
          <strong>Control Center</strong>
          <button
            type="button"
            className="control-toggle-row"
            onClick={onToggleOpportunities}
          >
            <span>Open to opportunities</span>
            <span
              className={`control-badge${openToOpportunities ? " on" : ""}`}
            >
              {openToOpportunities ? "Active" : "Off"}
            </span>
          </button>

          <label className="control-slider-row">
            <span>Display Brightness</span>
            <input
              type="range"
              min={70}
              max={115}
              value={brightness}
              onChange={(e) => onChangeBrightness(Number(e.target.value))}
            />
          </label>

          <span className="dock-menu-separator" />

          <button
            type="button"
            onClick={() => {
              setActiveMenu(null)
              onView3DMacBook()
            }}
          >
            View 3D MacBook
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveMenu(null)
              onReplayIntro()
            }}
          >
            Replay Entrance Animation
          </button>
        </div>
      )}

      {showAboutMac && (
        <div className="about-mac-modal" role="dialog" aria-label="About This Mac">
          <div className="about-mac-dot-bar">
            <button
              type="button"
              className="close"
              aria-label="Close About This Mac"
              onClick={() => setShowAboutMac(false)}
            />
          </div>
          <div className="about-mac-body">
            <div className="about-mac-icon">⌘</div>
            <h3>MacBook Pro</h3>
            <p className="about-mac-sub">16-inch · Space Black · portfolioOS</p>
            <div className="about-mac-specs">
              <div>
                <span>Engineer</span>
                <strong>Adrian Cardona</strong>
              </div>
              <div>
                <span>Focus</span>
                <strong>Systems & Applied AI</strong>
              </div>
              <div>
                <span>School</span>
                <strong>Cal Poly SLO &apos;27</strong>
              </div>
            </div>
            <button
              type="button"
              className="about-mac-action"
              onClick={() => {
                setShowAboutMac(false)
                onView3DMacBook()
              }}
            >
              Inspect 3D Hardware
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
