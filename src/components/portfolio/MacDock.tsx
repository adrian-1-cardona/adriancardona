import { useCallback, useEffect, useRef, useState } from "react"
import CalendarBadge from "@/components/portfolio/CalendarBadge"
import {
  ALL_WINDOW_METAS,
  ASSETS,
  DOCK_LINKS,
  DOCK_ORDER,
  PORTFOLIO_TABS,
  type DockLinkId,
  type WindowId,
} from "@/data/portfolioOsData"
import { LINKEDIN_PROFILE_URL } from "@/lib/browser"
import { isCoarsePointerDevice } from "@/lib/environment"

type ContextMenuTarget = WindowId | "mail" | null

const isDockLink = (id: WindowId | DockLinkId): id is DockLinkId =>
  id in DOCK_LINKS

export interface WindowStatus {
  open: boolean
  minimized: boolean
}

interface MacDockProps {
  frontTab: WindowId | null
  windows: Record<WindowId, WindowStatus>
  reducedMotion: boolean
  onSelectApp: (id: WindowId) => void
  onMinimizeWindow: (id: WindowId) => void
  onCloseWindow: (id: WindowId) => void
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
  const [bouncingTab, setBouncingTab] = useState<WindowId | null>(null)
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

  const handleOpenApp = (id: WindowId) => {
    setContextTarget(null)
    if (!reducedMotion && (!windows[id].open || windows[id].minimized)) {
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current)
      }
      setBouncingTab(id)
      bounceTimerRef.current = window.setTimeout(() => {
        setBouncingTab(null)
        bounceTimerRef.current = null
      }, 460)
    }
    onSelectApp(id)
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

  const contextMeta =
    contextTarget && contextTarget !== "mail"
      ? ALL_WINDOW_METAS.find((m) => m.id === contextTarget)
      : null
  const contextWindow = contextMeta ? windows[contextMeta.id] : null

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
          const firstLink = index > 0 && DOCK_ORDER[index - 1] === "resume"
          return [
            firstLink && (
              <span
                key="divider"
                className="dock-separator"
                aria-hidden="true"
              />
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

        const isBrowser = id === "browser"
        const meta = ALL_WINDOW_METAS.find((m) => m.id === id)!
        const tabIcon = id === "messages" ? "/assets/app-messages.svg" : isBrowser
          ? "/assets/linkedin.svg"
          : PORTFOLIO_TABS.find((t) => t.id === id)!.dockIcon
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
              isMinimizedHere
                ? `${meta.dockLabel} (Minimized)`
                : isBrowser
                  ? "LinkedIn"
                  : meta.dockLabel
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
              <img alt="" src={tabIcon} decoding="async" />
            )}
          </button>
        )
      })}

      {contextTarget && (
        <div className="dock-context-menu" role="menu">
          {contextMeta && contextWindow && (
            <>
              <strong>{contextMeta.dockLabel}</strong>
              <button
                type="button"
                role="menuitem"
                onClick={() => handleOpenApp(contextMeta.id)}
              >
                {!contextWindow.open
                  ? "Open"
                  : contextWindow.minimized
                    ? "Restore Window"
                    : "Show"}
              </button>
              {contextMeta.id === "browser" && (
                <a
                  href={LINKEDIN_PROFILE_URL}
                  target="_blank"
                  rel="noreferrer"
                  role="menuitem"
                  onClick={() => setContextTarget(null)}
                >
                  Open LinkedIn Tab
                </a>
              )}
              {contextWindow.open && !contextWindow.minimized && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setContextTarget(null)
                    onMinimizeWindow(contextMeta.id)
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
                      onCloseWindow(contextMeta.id)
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
