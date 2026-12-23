import { useEffect, useState } from "react"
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

function BookmarkStrip({
  activeUrl,
  onSelect,
}: {
  activeUrl: string
  onSelect: (bookmark: BrowserBookmark) => void
}) {
  return (
    <div className="browser-bookmarks" role="group" aria-label="Quick destinations">
      {BROWSER_BOOKMARKS.map((bm) => {
        const isCurrent =
          activeUrl.replace(/\/+$/, "").toLowerCase() ===
          bm.url.replace(/\/+$/, "").toLowerCase()
        return (
          <button
            key={bm.id}
            type="button"
            className={`browser-bookmark-btn${isCurrent ? " active" : ""}`}
            aria-current={isCurrent ? "page" : undefined}
            onClick={() => onSelect(bm)}
          >
            {bm.label}
          </button>
        )
      })}
    </div>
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

  const [iframeState, setIframeState] = useState<{
    key: string
    loaded: boolean
  }>({ key: `${url}#${reloadKey}`, loaded: false })

  const currentFrameKey = `${url}#${reloadKey}`
  const iframeLoading =
    target.kind === "embeddable" &&
    (iframeState.key !== currentFrameKey || !iframeState.loaded)

  useEffect(() => {
    if (target.kind !== "embeddable") return
    // Safety fallback: clear loading indicator if host takes unusually long
    const id = window.setTimeout(() => {
      setIframeState({ key: currentFrameKey, loaded: true })
    }, 8000)
    return () => window.clearTimeout(id)
  }, [currentFrameKey, target.kind])

  return (
    <div className="browser-body">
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
          <div className="linkedin-banner" aria-hidden="true">
            <span className="linkedin-preview-badge">Local profile preview</span>
          </div>

          <div className="linkedin-card-body">
            <div className="linkedin-avatar" aria-hidden="true">
              AC
            </div>
            <div className="linkedin-identity-row">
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
              Not a live LinkedIn session. LinkedIn restricts embedding profiles
              inside external frames, so this preview shows verified public
              details.
            </p>
            <div className="linkedin-footer">
              <BookmarkStrip
                activeUrl={url}
                onSelect={(bm) => onNavigateUrl(bm.url)}
              />
            </div>
          </div>
        </div>
      )}

      {target.kind === "embeddable" && (
        <div className="browser-embed-wrap">
          <div className="browser-embed-status">
            <span>
              {iframeLoading
                ? `Loading ${target.host}...`
                : `Embedded site: ${target.display}`}
            </span>
            <div className="browser-embed-actions">
              <BookmarkStrip
                activeUrl={url}
                onSelect={(bm) => onNavigateUrl(bm.url)}
              />
              <a
                href={target.url}
                target="_blank"
                rel="noreferrer"
                className="browser-inline-open"
              >
                Open in Browser
              </a>
            </div>
          </div>
          <iframe
            key={currentFrameKey}
            src={target.url}
            title={`Embedded view of ${target.display}`}
            className="browser-iframe"
            sandbox="allow-scripts allow-same-origin allow-forms"
            referrerPolicy="no-referrer"
            loading="lazy"
            onLoad={() =>
              setIframeState({ key: currentFrameKey, loaded: true })
            }
          />
        </div>
      )}

      {target.kind === "snapshot-fallback" && target.snapshot && (
        <div className="browser-fallback browser-fallback-split">
          <div className="browser-fallback-copy">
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
            <BookmarkStrip
              activeUrl={url}
              onSelect={(bm) => onNavigateUrl(bm.url)}
            />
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
              className="browser-bookmark-btn"
              onClick={() => onSwitchWindow("experience")}
            >
              Experience
            </button>
            <button
              type="button"
              className="browser-bookmark-btn"
              onClick={() => onSwitchWindow("projects")}
            >
              Projects
            </button>
            <button
              type="button"
              className="browser-bookmark-btn"
              onClick={() => onSwitchWindow("resume")}
            >
              Resume
            </button>
          </div>
          <BookmarkStrip
            activeUrl={url}
            onSelect={(bm) => onNavigateUrl(bm.url)}
          />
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
          <BookmarkStrip
            activeUrl={url}
            onSelect={(bm) => onNavigateUrl(bm.url)}
          />
        </div>
      )}
    </div>
  )
}
