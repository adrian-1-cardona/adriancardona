import { useEffect, useRef, useState } from "react"
import SystemIcon from "@/components/portfolio/SystemIcon"
import {
  ABOUT_COPY,
  ALL_WINDOW_METAS,
  ASSETS,
  type WindowId,
} from "@/data/portfolioOsData"
import {
  ENVIRONMENT_PRESETS,
  type TimeOfDay,
  type WallpaperMode,
} from "@/lib/environment"
import type { StartupMode } from "@/lib/persistence"

type ActiveMenu = "apple" | "file" | "edit" | "view" | "go" | "window" | "help" | "wifi" | "control" | null

const LEADING_MENU_KEYS = [
  "file",
  "edit",
  "view",
  "go",
  "window",
  "help",
] as const

const WALLPAPER_OPTIONS: { id: WallpaperMode, label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "morning", label: "Morning" },
  { id: "day", label: "Daytime" },
  { id: "sunset", label: "Sunset" },
  { id: "night", label: "Night" },
]

interface MenuBarProps {
  activeTab: WindowId
  windowOpen: boolean
  windowMinimized: boolean
  hasVisibleWindows: boolean
  maximized: boolean
  brightness: number
  wallpaperMode: WallpaperMode
  effectiveAtmosphere: TimeOfDay
  reducedMotion: boolean
  startupMode: StartupMode
  onChangeBrightness: (value: number) => void
  onChangeWallpaperMode: (mode: WallpaperMode) => void
  onToggleReducedMotion: () => void
  onChangeStartupMode: (mode: StartupMode) => void
  onSelectTab: (tab: WindowId) => void
  onOpenWindow: () => void
  onCloseWindow: () => void
  onMinimizeWindow: () => void
  onToggleMaximize: () => void
  onCenterWindow: () => void
  onResetWorkspace: () => void
  onOpenMissionControl: () => void
  onOpenSpotlight: () => void
  onCopyShareUrl: () => void
  onReplayIntro: () => void
  onView3DMacBook: () => void
  onNotify: (message: string) => void
}

function getFormattedClock() {
  const now = new Date()
  return {
    date: now
      .toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
      .replace(",", ""),
    time: now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    full: now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  }
}

export default function MenuBar({
  activeTab,
  windowOpen,
  windowMinimized,
  hasVisibleWindows,
  maximized,
  brightness,
  wallpaperMode,
  effectiveAtmosphere,
  reducedMotion,
  startupMode,
  onChangeBrightness,
  onChangeWallpaperMode,
  onToggleReducedMotion,
  onChangeStartupMode,
  onSelectTab,
  onOpenWindow,
  onCloseWindow,
  onMinimizeWindow,
  onToggleMaximize,
  onCenterWindow,
  onResetWorkspace,
  onOpenMissionControl,
  onOpenSpotlight,
  onCopyShareUrl,
  onReplayIntro,
  onView3DMacBook,
  onNotify,
}: MenuBarProps) {
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null)
  const [showAboutMac, setShowAboutMac] = useState(false)
  const [online, setOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true,
  )
  const [clock, setClock] = useState(getFormattedClock)
  const barRef = useRef<HTMLDivElement>(null)
  const menuPopupRef = useRef<HTMLDivElement>(null)

  const currentTabMeta =
    ALL_WINDOW_METAS.find((t) => t.id === activeTab) ?? ALL_WINDOW_METAS[0]

  useEffect(() => {
    let timerId: number | null = null
    const scheduleNextTick = () => {
      setClock(getFormattedClock())
      const now = new Date()
      const msUntilNextMinute =
        (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 60
      timerId = window.setTimeout(
        scheduleNextTick,
        Math.max(500, msUntilNextMinute),
      )
    }
    const now = new Date()
    const msUntilFirst =
      (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 60
    timerId = window.setTimeout(scheduleNextTick, Math.max(500, msUntilFirst))

    const onVisibility = () => {
      if (!document.hidden) setClock(getFormattedClock())
    }
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      if (timerId !== null) window.clearTimeout(timerId)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener("online", onOnline)
    window.addEventListener("offline", onOffline)
    return () => {
      window.removeEventListener("online", onOnline)
      window.removeEventListener("offline", onOffline)
    }
  }, [])

  useEffect(() => {
    if (!activeMenu && !showAboutMac) return
    const handleOutside = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setActiveMenu(null)
        setShowAboutMac(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null)
        setShowAboutMac(false)
        return
      }
      if (!activeMenu || activeMenu === "wifi" || activeMenu === "control") {
        return
      }
      const order: ActiveMenu[] = ["apple", ...LEADING_MENU_KEYS]
      const currentIdx = order.indexOf(activeMenu)
      if (e.key === "ArrowRight" && currentIdx !== -1) {
        e.preventDefault()
        setActiveMenu(order[(currentIdx + 1) % order.length])
      } else if (e.key === "ArrowLeft" && currentIdx !== -1) {
        e.preventDefault()
        setActiveMenu(order[(currentIdx - 1 + order.length) % order.length])
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const items = Array.from(
          menuPopupRef.current?.querySelectorAll<HTMLElement>(
            "button:not([disabled]), a[href]",
          ) ?? [],
        )
        if (items.length === 0) return
        e.preventDefault()
        const idx = items.indexOf(document.activeElement as HTMLElement)
        const nextIdx =
          e.key === "ArrowDown"
            ? idx === -1
              ? 0
              : (idx + 1) % items.length
            : idx === -1
              ? items.length - 1
              : (idx - 1 + items.length) % items.length
        items[nextIdx].focus()
      }
    }
    window.addEventListener("pointerdown", handleOutside)
    window.addEventListener("keydown", handleKey)
    return () => {
      window.removeEventListener("pointerdown", handleOutside)
      window.removeEventListener("keydown", handleKey)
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

  const menuTitles: Record<Exclude<ActiveMenu, null | "wifi" | "control">, string> =
    {
      apple: "Apple",
      file: "File",
      edit: "Edit",
      view: "View",
      go: "Go",
      window: "Window",
      help: "Help",
    }

  return (
    <header ref={barRef} className="desktop-bar">
      <nav className="menu-leading" aria-label="Application menu bar">
        <button
          type="button"
          className={`apple-menu${activeMenu === "apple" ? " selected" : ""}`}
          aria-label="Apple menu"
          aria-haspopup="menu"
          aria-expanded={activeMenu === "apple"}
          onClick={() => toggleMenu("apple")}
        >
          <img alt="" src={ASSETS.appleLogo} />
        </button>

        <strong>{currentTabMeta.appName}</strong>

        {LEADING_MENU_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-haspopup="menu"
            aria-expanded={activeMenu === key}
            className={activeMenu === key ? "selected" : ""}
            onClick={() => toggleMenu(key)}
          >
            {menuTitles[key]}
          </button>
        ))}
      </nav>

      <div className="menu-trailing">
        <button
          type="button"
          className={`menu-tray-btn${activeMenu === "wifi" ? " selected" : ""}`}
          aria-label={
            online ? "Network status: Online" : "Network status: Offline"
          }
          aria-expanded={activeMenu === "wifi"}
          onClick={() => toggleMenu("wifi")}
        >
          <img alt="" src={ASSETS.wifiIcon} />
        </button>

        <button
          type="button"
          className="menu-tray-btn"
          aria-label="Spotlight Search (Command+K)"
          title="Spotlight Search (Cmd+K)"
          onClick={() => {
            setActiveMenu(null)
            onOpenSpotlight()
          }}
        >
          <SystemIcon name="magnifyingglass" size={13} />
        </button>

        <button
          type="button"
          className={`menu-tray-btn${
            activeMenu === "control" ? " selected" : ""
          }`}
          aria-label="Control Center"
          aria-expanded={activeMenu === "control"}
          onClick={() => toggleMenu("control")}
        >
          <img alt="" src={ASSETS.controlCenterIcon} />
        </button>

        <time className="menu-datetime" title={clock.full}>
          <span className="menu-date">{clock.date}</span>
          <span>{clock.time}</span>
        </time>
      </div>

      {activeMenu && activeMenu !== "wifi" && activeMenu !== "control" && (
        <div
          ref={menuPopupRef}
          className={`menu-dropdown menu-pos-${activeMenu}`}
          role="menu"
          aria-label={`${menuTitles[activeMenu]} menu`}
        >
          <strong>{menuTitles[activeMenu]}</strong>

          {activeMenu === "apple" && (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  setShowAboutMac(true)
                }}
              >
                About This Mac
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onView3DMacBook()
                }}
              >
                View 3D MacBook
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onReplayIntro()
                }}
              >
                Replay Entrance
              </button>
            </>
          )}

          {activeMenu === "file" && (
            <>
              <a
                href={ASSETS.resumePdf}
                download=""
                role="menuitem"
                onClick={() => setActiveMenu(null)}
              >
                Download Resume PDF
              </a>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onCopyShareUrl()
                }}
              >
                Copy Share Link
              </button>
              {(!windowOpen || windowMinimized) && (
                <button
                  type="button"
                  role="menuitem"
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
                role="menuitem"
                disabled={!windowOpen}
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
                role="menuitem"
                onClick={() =>
                  copyText(ABOUT_COPY.profileDetail.email, "email address")
                }
              >
                Copy Email Address
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  copyText(ABOUT_COPY.profileDetail.linkedinUrl, "LinkedIn URL")
                }
              >
                Copy LinkedIn URL
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  copyText(ABOUT_COPY.profileDetail.githubUrl, "GitHub URL")
                }
              >
                Copy GitHub URL
              </button>
            </>
          )}

          {activeMenu === "view" && (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onToggleMaximize()
                }}
              >
                {maximized ? "Exit Full Screen" : "Enter Full Screen"}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onToggleReducedMotion()
                }}
              >
                {reducedMotion
                  ? "Use Standard Motion"
                  : "Enable Reduced Motion"}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onView3DMacBook()
                }}
              >
                Zoom Out to MacBook
              </button>
            </>
          )}

          {activeMenu === "go" && (
            <>
              {ALL_WINDOW_METAS.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setActiveMenu(null)
                    onSelectTab(tab.id)
                  }}
                >
                  <span>{tab.id === "browser" ? tab.toolbarTitle : tab.sidebarLabel}</span>
                  <small className="menu-shortcut">{idx + 1}</small>
                </button>
              ))}
              <span className="dock-menu-separator" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onOpenSpotlight()
                }}
              >
                <span>Spotlight Search</span>
                <small className="menu-shortcut">Cmd+K</small>
              </button>
            </>
          )}

          {activeMenu === "window" && (
            <>
              <button
                type="button"
                role="menuitem"
                disabled={!windowOpen || windowMinimized}
                onClick={() => {
                  setActiveMenu(null)
                  onMinimizeWindow()
                }}
              >
                Minimize
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={!windowOpen || windowMinimized}
                onClick={() => {
                  setActiveMenu(null)
                  onToggleMaximize()
                }}
              >
                {maximized ? "Restore Window Size" : "Zoom Window"}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onCenterWindow()
                }}
              >
                Reset Window Position
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onResetWorkspace()
                }}
              >
                Reset Workspace
              </button>
              <span className="dock-menu-separator" />
              <button
                type="button"
                role="menuitem"
                disabled={!hasVisibleWindows}
                onClick={() => {
                  setActiveMenu(null)
                  onOpenMissionControl()
                }}
              >
                <span>Mission Control</span>
                <small className="menu-shortcut">Ctrl+Up</small>
              </button>
              {(!windowOpen || windowMinimized) && (
                <button
                  type="button"
                  role="menuitem"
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
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onOpenSpotlight()
                }}
              >
                Search Portfolio (Cmd+K)
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setActiveMenu(null)
                  onCopyShareUrl()
                }}
              >
                Copy Current Section URL
              </button>
              <a
                href={ASSETS.emailHref}
                role="menuitem"
                onClick={() => setActiveMenu(null)}
              >
                Email Adrian
              </a>
            </>
          )}
        </div>
      )}

      {activeMenu === "wifi" && (
        <div
          className="menu-dropdown menu-trailing-popover"
          role="dialog"
          aria-label="Network Status"
        >
          <strong>Connection</strong>
          <div className="popover-status-row">
            <span>adriancardona.tech</span>
            <span className={`popover-pill${online ? "" : " offline"}`}>
              {online ? "Online" : "Offline"}
            </span>
          </div>
          <small className="popover-hint">
            Section: {currentTabMeta.sidebarLabel} ·{" "}
            {ENVIRONMENT_PRESETS[effectiveAtmosphere].label} atmosphere
          </small>
          <span className="dock-menu-separator" />
          <button
            type="button"
            onClick={() => {
              setActiveMenu(null)
              onCopyShareUrl()
            }}
          >
            Copy Shareable Link
          </button>
        </div>
      )}

      {activeMenu === "control" && (
        <div
          className="menu-dropdown menu-trailing-popover control-center-popover"
          role="dialog"
          aria-label="Control Center"
        >
          <strong>Control Center</strong>

          <button
            type="button"
            className="control-toggle-row"
            aria-pressed={reducedMotion}
            onClick={onToggleReducedMotion}
          >
            <span>Reduce Motion</span>
            <span className={`control-badge${reducedMotion ? " on" : ""}`}>
              {reducedMotion ? "On" : "Off"}
            </span>
          </button>

          <div className="control-group-block">
            <div className="control-group-header">
              <span>Atmosphere</span>
              <small>
                {wallpaperMode === "auto"
                  ? `Auto · ${ENVIRONMENT_PRESETS[effectiveAtmosphere].label}`
                  : ENVIRONMENT_PRESETS[effectiveAtmosphere].label}
              </small>
            </div>
            <div
              className="control-chip-grid"
              role="group"
              aria-label="Wallpaper atmosphere"
            >
              {WALLPAPER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={wallpaperMode === opt.id}
                  className={wallpaperMode === opt.id ? "selected" : ""}
                  onClick={() => onChangeWallpaperMode(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group-block">
            <div className="control-group-header">
              <span>Startup 3D Intro</span>
              <small>{startupMode === "always" ? "On" : "Off"}</small>
            </div>
            <div
              className="control-chip-grid cols-2"
              role="group"
              aria-label="Startup animation preference"
            >
              {([
                { id: "skip", label: "Off" },
                { id: "always", label: "On" },
              ] as const).map((opt) => {
                const selected =
                  opt.id === "always"
                    ? startupMode === "always"
                    : startupMode !== "always"
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    className={selected ? "selected" : ""}
                    onClick={() => onChangeStartupMode(opt.id)}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          <label className="control-slider-row">
            <span>Display Brightness ({brightness}%)</span>
            <input
              type="range"
              aria-label="Display brightness"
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
        <div
          className="about-mac-modal"
          role="dialog"
          aria-modal="true"
          aria-label="About This Mac"
        >
          <div className="about-mac-dot-bar">
            <button
              type="button"
              className="close"
              aria-label="Close About This Mac"
              onClick={() => setShowAboutMac(false)}
            />
          </div>
          <div className="about-mac-body">
            <div className="about-mac-icon">
              <img alt="" src={ASSETS.appleLogo} />
            </div>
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
              <div>
                <span>Atmosphere</span>
                <strong>
                  {ENVIRONMENT_PRESETS[effectiveAtmosphere].label}
                </strong>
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
    </header>
  )
}
