import { useCallback, useEffect, useRef, useState } from "react"
import CalendarBadge from "@/components/portfolio/CalendarBadge"
import {
  ASSETS,
  DOCK_APP_ORDER,
  PORTFOLIO_TABS,
  type TabId,
} from "@/data/portfolioOsData"
import { isCoarsePointerDevice } from "@/lib/environment"

type ContextMenuTarget = TabId | "contact" | "trash" | null

interface MacDockProps {
  activeTab: TabId
  windowOpen: boolean
  windowMinimized: boolean
  reducedMotion: boolean
  onSelectApp: (tab: TabId) => void
  onMinimizeWindow: () => void
  onCloseAllWindows: () => void
}

export default function MacDock({
  activeTab,
  windowOpen,
  windowMinimized,
  reducedMotion,
  onSelectApp,
  onMinimizeWindow,
  onCloseAllWindows,
}: MacDockProps) {
  const [contextTarget, setContextTarget] = useState<ContextMenuTarget>(null)
  const [bouncingTab, setBouncingTab] = useState<TabId | null>(null)
  const dockRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLElement | null)[]>([])
  const rafRef = useRef<number | null>(null)
  const pointerXRef = useRef<number | null>(null)

  const resetMagnification = useCallback(() => {
    pointerXRef.current = null
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    for (const el of itemRefs.current) {
      if (!el) continue
      el.style.setProperty("--dock-scale", "1")
      el.style.setProperty("--dock-lift", "0px")
    }
  }, [])

  const applyMagnification = useCallback(() => {
    rafRef.current = null
    const cursorX = pointerXRef.current
    if (cursorX === null || reducedMotion || isCoarsePointerDevice()) {
      resetMagnification()
      return
    }

    const radius = 128
    for (const el of itemRefs.current) {
      if (!el) continue
      const rect = el.getBoundingClientRect()
      const center = rect.left + rect.width / 2
      const dist = Math.abs(cursorX - center)
      if (dist >= radius) {
        el.style.setProperty("--dock-scale", "1")
        el.style.setProperty("--dock-lift", "0px")
      } else {
        const ratio = Math.cos((dist / radius) * (Math.PI / 2))
        const power = ratio * ratio
        const scale = 1 + power * 0.3
        const lift = -(power * 10)
        el.style.setProperty("--dock-scale", scale.toFixed(3))
        el.style.setProperty("--dock-lift", `${lift.toFixed(2)}px`)
      }
    }
  }, [reducedMotion, resetMagnification])

  useEffect(() => {
    if (reducedMotion) resetMagnification()
  }, [reducedMotion, resetMagnification])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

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

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || isCoarsePointerDevice() || e.pointerType === "touch") {
      return
    }
    pointerXRef.current = e.clientX
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(applyMagnification)
    }
  }

  const handleOpenApp = (tab: TabId) => {
    setContextTarget(null)
    if (
      !reducedMotion &&
      (!windowOpen || windowMinimized || activeTab !== tab)
    ) {
      setBouncingTab(tab)
      window.setTimeout(() => setBouncingTab(null), 460)
    }
    onSelectApp(tab)
  }

  const handleDockKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = itemRefs.current.filter((el): el is HTMLElement =>
      Boolean(el),
    )
    if (items.length === 0) return
    const idx = items.indexOf(document.activeElement as HTMLElement)
    if (idx === -1) return

    if (e.key === "ArrowRight") {
      e.preventDefault()
      items[(idx + 1) % items.length].focus()
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      items[(idx - 1 + items.length) % items.length].focus()
    } else if (e.key === "Home") {
      e.preventDefault()
      items[0].focus()
    } else if (e.key === "End") {
      e.preventDefault()
      items[items.length - 1].focus()
    }
  }

  const contextTabMeta =
    contextTarget && contextTarget !== "contact" && contextTarget !== "trash"
      ? PORTFOLIO_TABS.find((t) => t.id === contextTarget)
      : null

  return (
    <nav
      ref={dockRef}
      className="mac-dock"
      aria-label="Portfolio application dock"
      data-node-id="4355:10115"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetMagnification}
      onKeyDown={handleDockKeyDown}
    >
      {DOCK_APP_ORDER.map((tabId, index) => {
        const meta = PORTFOLIO_TABS.find((t) => t.id === tabId)!
        const isCurrentApp = windowOpen && activeTab === tabId
        const isActiveVisible = isCurrentApp && !windowMinimized
        const isMinimizedHere = isCurrentApp && windowMinimized
        return (
          <button
            key={tabId}
            ref={(el) => {
              itemRefs.current[index] = el
            }}
            type="button"
            data-app={tabId}
            className={`${isActiveVisible ? "active" : ""} ${
              isMinimizedHere ? "minimized-indicator" : ""
            } ${bouncingTab === tabId ? "bouncing" : ""}`.trim()}
            aria-label={
              isMinimizedHere ? `Restore ${meta.dockLabel}` : meta.dockAriaLabel
            }
            aria-current={isActiveVisible ? "page" : undefined}
            data-label={
              isMinimizedHere ? `${meta.dockLabel} (Minimized)` : meta.dockLabel
            }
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
              <img alt="" src={meta.dockIcon} decoding="async" />
            )}
          </button>
        )
      })}

      <span className="dock-separator" aria-hidden="true" />

      <a
        ref={(el) => {
          itemRefs.current[DOCK_APP_ORDER.length] = el
        }}
        href={ASSETS.emailHref}
        aria-label="Email Adrian"
        data-label="Contact"
        title="Contact"
        onContextMenu={(e) => {
          e.preventDefault()
          setContextTarget("contact")
        }}
      >
        <img alt="" src={ASSETS.mailIcon} decoding="async" />
      </a>

      <button
        ref={(el) => {
          itemRefs.current[DOCK_APP_ORDER.length + 1] = el
        }}
        type="button"
        aria-label="Minimize or close all windows"
        data-label={windowOpen && !windowMinimized ? "Minimize" : "Desktop"}
        title={windowOpen && !windowMinimized ? "Minimize Window" : "Desktop"}
        onClick={() => {
          setContextTarget(null)
          if (windowOpen && !windowMinimized) onMinimizeWindow()
          else onCloseAllWindows()
        }}
        onContextMenu={(e) => {
          e.preventDefault()
          setContextTarget("trash")
        }}
      >
        <img alt="" src={ASSETS.trashIcon} decoding="async" />
      </button>

      {contextTarget && (
        <div className="dock-context-menu" role="menu">
          {contextTabMeta && (
            <>
              <strong>{contextTabMeta.dockLabel}</strong>
              <button
                type="button"
                role="menuitem"
                onClick={() => handleOpenApp(contextTabMeta.id)}
              >
                {windowOpen &&
                windowMinimized &&
                activeTab === contextTabMeta.id
                  ? "Restore Window"
                  : "Open"}
              </button>
              {windowOpen &&
                !windowMinimized &&
                activeTab === contextTabMeta.id && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextTarget(null)
                      onMinimizeWindow()
                    }}
                  >
                    Minimize
                  </button>
                )}
              <span className="dock-menu-separator" />
              <button
                type="button"
                role="menuitem"
                onClick={() => setContextTarget(null)}
              >
                Close Menu
              </button>
            </>
          )}
          {contextTarget === "contact" && (
            <>
              <strong>Contact</strong>
              <a
                href={ASSETS.emailHref}
                role="menuitem"
                onClick={() => setContextTarget(null)}
              >
                New Email
              </a>
              <span className="dock-menu-separator" />
              <button
                type="button"
                role="menuitem"
                onClick={() => setContextTarget(null)}
              >
                Close Menu
              </button>
            </>
          )}
          {contextTarget === "trash" && (
            <>
              <strong>Window Actions</strong>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setContextTarget(null)
                  onCloseAllWindows()
                }}
              >
                Close All Windows
              </button>
              <span className="dock-menu-separator" />
              <button
                type="button"
                role="menuitem"
                onClick={() => setContextTarget(null)}
              >
                Close Menu
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
