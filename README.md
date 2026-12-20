# PortfolioOS — Adrian Cardona

Source for [adriancardona.tech](https://adriancardona.tech), my software engineering portfolio. It is presented as a small macOS-style desktop: each section (About, Experience, Projects, Skills, Resume) is a window you can open, move, resize, minimize, and arrange.

Built with React 19, TypeScript, Vite 8, and Tailwind CSS v4. Three.js and GSAP are used only for the optional 3D intro, which is loaded on demand.

## Architecture

```
src/
  App.tsx                     Boot flow: optional 3D intro, then the desktop
  components/
    PortfolioDesktop.tsx      Window state, z-order, routing, Mission Control, global shortcuts
    MacBookCanvas.tsx         Lazy-loaded Three.js intro (separate chunk)
    portfolio/
      PortfolioWindow.tsx     One window: drag, 8-edge resize, maximize, minimize, toolbar search
      Views.tsx               Section content (About, Experience, Projects, Skills, Resume)
      MacDock.tsx, MenuBar.tsx, SpotlightModal.tsx
  data/portfolioOsData.ts     All professional content in one typed module
  lib/
    persistence.ts            Versioned, validated localStorage state
    routing.ts                URL <-> route state (shareable links, Back/Forward)
    search.ts                 Spotlight index and ranking
    missionControl.ts         Overview grid layout (pure function)
    github.ts                 Public GitHub API client with caching and fallback
    environment.ts            Time-of-day wallpaper and window tint presets
```

### Window management

Each section has exactly one window, like one window per macOS app. `PortfolioDesktop` owns three pieces of state:

- `windows`: `{ open, minimized }` per section.
- `zOrder`: section ids, frontmost last. Focusing a window moves it to the end; its `z-index` is its index.
- `windowGeometries` (persisted): `left/top/width/height` in percent of the screen, plus `maximized`.

Percent geometry keeps layouts stable across viewport sizes. Every stored or dragged geometry passes through `clampWindowGeometry`, which keeps the window above the Dock, below the menu bar, and at least 360px in each dimension. It runs again on viewport resize.

Only About opens on first load; About is centered and the other windows open in a small cascade from it, so a newly opened window never covers another exactly.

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

- **Routing** (`routing.ts`): the front window's section and selection are mirrored to the URL (`/?app=projects&project=gitex`) with `pushState`, so links are shareable and browser Back/Forward work. `popstate` reopens the matching window.
- **Persistence** (`persistence.ts`): settings and window geometry are stored under a versioned key. `sanitizePersistedState` validates every field, so corrupted or old data falls back to defaults instead of breaking the page. A layout revision number discards saved geometry once when the default layout changes.
- **GitHub data** (`github.ts`): unauthenticated requests are deduplicated, cached for 30 minutes, revalidated with `ETag`, respect rate-limit reset headers, and fall back to bundled metadata on failure.

### Animation and rendering

- Wallpaper parallax and scroll depth are driven by `requestAnimationFrame` writing CSS custom properties directly, so pointer movement does not cause React re-renders. Loops stop when settled or when the tab is hidden.
- All motion respects `prefers-reduced-motion` and an in-app override; with reduced motion, Mission Control switches instantly.
- The 3D intro is `React.lazy`-loaded. Returning visitors, deep links, reduced-motion users, and small touch devices never download it unless they ask for it.

### Accessibility

- Windows are labelled regions; the Dock, menu bar, and Spotlight are fully keyboard operable (Arrow keys in the Dock, Command+K for Spotlight, 1–5 to switch sections).
- Below 720px the desktop becomes a single-column layout with a navigation drawer and 44px touch targets.
- The resume is available as a regular PDF link and download, not only as an image preview.

## Engineering decisions and trade-offs

- **Percent geometry over pixels.** Survives viewport changes without migration logic; the cost is rounding when converting drag deltas.
- **Transforms for Mission Control instead of a separate overview view.** Avoids duplicating window content and keeps state intact; the cost is that window contents are scaled rather than re-rendered at a smaller size.
- **Client-side GitHub API.** No server to operate; limited to 60 unauthenticated requests per hour per visitor IP, mitigated by caching and `ETag`.
- **All content in one typed data module.** Search, views, and tests share one source of truth, which makes inconsistencies between sections less likely.

## Verified results

All numbers below were measured on December 20, 2026 on an Apple Silicon Mac against the production build (`dist/`). Lighthouse runs use simulated throttling; these are lab measurements, not field data from real visitors.

### Tests

| Suite | Command | Result |
| --- | --- | --- |
| Lint | `pnpm lint` | Passing |
| Type check | `pnpm typecheck` | Passing |
| Unit and component (Vitest, Testing Library) | `pnpm test` | 28 / 28 passing |
| End-to-end and visual regression (Playwright, desktop 1440x900 and mobile 390x844) | `pnpm test:e2e` | 14 / 14 passing |

The end-to-end suite covers window drag, resize, maximize, minimize to Dock and restore, focus, geometry persistence across reload, Dock keyboard navigation, Spotlight search, deep links with Back/Forward, Control Center persistence, resume download and SEO metadata, reduced motion, mobile layout without horizontal overflow, and Mission Control (scroll entry, non-overlapping layout, click to focus, Control+Up, Escape, scroll exit, and no restore on reload). Playwright reports tests that belong to the other form factor as skipped.

Visual regression baselines in `e2e/__screenshots__/` were captured on macOS. CI runs the functional suite on Linux only, because font rendering differs between operating systems.

### Lighthouse (3 runs per URL, medians unless noted)

| Profile and URL | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop `/` | 100 | 100 | 100 | 100 | 0.20 s | 0 ms | 0 |
| Desktop `/?app=projects` | 100 | 100 | 100 | 100 | 0.70 s | 0 ms | 0 |
| Mobile `/` | 100 | 100 | 100 | 100 | 1.73 s | 17 ms | 0 |
| Mobile `/?app=projects` | 96 | 100 | 100 | 100 | 2.86 s | 33 ms | 0 |

One of the three desktop `/` runs was an outlier (performance 66, 1.48 s TBT) on a cold browser start; the other two matched the table.

The mobile Projects LCP is caused by the "Latest public GitHub push" status line, whose text is replaced when the live GitHub API responds. The page content itself renders at about 0.3 s. The same measurement before the most recent changes was 95 / 2.93 s, so this is not a regression.

### Bundle size

| Chunk | Size | Gzip |
| --- | --- | --- |
| Initial JavaScript | 279.2 kB | 85.6 kB |
| 3D intro (loaded on demand) | 671.7 kB | 181.5 kB |
| CSS | 56.6 kB | 13.0 kB |

Mission Control and the latest content changes added 0.74 kB gzip to the initial JavaScript. The wallpaper is served as WebP at 87 kB (2560w) and 20 kB (1280w), down from a 26.2 MB PNG in the original design export.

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

- **GitHub API rate limits.** 60 unauthenticated requests per hour per visitor IP; cached data or bundled fallback metadata is shown when the limit is reached.
- **Clean path URLs need a rewrite rule.** `/projects` style paths rely on the hosting fallback; query URLs (`/?app=projects`) work on any static host and are what the app generates.
- **No real-user performance monitoring.** All performance numbers are lab measurements.
- **Mission Control is pointer and keyboard only.** It is disabled at 720px and below, where the mobile layout shows one section at a time.
