import { useEffect, useMemo, useRef, useState } from "react"
import {
  ASSETS,
  EXPERIENCE_LIST,
  PORTFOLIO_TABS,
  PROJECTS_LIST,
  SKILL_GROUPS,
  type TabId,
} from "@/data/portfolioOsData"

interface SpotlightItem {
  id: string
  title: string
  subtitle: string
  badge: string
  action: () => void
}

interface SpotlightModalProps {
  open: boolean
  onClose: () => void
  onSelectTab: (tab: TabId) => void
  onView3DMacBook: () => void
  onReplayIntro: () => void
}

export default function SpotlightModal({
  open,
  onClose,
  onSelectTab,
  onView3DMacBook,
  onReplayIntro,
}: SpotlightModalProps) {
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery("")
      setActiveIndex(0)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  const items = useMemo<SpotlightItem[]>(() => {
    const tabItems: SpotlightItem[] = PORTFOLIO_TABS.map((t) => ({
      id: `tab-${t.id}`,
      title: t.sidebarLabel,
      subtitle: `${t.appName} · ${t.searchSubtitle}`,
      badge: "App",
      action: () => onSelectTab(t.id),
    }))
    const projectItems: SpotlightItem[] = PROJECTS_LIST.map((p) => ({
      id: `proj-${p.id}`,
      title: p.name,
      subtitle: p.stack,
      badge: "Project",
      action: () => onSelectTab("projects"),
    }))
    const expItems: SpotlightItem[] = EXPERIENCE_LIST.map((e) => ({
      id: `exp-${e.id}`,
      title: e.role,
      subtitle: `${e.company} · ${e.period}`,
      badge: "Role",
      action: () => onSelectTab("experience"),
    }))
    const skillItems: SpotlightItem[] = SKILL_GROUPS.map((s) => ({
      id: `skill-${s.id}`,
      title: s.title,
      subtitle: s.summary,
      badge: "Skills",
      action: () => onSelectTab("skills"),
    }))
    const actionItems: SpotlightItem[] = [
      {
        id: "act-resume",
        title: "Download Resume PDF",
        subtitle: "adrian-cardona-resume.pdf",
        badge: "Action",
        action: () => {
          const link = document.createElement("a")
          link.href = ASSETS.resumePdf
          link.download = ""
          link.click()
        },
      },
      {
        id: "act-3d",
        title: "View 3D MacBook Pro",
        subtitle: "Zoom out to interactive Space Black hardware",
        badge: "3D",
        action: onView3DMacBook,
      },
      {
        id: "act-replay",
        title: "Replay Entrance Animation",
        subtitle: "Close lid and fly back into the MacBook",
        badge: "3D",
        action: onReplayIntro,
      },
    ]
    return [
      ...tabItems,
      ...projectItems,
      ...expItems,
      ...skillItems,
      ...actionItems,
    ]
  }, [onReplayIntro, onSelectTab, onView3DMacBook])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 7)
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q),
      )
      .slice(0, 8)
  }, [items, query])

  if (!open) return null

  const runItem = (item: SpotlightItem | undefined) => {
    if (!item) return
    onClose()
    item.action()
  }

  return (
    <div
      className="spotlight-backdrop"
      role="dialog"
      aria-label="Spotlight Search"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="spotlight-panel">
        <div className="spotlight-input-row">
          <span aria-hidden="true">⌕</span>
          <input
            ref={inputRef}
            value={query}
            placeholder="Spotlight Search — apps, projects, skills, or 3D MacBook"
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault()
                onClose()
              } else if (e.key === "ArrowDown") {
                e.preventDefault()
                setActiveIndex((prev) =>
                  filtered.length ? (prev + 1) % filtered.length : 0,
                )
              } else if (e.key === "ArrowUp") {
                e.preventDefault()
                setActiveIndex((prev) =>
                  filtered.length
                    ? (prev - 1 + filtered.length) % filtered.length
                    : 0,
                )
              } else if (e.key === "Enter") {
                e.preventDefault()
                runItem(filtered[activeIndex])
              }
            }}
          />
          <kbd>ESC</kbd>
        </div>

        <div className="spotlight-results">
          {filtered.length === 0 ? (
            <p className="spotlight-empty">No matching results in portfolioOS</p>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={idx === activeIndex ? "active" : ""}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => runItem(item)}
              >
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </div>
                <span className="spotlight-badge">{item.badge}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
