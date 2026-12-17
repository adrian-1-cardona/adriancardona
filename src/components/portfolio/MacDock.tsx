import { useEffect, useRef, useState } from "react"
import CalendarBadge from "@/components/portfolio/CalendarBadge"
import {
  ASSETS,
  DOCK_APP_ORDER,
  PORTFOLIO_TABS,
  type TabId,
} from "@/data/portfolioOsData"

type ContextMenuTarget = TabId | "contact" | "trash" | null

interface MacDockProps {
  activeTab: TabId
  windowOpen: boolean
  windowMinimized: boolean
  onSelectApp: (tab: TabId) => void
  onCloseAllWindows: () => void
}

export default function MacDock({
  activeTab,
  windowOpen,
  windowMinimized,
  onSelectApp,
  onCloseAllWindows,
}: MacDockProps) {
  const [contextTarget, setContextTarget] = useState<ContextMenuTarget>(null)
  const [bouncingTab, setBouncingTab] = useState<TabId | null>(null)
  const dockRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!contextTarget) return
    const handleOutside = (e: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setContextTarget(null)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContextTarget(null)
    }
    window.addEventListener("pointerdown", handleOutside)
    window.addEventListener("keydown", handleEsc)
    return () => {
      window.removeEventListener("pointerdown", handleOutside)
      window.removeEventListener("keydown", handleEsc)
    }
  }, [contextTarget])

  const handleOpenApp = (tab: TabId) => {
    setContextTarget(null)
    if (!windowOpen || windowMinimized || activeTab !== tab) {
      setBouncingTab(tab)
      window.setTimeout(() => setBouncingTab(null), 500)
    }
    onSelectApp(tab)
  }

  const contextTabMeta =
    contextTarget && contextTarget !== "contact" && contextTarget !== "trash"
      ? PORTFOLIO_TABS.find((t) => t.id === contextTarget)
      : null

  return (
    <div
      ref={dockRef}
      className="mac-dock"
      aria-label="MacBook screen navigation"
      data-node-id="4355:10115"
    >
      {DOCK_APP_ORDER.map((tabId) => {
        const meta = PORTFOLIO_TABS.find((t) => t.id === tabId)!
        const isActive = windowOpen && !windowMinimized && activeTab === tabId
        return (
          <button
            key={tabId}
            type="button"
            className={`${isActive ? "active" : ""} ${bouncingTab === tabId ? "bouncing" : ""}`.trim()}
            aria-label={meta.dockAriaLabel}
            data-label={meta.dockLabel}
            title={meta.dockLabel}
            onClick={() => handleOpenApp(tabId)}
            onContextMenu={(e) => {
              e.preventDefault()
              setContextTarget(tabId)
            }}
          >
            {tabId === "experience" ? (
              <CalendarBadge />
            ) : (
              <img alt="" src={meta.dockIcon} />
            )}
          </button>
        )
      })}

      <span className="dock-separator" />

      <a
        href={ASSETS.emailHref}
        aria-label="Email Adrian"
        data-label="Contact"
        title="Contact"
        onContextMenu={(e) => {
          e.preventDefault()
          setContextTarget("contact")
        }}
      >
        <img alt="" src={ASSETS.mailIcon} />
      </a>

      <button
        type="button"
        aria-label="Trash"
        data-label="Trash"
        title="Trash"
        onClick={() => {
          setContextTarget(null)
          onCloseAllWindows()
        }}
        onContextMenu={(e) => {
          e.preventDefault()
          setContextTarget("trash")
        }}
      >
        <img alt="" src={ASSETS.trashIcon} />
      </button>

      {contextTarget && (
        <div className="dock-context-menu" role="menu">
          {contextTabMeta && (
            <>
              <strong>{contextTabMeta.dockLabel}</strong>
              <button
                type="button"
                onClick={() => handleOpenApp(contextTabMeta.id)}
              >
                Open
              </button>
              <span className="dock-menu-separator" />
              <button type="button" onClick={() => setContextTarget(null)}>
                Close Menu
              </button>
            </>
          )}
          {contextTarget === "contact" && (
            <>
              <strong>Contact</strong>
              <a
                href={ASSETS.emailHref}
                onClick={() => setContextTarget(null)}
              >
                New Email
              </a>
              <span className="dock-menu-separator" />
              <button type="button" onClick={() => setContextTarget(null)}>
                Close Menu
              </button>
            </>
          )}
          {contextTarget === "trash" && (
            <>
              <strong>Trash</strong>
              <button
                type="button"
                onClick={() => {
                  setContextTarget(null)
                  onCloseAllWindows()
                }}
              >
                Close All Windows
              </button>
              <span className="dock-menu-separator" />
              <button type="button" onClick={() => setContextTarget(null)}>
                Close Menu
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
