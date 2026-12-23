import { useCallback, useEffect, useRef, useState } from "react"
import CalendarBadge from "@/components/portfolio/CalendarBadge"
import {
  ASSETS,
  DOCK_LINKS,
  DOCK_ORDER,
  PORTFOLIO_TABS,
  type DockLinkId,
  type TabId,
} from "@/data/portfolioOsData"
import { isCoarsePointerDevice } from "@/lib/environment"

type ContextMenuTarget = TabId | "mail" | null

const isDockLink = (id: TabId | DockLinkId): id is DockLinkId =>
  id in DOCK_LINKS

export interface WindowStatus {
  open: boolean
  minimized: boolean
}

interface MacDockProps {
  frontTab: TabId | null
  windows: Record<TabId, WindowStatus>
  reducedMotion: boolean
  onSelectApp: (tab: TabId) => void
  onMinimizeWindow: (tab: TabId) => void
  onCloseWindow: (tab: TabId) => void
}

export default function MacDock({
  frontTab,
  windows,
  reducedMotion,
  onSelectApp,
  onMinimizeWindow,
  onCloseWindow,
}: MacDockProps) {
  const [contextTarget, setContextTarget] = useState<ContextMenuTarget>(null)
  const [bouncingTab, setBouncingTab] = useState<TabId | null>(null)
  const dockRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLElement | null)[]>([])
  const rafRef = useRef<number | null>(null)
  const bounceTimerRef = useRef<number | null>(null)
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
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current)
      }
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
    // Bounce like macOS when an app launches or comes back from the Dock
    if (!reducedMotion && (!windows[tab].open || windows[tab].minimized)) {
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current)
      }
      setBouncingTab(tab)
      bounceTimerRef.current = window.setTimeout(() => {
        setBouncingTab(null)
        bounceTimerRef.current = null
      }, 460)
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
    contextTarget && contextTarget !== "mail"
      ? PORTFOLIO_TABS.find((t) => t.id === contextTarget)
      : null
  const contextWindow = contextTabMeta ? windows[contextTabMeta.id] : null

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
      {DOCK_ORDER.map((id, index) => {
        if (isDockLink(id)) {
          const link = DOCK_LINKS[id]
          const firstLink = !isDockLink(DOCK_ORDER[index - 1])
          return [
            firstLink && (
              <span key="divider" className="dock-separator" aria-hidden="true" />
            ),
            <a
              key={id}
              ref={(el) => {
                itemRefs.current[index] = el
              }}
              href={link.href}
              target={link.newTab ? "_blank" : undefined}
              rel={link.newTab ? "noreferrer" : undefined}
              data-app={id}
              aria-label={link.ariaLabel}
              data-label={link.label}
              onClick={() => setContextTarget(null)}
              onContextMenu={
                id === "mail"
                  ? (e) => {
                      e.preventDefault()
                      setContextTarget("mail")
                    }
                  : undefined
              }
            >
              <img alt="" src={link.icon} decoding="async" />
            </a>,
          ]
        }

        const meta = PORTFOLIO_TABS.find((t) => t.id === id)!
        const isRunning = windows[id].open
        const isMinimizedHere = isRunning && windows[id].minimized
        return (
          <button
            key={id}
            ref={(el) => {
              itemRefs.current[index] = el
            }}
            type="button"
            data-app={id}
            className={`${isRunning && !isMinimizedHere ? "active" : ""} ${
              isMinimizedHere ? "minimized-indicator" : ""
            } ${bouncingTab === id ? "bouncing" : ""}`.trim()}
            aria-label={
              isMinimizedHere ? `Restore ${meta.dockLabel}` : meta.dockAriaLabel
            }
            aria-current={frontTab === id ? "page" : undefined}
            data-label={
              isMinimizedHere ? `${meta.dockLabel} (Minimized)` : meta.dockLabel
            }
            onClick={() => handleOpenApp(id)}
            onContextMenu={(e) => {
              e.preventDefault()
              setContextTarget(id)
            }}
          >
            {id === "experience" ? (
              <CalendarBadge />
            ) : (
              <img alt="" src={meta.dockIcon} decoding="async" />
            )}
          </button>
        )
      })}

      {contextTarget && (
        <div className="dock-context-menu" role="menu">
          {contextTabMeta && contextWindow && (
            <>
              <strong>{contextTabMeta.dockLabel}</strong>
              <button
                type="button"
                role="menuitem"
                onClick={() => handleOpenApp(contextTabMeta.id)}
              >
                {!contextWindow.open
                  ? "Open"
                  : contextWindow.minimized
                    ? "Restore Window"
                    : "Show"}
              </button>
              {contextWindow.open && !contextWindow.minimized && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setContextTarget(null)
                    onMinimizeWindow(contextTabMeta.id)
                  }}
                >
                  Minimize
                </button>
              )}
              {contextWindow.open && (
                <>
                  <span className="dock-menu-separator" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextTarget(null)
                      onCloseWindow(contextTabMeta.id)
                    }}
                  >
                    Quit
                  </button>
                </>
              )}
            </>
          )}
          {contextTarget === "mail" && (
            <>
              <strong>Mail</strong>
              <a
                href={ASSETS.emailHref}
                role="menuitem"
                onClick={() => setContextTarget(null)}
              >
                New Email
              </a>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
