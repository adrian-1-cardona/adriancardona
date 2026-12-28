# PortfolioOS — Adrian Cardona

Source for [adriancardona.tech](https://adriancardona.tech), my software engineering portfolio. It is presented as a small macOS-style desktop: each section (About, Experience, Projects, Skills, Resume) and an integrated Safari-inspired browser (`LinkedIn — Browser`) is a window you can open, move, resize, minimize, and arrange.

Built with React 19, TypeScript, Vite 8, and Tailwind CSS v4. Three.js and GSAP are used only for the optional 3D intro, which is loaded on demand.

## Architecture

```
src/
  App.tsx                     Boot flow: optional 3D intro, first-visit flag, desktop mount
  components/
    PortfolioDesktop.tsx      Window state, z-order, routing, Mission Control, global shortcuts
    MacBookCanvas.tsx         Lazy-loaded Three.js intro (separate chunk)
    portfolio/
      PortfolioWindow.tsx     One window: drag, 8-edge resize, maximize, minimize, toolbars
      BrowserContent.tsx      Lazy-loaded Safari-style browser body and local previews
      Views.tsx               Section content (About, Experience, Projects, Skills, Resume)
      MacDock.tsx, MenuBar.tsx, SpotlightModal.tsx
  data/portfolioOsData.ts     All professional content and window metadata in one typed module
  lib/
    workspaceLayout.ts        Deterministic adaptive startup layout (4-up, compact, mobile)
    browser.ts                URL validation, target classification, embed allowlist
    persistence.ts            Versioned, validated localStorage state
    routing.ts                URL <-> route state (shareable links, Back/Forward)
    search.ts                 Spotlight index and ranking
    missionControl.ts         Overview grid layout (pure function)
    github.ts                 Public GitHub API client with caching and fallback
    environment.ts            Time-of-day wallpaper and window tint presets
```

### Window management and default workspace

Each application has exactly one window (`WindowId = TabId | "browser"`). `PortfolioDesktop` owns three pieces of state:

- `windows`: `{ open, minimized }` per window id.
- `zOrder`: window ids, frontmost last. Focusing a window moves it to the end; its `z-index` is its index.
- `windowGeometries` (persisted): `left/top/width/height` in percent of the screen, plus `maximized`.

Percent geometry keeps layouts stable across viewport sizes. Every stored or dragged geometry passes through `clampWindowGeometry`, which keeps windows above the Dock, below the menu bar, and readable (`>= 320px` wide / `240px` tall minimums for 4-up tiles). It runs again on viewport resize.

On a first visit without a deep link, `computeWorkspaceLayout(width, height)` chooses an adaptive default:

- **Desktop/laptop/tablet (`> 720px`)**: full-screen three-window workspace filling the space between menu bar and Dock (`About Adrian` top-left, `Work Experience` bottom-left, single-page letter-proportioned `Resume` right). First-time desktop visitors see a brief, understated restore fade (`~0.24s` with `35ms` stagger, no loading bars or bounce); returning visitors and reduced-motion users get instant access. Resizing dynamically updates uncustomized window geometry.
- **Mobile (`<= 720px`)**: single full-screen `About Adrian` window with Dock navigation between apps and a slide-over sidebar drawer.

Returning visitors restore their persisted open/minimized windows, z-order, and geometry. `Window → Reset Workspace` restores the adaptive default layout.

### Integrated browser and framing policy

`BrowserContent.tsx` is bundled directly into the Safari-inspired `LinkedIn — Browser` window (avoiding a startup chunk flash since the browser is open by default on desktop) with back/forward history, refresh, a `28px` Favorites bar, and a validated address bar (`validateBrowserUrl` accepts only `http:` and `https:` URLs and rejects `javascript:`, `data:`, `vbscript:`, `file:`, and malformed addresses). Loading status tracks real iframe `onLoad` events with no synthetic progress bars or timeouts.

Destination handling reflects live HTTP framing headers verified against each target:

- **LinkedIn (`linkedin.com/in/adrian-cardona/`)**: non-embeddable (`HTTP 999`). Renders an explicitly labeled local profile preview (`AC` monogram, verified summary, quick destinations, `Open LinkedIn` action) with no fake posts, metrics, or session claims.
- **Guppty Docs (`adrian-1-cardona.github.io/Guppty/`)**: allows framing; rendered in a sandboxed iframe (`sandbox="allow-scripts allow-same-origin allow-forms"`, `referrerPolicy="no-referrer"`, `loading="lazy"`).
- **Gitex (`gitex.dev`)**: blocks framing (`X-Frame-Options: DENY`, `frame-ancestors 'none'`). Shows the bundled real product snapshot (`gitex-preview.webp`) alongside an external open button.
- **GitHub and other external origins**: blocks framing (`X-Frame-Options: deny`) or untrusted; displays an external-only notice and link.
- **Self-origin (`adriancardona.tech`)**: links back into PortfolioOS windows instead of recursively framing the app.

### Mission Control

Scrolling up over empty wallpaper (or pressing Control+Up Arrow) shows every open window in a grid. Clicking a window brings it to the front; Escape, scrolling down, or clicking the wallpaper exits.

The layout is a pure function, `computeOverviewTransforms(items, screenWidth, screenHeight)`:

1. For `n` windows, use `cols = ceil(sqrt(n))` and `rows = ceil(n / cols)` inside a fixed area that avoids the menu bar and Dock (90% x 74% of the screen).
2. Scale each window to fit 84% of its cell, never above 1.
3. Center the window in its cell. A short last row is centered horizontally, as in macOS.
4. Return a `translate3d(dx, dy, 0) scale(s)` transform from the window's real position to its cell, applied with `transform-origin: 0 0`.

The windows are not re-parented or re-laid out; only a CSS custom property (`--overview-transform`) changes, so the transition runs on the compositor and window state (scroll position, expanded sections) is preserved. Overview state is deliberately not persisted, so a reload never restores into it.

Wheel input is only interpreted when the pointer is over open wallpaper, never over a window, menu, dock, or form field, so normal page and window scrolling is unaffected. Wheel deltas are accumulated with a short reset timer so a single trackpad flick toggles once.

### State, routing, and persistence

- **Routing & History** (`routing.ts`, `PortfolioDesktop.tsx`): the frontmost window's section, selection, and validated browser URL are mirrored to the URL (`/?app=projects&project=gitex`, `/?app=skills`, `/?app=browser&url=...`) with `pushState` outside React state updaters, so links are shareable and Back/Forward (`popstate`) restore cleanly even in React 19 StrictMode.
- **Persistence** (`persistence.ts`): settings, open/minimized windows, z-order, and window geometry are stored under a versioned key. `sanitizePersistedState` validates and deduplicates every field, so corrupted or old data falls back to defaults instead of breaking the page. A layout revision number (`WINDOW_LAYOUT_REVISION = 10`) discards legacy saved geometry once when defaults update.
- **Search index** (`search.ts`): `getSearchIndex()` caches the static portfolio search index across Spotlight and every mounted window toolbar instead of rebuilding it per component instance.
- **GitHub data** (`github.ts`): unauthenticated requests are deduplicated, cached for 30 minutes, revalidated with `ETag`, respect rate-limit reset headers, and fall back to bundled metadata without letting aborted StrictMode cleanup cancel shared requests.

### Animation, shortcuts, and resizing

- Wallpaper parallax and scroll depth are driven by `requestAnimationFrame` writing CSS custom properties directly, so pointer movement does not cause React re-renders. Unoccupied-desktop wheel scrolling integrates cleanly with Mission Control: downward scroll deepens wallpaper parallax (`--desktop-depth`), and upward scroll first unwinds depth back to `0` before triggering Mission Control (`Control+Up` or `wheel < -60`). Loops stop when settled or hidden.
- Window dragging and 8-edge resizing anchor the opposite edge during North/West clamped resizes so bounds clamping never shifts the anchored side, and viewport resizing updates or exits Mission Control cleanly below `720px`.
- Quick shortcuts (`1`–`5`) ignore modifier keys (`Cmd`/`Ctrl`/`Alt`) so browser tab shortcuts remain untouched; all motion respects `prefers-reduced-motion` and an in-app override.
- The 3D intro is `React.lazy`-loaded on demand. Returning visitors, deep links, reduced-motion users, and small touch devices do not fetch Three.js unless requested.

### Accessibility

- Windows are labelled `region` landmarks; the Dock, Menu Bar, toolbar quick search (`role="combobox"` with arrow-key option stepping), integrated browser controls, Mission Control (`Window → Mission Control`, `Control+Up`, Arrow keys, `Enter`/`Space` to focus, `Escape` with focus restoration), and Spotlight (`Command+K`) are keyboard operable. Unmodified `1`–`6` switch windows.
- Below `720px` (and inside narrow desktop/tablet windows under `640px`), the sidebar collapses into a slide-over drawer with a toolbar toggle, `44px` navigation targets on mobile, and a compact Dock.
- The resume is available both as an inline preview image and as a direct PDF link/download.

### Analytics & Telemetry Evaluation

- No client-side tracking scripts, analytics cookies, or browser fingerprinting run on PortfolioOS. Because deployment targets static hosting (`dist/server/index.js`), emitting client-side beacon POSTs to nonexistent endpoints was intentionally avoided to keep production zero-error. Aggregate page/download analytics (visits, resume PDF requests, outbound clicks) are best handled zero-JS at the DNS/CDN edge (e.g., Cloudflare Web Analytics) without collecting visitor PII.

## Engineering decisions and trade-offs

- **Percent geometry over pixels.** Survives viewport changes without migration logic; the cost is rounding when converting drag deltas.
- **Transforms for Mission Control instead of a separate overview view.** Avoids duplicating window content and keeps state intact; the cost is that window contents are scaled rather than re-rendered at a smaller size.
- **Client-side GitHub API.** No server to operate; limited to 60 unauthenticated requests per hour per visitor IP, mitigated by caching and `ETag`.
- **All content in one typed data module.** Search, views, and tests share one source of truth, which makes inconsistencies between sections less likely.

## Verified results

All numbers below were measured on December 23, 2026 on an Apple Silicon Mac against the production build (`dist/`). Lighthouse runs use simulated throttling; these are lab measurements, not field data from real visitors.

### Tests

| Suite | Command | Result |
| --- | --- | --- |
| Lint | `pnpm lint` | Passing |
| Type check | `pnpm typecheck` | Passing |
| Unit and component (Vitest, Testing Library) | `pnpm test` | 33 / 33 passing |
| End-to-end (Playwright, `390x844`–`1920x1080`) | `pnpm exec playwright test e2e/portfolio.spec.ts` | 10 / 10 passing (`10` cross-device skipped per project) |
| Visual regression (Playwright, macOS baselines) | `pnpm exec playwright test e2e/visual.spec.ts` | 5 / 5 passing (`5` cross-device skipped per project) |

The end-to-end suite covers the non-overlapping first-visit four-window workspace, absence of `↗`/`↑` arrow labels, returning-visitor startup-animation skip, integrated browser history/validation/fallbacks, window drag/resize/maximize/minimize-to-Dock/restore, geometry persistence and `Window → Reset Workspace`, Dock keyboard navigation and LinkedIn browser switching, Spotlight search, deep links (including `/?app=skills`) with Back/Forward, Control Center persistence, resume download and SEO metadata, reduced motion, responsive viewports (`390x844`, `768x1024`, `1280x800`, `1440x900`, `1920x1080`) without horizontal overflow or console errors, tablet narrow-window drawer access, mobile menu bar icon sizing on `System Settings`, live product preview assets (`gitex-preview.webp`, `guppty-preview.webp`), and Mission Control (scroll entry, menu bar entry, non-overlapping layout under both standard and reduced motion, click to focus, `Control+Up`, `Escape`, scroll exit, mobile resize exit, and no restore on reload).

Visual regression baselines in `e2e/__screenshots__/` were captured on macOS (`maxDiffPixelRatio: 0.005`). CI runs the functional suite on Linux only, because font rendering differs between operating systems.

### Lighthouse (3 runs per URL, medians)

| Profile and URL | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop `/` | 99 | 96 | 100 | 100 | `866 ms` | `0 ms` | `0` |
| Desktop `/?app=projects` | 99 | 96 | 100 | 100 | `884 ms` | `0 ms` | `0` |
| Mobile `/` | 100 | 100 | 100 | 100 | `1,805 ms` | `5 ms` | `0` |
| Mobile `/?app=projects` | 96 | 100 | 100 | 100 | `2,853 ms` | `13 ms` | `0` |

*Notes*: Desktop runs achieved `0 ms` TBT and `0` CLS on both URLs. Desktop Accessibility scores `96` solely due to WCAG 2.2 `target-size` spacing (`20px` center-to-center) on the compact macOS window traffic lights (`14px` button hit boxes with `6px` spacing to preserve authentic macOS visual spacing; equivalent window actions are available via Menu Bar `File` and `Window` items). During auditing, muted secondary labels in the Experience (`#8e8e93`) and Resume (`#8e8e93`) headers were raised to `#a8a8b0` to clear WCAG AA contrast (`4.5:1`). Mobile `/?app=projects` LCP reflects the post-fetch text paint of the live GitHub push status line.

### Bundle size

| Chunk | Size | Gzip |
| --- | --- | --- |
| Initial JavaScript | `297.79 kB` | `91.08 kB` |
| 3D intro (loaded on demand) | `671.65 kB` | `181.54 kB` |
| CSS | `66.74 kB` | `14.90 kB` |

The wallpaper is served as WebP at `87 kB` (`2560w`) and `20 kB` (`1280w`), down from a `26.2 MB` PNG in the original design export (~99.65% reduction), and initial JS entry size dropped from a `901.70 kB` (`250.59 kB` gzip) baseline to `297.79 kB` (`91.08 kB` gzip, ~67.0% reduction raw / ~63.6% gzip) via Three.js lazy-loading and legacy pruning.

## Development

```bash
pnpm install --frozen-lockfile
pnpm dev                 # Vite dev server
pnpm lint
pnpm typecheck
pnpm test
pnpm build               # Verifies public assets, then builds dist/
pnpm test:e2e            # Builds must exist; serves dist/ on :4173
pnpm exec lhci autorun --config=lighthouserc.desktop.json
pnpm exec lhci autorun --config=lighthouserc.mobile.json
```

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs lint, type check, unit tests, build, the functional Playwright suite, and desktop and mobile Lighthouse with score assertions on pushes and pull requests.

## Known limitations

- **Outdated resume PDF & preview (`public/adrian-cardona-resume.pdf`, `public/assets/adrian-resume-page.webp`).** The bundled resume PDF and preview image match each other cleanly, but their content pre-dates the latest Bailey College metrics (`183` automated tests, 16-site link auditor, JavaScript/REST API media platform) and Gitex static-analysis updates. They are intentionally left untouched pending an approved updated PDF.
- **GitHub API rate limits.** 60 unauthenticated requests per hour per visitor IP; cached data or bundled fallback metadata is shown when the limit is reached.
- **Bailey College migration reconciliation.** Validation and broken-link auditing tools run locally (hosted CI/CD not verified), and complete migration reconciliation awaits a full destination library export.
- **Clean path URLs need a rewrite rule.** `/projects` style paths rely on the hosting fallback; query URLs (`/?app=projects`) work on any static host and are what the app generates.
- **No real-user performance or analytics monitoring.** All performance numbers are lab measurements; edge-level Cloudflare analytics is recommended over client-side tracking scripts.
- **Mission Control is pointer and keyboard only.** It is disabled at `720px` and below, where the mobile layout shows one section at a time.

## Messages assistant (no API keys)

The Messages Dock app opens a movable, resizable conversation window with the same traffic-light controls as the other apps. A real language model runs locally through WebLLM in a dedicated Web Worker, grounded in current portfolio data and recent conversation history. There is no answer lookup table, hosted AI endpoint, API key, or simulated successful reply. The interface labels the assistant as AI rather than Adrian or Apple's iMessage service.

The desktop automatically preloads the model, including its first download (approximately 2 GB), so opening Messages can use an already-warm engine. Model weights and the WebGPU runtime are fetched from WebLLM's configured Hugging Face and MLC hosts and cached by the browser. Questions and replies stay on the device and in memory; no conversation is uploaded or saved by this app. WebGPU, a compatible GPU, sufficient memory/storage, and initial network access are required. Unsupported browsers get an honest explanation and Adrian's email rather than fabricated responses. The local model can make mistakes and is less capable than larger hosted models; it is instructed to acknowledge unknown details and avoid making commitments for Adrian.

The default model is configured in `src/workers/messages.worker.ts`. Generation is cancellable, uses a bounded context, and is kept off the UI thread. The model is preloaded shortly after the desktop opens, then shared across Messages opens to avoid repeated initialization. Reloading or closing the conversation discards its in-memory messages, while browser-managed model caching can persist.
