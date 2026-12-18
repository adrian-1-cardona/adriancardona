# PortfolioOS — Adrian Cardona

Personal software engineering portfolio (`adriancardona.tech`) built as an interactive macOS-inspired desktop operating system (**PortfolioOS**) with React 19, TypeScript, Vite 8, Tailwind CSS v4, Three.js, and GSAP.

---

## Architecture Overview

- **Lazy-Loaded 3D Opening Sequence (`src/App.tsx`, `src/components/MacBookCanvas.tsx`)**
  - First-time desktop visitors experience a procedural 3D Space Black MacBook Pro opening and gliding into the desktop (`stage: "entering" -> "inside"`), skippable immediately on click or any non-modifier keydown.
  - **Code Splitting**: `MacBookCanvas` (`three` + `RoundedBoxGeometry` + `gsap`) is loaded via `React.lazy`. Returning visitors (`localStorage` `hasVisited`), deep-linked arrivals (`/?app=...`), reduced-motion preferences, and narrow touch devices enter the desktop immediately without fetching the 3D bundle until requested via **View 3D MacBook** or **Replay Entrance Animation**.
  - **WebGL Efficiency**: Hardware DPR is capped at `2x` (`4,000,000` desktop / `2,500,000` mobile pixel budget), and `requestAnimationFrame` loops pause automatically on `visibilitychange` when hidden.
- **Dynamic Desktop & Environmental Lighting (`src/lib/environment.ts`, `src/components/PortfolioDesktop.tsx`)**
  - **Time-aware atmosphere**: Automatically selects `Morning`, `Daytime`, `Sunset`, or `Night` subtle glazes, wallpaper filters, and window surface tints based on local time (overridable via Control Center).
  - **Zero-rerender Parallax & Spatial Depth**: Smooth `requestAnimationFrame` interpolation updates `--wp-x` / `--wp-y` cursor parallax (`±6px` / `±4px`) and `--desktop-depth` (`0–1`) when scrolling (`wheel`) over unoccupied desktop space, gently scaling wallpaper depth and subtly receding window elevation without intercepting window scroll, form inputs, or browser zoom gestures (disabled on coarse pointers, hidden tabs, and reduced motion).
- **Window Management & Dock (`src/components/portfolio/PortfolioWindow.tsx`, `MacDock.tsx`, `MenuBar.tsx`)**
  - 8-direction window resizing, toolbar dragging, viewport boundary clamping, maximize/restore, minimize/restore, focus/unfocus styling (including macOS inactive traffic-light dimming), and `localStorage`-persisted window geometry (`src/lib/persistence.ts`).
  - Editorial `About` hierarchy prioritizing Adrian Cardona's name, role, and Cal Poly SLO May 2027 graduation, plus Finder `Projects` showcasing live WebP product previews (`gitex-preview.webp`, `guppty-preview.webp`) and verified Apple Silicon VM benchmarks for **Guppty**.
  - Dock icon magnification driven directly via CSS variables (`--dock-scale`, `--dock-lift`) in `requestAnimationFrame` with zero container layout shift, keyboard arrow navigation, and context menus.
  - Functional Menu Bar menus (`Apple`, `File`, `Edit`, `View`, `Go`, `Window`, `Help`), Wi-Fi connection status (`navigator.onLine` + share link), and Control Center controls.
- **Content, Search, URL Routing & Public GitHub Integration (`src/lib/`)**
  - **URL Sync (`routing.ts`)**: Synchronizes active sections and details (`?app=projects&project=gitex`, `?app=experience`, `/experience`, `#skills/languages`) with History `pushState` and `popstate` Back/Forward navigation.
  - **Ranked Search (`search.ts`, `SpotlightModal.tsx`)**: Indexes apps, projects (**Gitex**, **Guppty**), experience (**Cal Poly Bailey College ~58,000-asset / ~455 GB source collection**, **Cal Poly CSSE Overcooked-AI / Ray RLlib**, FCCC, Extern), individual skills, education, links, and OS commands with token scoring, `<mark>` highlighting, and keyboard navigation.
  - **GitHub API Sync (`github.ts`)**: Unauthenticated client fetch to `https://api.github.com/users/adrian-1-cardona/repos` with request deduplication, 30-minute `localStorage` TTL, conditional `If-None-Match` (`ETag`) `304 Not Modified` revalidation, `x-ratelimit-reset` cooldown awareness, and graceful fallback to verified repository metadata.
  - **Mobile Adaptation**: Viewports `<= 720px` switch to a single-column full-width card layout with a collapsible slide-over navigation drawer (`>= 44px` touch targets) and bottom app dock.

---

## Performance Optimization & Measured Laboratory Results

### Bundle & Asset Optimizations

| Metric | Baseline (Pre-Upgrade) | Final (Production Build) | Reduction |
| --- | --- | --- | --- |
| Primary wallpaper asset | `26.2 MB` (`77fbc64a8de8d359.png`, 3024x1964) | `87 KB` (`wallpaper-dark.webp`) + `20 KB` (`wallpaper-dark-1280.webp`) | **-99.65%** |
| Resume preview image | `382 KB` (`adrian-resume-page.png`) | `223 KB` (`adrian-resume-page.webp`) | **-41.6%** |
| Initial JS entry chunk | `901.70 kB` (`250.59 kB` gzip) | `277.90 kB` (`84.05 kB` gzip) + deferred `672.42 kB` 3D chunk | **-69.2%** initial JS |
| Production CSS bundle | `76.75 kB` baseline -> `86.32 kB` pre-prune | `56.91 kB` (`12.76 kB` gzip) after legacy file removal | **-34.1%** vs pre-prune |
| `public/` & `dist/` total size | ~37+ MB unoptimized assets | `2.3 MB` `public/` · `3.8 MB` `dist/` | Removed ~10+ MB dead assets & 309 unused npm packages |

### Lighthouse CI Laboratory Measurements (3-Run Profiles on Localhost Built `dist/`)

> **Measurement Distinction**: Values below are **controlled laboratory measurements** collected via Lighthouse CI (`@lhci/cli 0.17.0` with headless Google Chrome) against `vite` static `dist/` builds under Lighthouse simulated CPU and network throttling. They are not field **Real-User Monitoring (CrUX / Field Core Web Vitals)** data, which depend on real visitor devices, hardware WebGL acceleration, and CDN latency.

| Profile & Route | Perf | A11y | Best Practices | SEO | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Desktop** `/?app=projects` (direct app entry, 3/3 runs) | **100** | **100** | **100** | **100** | `202–203 ms` | `362–363 ms` | `0 ms` | `0.000` |
| **Desktop** `/index.html` (cold 1st visit w/ 3D boot, 3/3 runs) | **77** | **100** | **100** | **100** | `203–324 ms` | `4,695–4,717 ms` | `25–31 ms` | `0` |
| **Mobile** `/?app=projects` (Moto G simulation, 3/3 runs) | **100** | **100** | **100** | **100** | `753–754 ms` | `1,128–1,129 ms` | `0–31 ms` | `0.000` |
| **Mobile** `/index.html` (Moto G simulation, 3/3 runs) | **100** | **100** | **100** | **100** | `752–754 ms` | `1,127–1,129 ms` | `0–50 ms` | `0.004` |

*Note on Desktop `/index.html` cold LCP*: First-time desktop visits intentionally run the procedural 3D MacBook Pro opening animation before revealing the wallpaper inside `.mac-desktop-shell` (`--entry-opacity: 0 -> 1`). Lighthouse therefore attributes LCP to the post-animation wallpaper transition (~4.7 s simulated), whereas TBT remains low (`25–31 ms`), CLS is `0`, and subsequent loads/deep links (`/?app=...`) reach `362–363 ms` LCP and `100` Performance.

---

## Development & Verification Scripts

```bash
pnpm install --frozen-lockfile
pnpm dev             # Local Vite dev server on :8443
pnpm lint            # ESLint (TypeScript + React 19 hooks rules)
pnpm typecheck       # tsc --noEmit
pnpm test            # Vitest + React Testing Library unit/component suite (20 tests)
pnpm build           # Verify public assets + Vite production build into dist/
pnpm test:e2e        # Playwright Desktop (1440x900) & Mobile (390x844) E2E + visual suite
pnpm exec lhci autorun --config=lighthouserc.desktop.json
pnpm exec lhci autorun --config=lighthouserc.mobile.json
```

CI runs automatically in [.github/workflows/ci.yml](.github/workflows/ci.yml) on pushes and pull requests (`main` / `feat/**`). Note: Playwright visual regression snapshots in `e2e/__screenshots__/` are macOS baselines; CI executes functional end-to-end assertions (`e2e/portfolio.spec.ts`) on Ubuntu Linux to prevent cross-OS font subpixel false failures alongside Desktop & Mobile Lighthouse CI.

---

## Remaining Limitations

- **Client-side GitHub API rate limits**: Unauthenticated requests to `api.github.com` are limited to 60 requests/hour per visitor IP. Conditional `ETag` `304` checks minimize quota burn, and cached/static verified metadata fallback handles `403`/`429` cleanly, though live updates cannot exceed public API limits without a server proxy.
- **Static SPA path hosting requirement**: Clean path URLs (`/projects`, `/experience`) are supported via Cloudflare Worker fallback (`dist/server/index.js`) and client parser fallback; pure static CDNs without rewrite support should prefer query URLs (`/?app=projects`), which the URL builder emits cleanly.
- **No field CrUX telemetry yet**: Performance validation is currently laboratory-verified; post-deploy real-user Web Vitals monitoring would complement Lighthouse CI.
