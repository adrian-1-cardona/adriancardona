import { useState } from "react"
import { ABOUT_COPY, type WindowId } from "@/data/portfolioOsData"
import {
  BROWSER_BOOKMARKS,
  classifyBrowserTarget,
  type BrowserBookmark,
} from "@/lib/browser"

interface BrowserContentProps {
  url: string
  reloadKey: number
  error: string | null
  onNavigateUrl: (raw: string) => void
  onSwitchWindow: (id: WindowId) => void
  onClearError: () => void
}

function FavoritesBar({
  activeUrl,
  onSelect,
}: {
  activeUrl: string
  onSelect: (bookmark: BrowserBookmark) => void
}) {
  return (
    <nav className="browser-favorites-bar" aria-label="Quick destinations">
      {BROWSER_BOOKMARKS.map((bm) => {
        const isCurrent =
          activeUrl.replace(/\/+$/, "").toLowerCase() ===
          bm.url.replace(/\/+$/, "").toLowerCase()
        return (
          <button
            key={bm.id}
            type="button"
            className={`browser-favorite-link${isCurrent ? " active" : ""}`}
            aria-current={isCurrent ? "page" : undefined}
            onClick={() => onSelect(bm)}
          >
            {bm.label}
          </button>
        )
      })}
    </nav>
  )
}

export default function BrowserContent({
  url,
  reloadKey,
  error,
  onNavigateUrl,
  onSwitchWindow,
  onClearError,
}: BrowserContentProps) {
  const currentOrigin =
    typeof window !== "undefined" ? window.location.origin : undefined
  const target = classifyBrowserTarget(url, currentOrigin)

  const [loadedFrameKey, setLoadedFrameKey] = useState<string | null>(null)
  const currentFrameKey = `${url}#${reloadKey}`
  const iframeLoading =
    target.kind === "embeddable" && loadedFrameKey !== currentFrameKey

  return (
    <div className="browser-body">
      <FavoritesBar
        activeUrl={url}
        onSelect={(bm) => onNavigateUrl(bm.url)}
      />

      {error && (
        <div className="browser-error-bar" role="alert">
          <span>{error}</span>
          <button type="button" onClick={onClearError}>
            Dismiss
          </button>
        </div>
      )}

      {target.kind === "linkedin-preview" && (
        <div className="linkedin-preview">
          <div className="linkedin-profile-header">
            <div className="linkedin-avatar" aria-hidden="true">
              AC
            </div>
            <div className="linkedin-identity">
              <h2>{ABOUT_COPY.name}</h2>
              <p className="linkedin-headline">
                Software Engineer · Cal Poly SLO
              </p>
              <p className="linkedin-meta">
                San Luis Obispo, California · B.S. Computer Science (May 2027)
              </p>
            </div>
            <a
              className="browser-primary-btn"
              href={target.url}
              target="_blank"
              rel="noreferrer"
            >
              Open LinkedIn
            </a>
          </div>
          <p className="linkedin-note">
            Local profile preview — not a live LinkedIn session. LinkedIn
            restricts embedding profiles inside external frames, so this view
            displays verified public details.
          </p>
        </div>
      )}

      {target.kind === "embeddable" && (
        <div className="browser-embed-wrap">
          <div className="browser-embed-status">
            <span>
              {iframeLoading
                ? `Loading ${target.host}...`
                : "Embedded site"}
            </span>
            <a
              href={target.url}
              target="_blank"
              rel="noreferrer"
              className="browser-inline-open"
            >
              Open in Browser
            </a>
          </div>
          <iframe
            key={currentFrameKey}
            src={target.url}
            title={`Embedded view of ${target.display}`}
            className="browser-iframe"
            sandbox="allow-scripts allow-same-origin allow-forms"
            referrerPolicy="no-referrer"
            loading="lazy"
            onLoad={() => setLoadedFrameKey(currentFrameKey)}
          />
        </div>
      )}

      {target.kind === "snapshot-fallback" && target.snapshot && (
        <div className="browser-fallback browser-fallback-split">
          <div className="browser-fallback-head">
            <div>
              <h2>{target.display}</h2>
              <p>Preview snapshot. {target.snapshot.note}</p>
            </div>
            <a
              className="browser-primary-btn"
              href={target.url}
              target="_blank"
              rel="noreferrer"
            >
              Open {target.host}
            </a>
          </div>
          <figure className="browser-snapshot-frame">
            <img
              src={target.snapshot.image}
              alt={target.snapshot.alt}
              decoding="async"
            />
          </figure>
        </div>
      )}

      {target.kind === "self" && (
        <div className="browser-fallback browser-notice-center">
          <h2>Already in PortfolioOS</h2>
          <p>{target.reason}</p>
          <div className="browser-self-links">
            <button
              type="button"
              className="browser-primary-btn"
              onClick={() => onSwitchWindow("about")}
            >
              About Adrian
            </button>
            <button
              type="button"
              className="browser-text-action"
              onClick={() => onSwitchWindow("experience")}
            >
              Experience
            </button>
            <button
              type="button"
              className="browser-text-action"
              onClick={() => onSwitchWindow("projects")}
            >
              Projects
            </button>
            <button
              type="button"
              className="browser-text-action"
              onClick={() => onSwitchWindow("resume")}
            >
              Resume
            </button>
          </div>
        </div>
      )}

      {target.kind === "external-only" && (
        <div className="browser-fallback browser-notice-center">
          <h2>{target.display}</h2>
          <p>{target.reason}</p>
          <a
            className="browser-primary-btn"
            href={target.url}
            target="_blank"
            rel="noreferrer"
          >
            Open in Browser
          </a>
        </div>
      )}
    </div>
  )
}
