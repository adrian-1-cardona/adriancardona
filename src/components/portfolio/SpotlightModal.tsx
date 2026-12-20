import { useEffect, useMemo, useRef, useState } from "react"
import SystemIcon from "@/components/portfolio/SystemIcon"
import {
  buildSearchIndex,
  searchPortfolioIndex,
  splitHighlightParts,
  type SearchEntry,
  type SearchNavigatePayload,
} from "@/lib/search"

interface SpotlightModalProps {
  open: boolean
  onClose: () => void
  onNavigate: (payload: SearchNavigatePayload) => void
  onView3DMacBook: () => void
  onReplayIntro: () => void
  onToggleReducedMotion: () => void
  onCycleWallpaper: () => void
}

function HighlightedText({ text, query }: { text: string, query: string }) {
  const parts = splitHighlightParts(text, query)
  return (
    <>
      {parts.map((part, i) =>
        part.match ? (
          <mark key={i} className="spotlight-mark">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  )
}

function SpotlightDialog({
  onClose,
  onNavigate,
  onView3DMacBook,
  onReplayIntro,
  onToggleReducedMotion,
  onCycleWallpaper,
}: Omit<SpotlightModalProps, "open">) {
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const skipFocusRestoreRef = useRef(false)
  const listRef = useRef<HTMLDivElement>(null)

  const searchIndex = useMemo(() => buildSearchIndex(), [])

  const filtered = useMemo(
    () => searchPortfolioIndex(searchIndex, query, 10),
    [searchIndex, query],
  )

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 16)

    return () => {
      window.clearTimeout(focusTimer)
      if (!skipFocusRestoreRef.current && previousFocus) {
        window.requestAnimationFrame(() => previousFocus.focus())
      }
    }
  }, [])

  useEffect(() => {
    if (!listRef.current) return
    const activeButton = listRef.current.querySelector<HTMLButtonElement>(
      `[data-result-index="${activeIndex}"]`,
    )
    activeButton?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  const executeEntry = (entry: SearchEntry | undefined) => {
    if (!entry) return
    skipFocusRestoreRef.current = true
    onClose()
    if (entry.actionType === "navigate" && entry.payload) {
      onNavigate(entry.payload)
    } else if (entry.actionType === "external" && entry.href) {
      window.open(entry.href, "_blank", "noopener,noreferrer")
    } else if (entry.actionType === "download" && entry.href) {
      const link = document.createElement("a")
      link.href = entry.href
      link.download = ""
      link.click()
    } else if (entry.actionType === "command") {
      if (entry.command === "view-3d") onView3DMacBook()
      else if (entry.command === "replay-intro") onReplayIntro()
      else if (entry.command === "toggle-motion") onToggleReducedMotion()
      else if (entry.command === "cycle-wallpaper") onCycleWallpaper()
    }
  }

  return (
    <div
      className="spotlight-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Spotlight Search"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="spotlight-panel">
        <div className="spotlight-input-row">
          <span className="spotlight-input-icon">
            <SystemIcon name="magnifyingglass" size={20} />
          </span>
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="spotlight-results-list"
            aria-activedescendant={
              filtered[activeIndex]
                ? `spotlight-option-${filtered[activeIndex].entry.id}`
                : undefined
            }
            aria-label="Search projects, skills, experience, resume, and contacts"
            value={query}
            placeholder="Spotlight Search — Python, Gitex, Guppty, resume, or commands"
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
              } else if (e.key === "Home") {
                e.preventDefault()
                setActiveIndex(0)
              } else if (e.key === "End") {
                e.preventDefault()
                if (filtered.length > 0) setActiveIndex(filtered.length - 1)
              } else if (e.key === "Enter") {
                e.preventDefault()
                e.stopPropagation()
                executeEntry(filtered[activeIndex]?.entry)
              }
            }}
          />
          <button
            type="button"
            className="spotlight-esc-btn"
            aria-label="Close Spotlight"
            onClick={onClose}
          >
            <kbd>ESC</kbd>
          </button>
        </div>

        <div
          id="spotlight-results-list"
          ref={listRef}
          className="spotlight-results"
          role="listbox"
          aria-label="Search results"
        >
          {filtered.length === 0 ? (
            <div className="spotlight-empty" role="status">
              <p>No matching results for &ldquo;{query.trim()}&rdquo;</p>
              <small>
                Try Python, TypeScript, Rust, Guppty, Gitex, Cal Poly, or Resume
              </small>
            </div>
          ) : (
            filtered.map(({ entry }, idx) => (
              <button
                key={entry.id}
                id={`spotlight-option-${entry.id}`}
                data-result-index={idx}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={idx === activeIndex ? "active" : ""}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => executeEntry(entry)}
              >
                <div>
                  <strong>
                    <HighlightedText text={entry.title} query={query} />
                  </strong>
                  <small>
                    <HighlightedText text={entry.subtitle} query={query} />
                  </small>
                </div>
                <span className="spotlight-badge">{entry.badge}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default function SpotlightModal({
  open,
  ...rest
}: SpotlightModalProps) {
  if (!open) return null
  return <SpotlightDialog {...rest} />
}
