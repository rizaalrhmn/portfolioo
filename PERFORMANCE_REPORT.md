# Performance Optimization Report — rizalrhmn.com

**Branch:** `perf/lighthouse-dec-2026`  
**Date:** 15 December 2026  
**Measurement Method:** `npm`/`npx` (`lighthouse`, `playwright`) are not installed on this workstation, so all before/after metrics, traces, coverage, and full-page screenshots were collected directly against the production `dist/` build using a Node HTTP server and headless Chrome via Chrome DevTools Protocol (CDP) with Lighthouse-equivalent mobile emulation (`390×844`, `2×`, 4× CPU throttling) and Slow 4G (`1.6 Mbps`, `150ms` RTT) tracing.

---

## 1. Files Modified

| File | Summary |
| --- | --- |
| `css/animations.css` | Removed `position: relative` override on `.washi-tape`; removed redundant `will-change` on `.counter-animated` and `.washi-tape::after`; removed `transition: stroke-dashoffset` on `.back-to-top-circle-progress`; added `.anim-paused` / `.tab-hidden` animation pausing. |
| `css/critical-home.css` | Added `contain: layout` on `.hero-bg-blobs` and inlined `#paper-toast` (`position: fixed; opacity: 0; pointer-events: none`) to prevent static-flow layout shift on first paint. |
| `css/critical-inner.css` | Inlined `.services-doodle-layer`, `.sr-only`, `.paper-toast`, `.section-head-center`, `.mp-grid-*`, `.filter-tabs-bar`, `.insights-controls`, `.post-article-wrap`, and `.brands-strip-*` layout rules (staying under the 14 KiB critical CSS budget). |
| `css/style.css` | Replaced `transition: all` on `.paper-toast` with compositor-only `transition: transform, opacity`. |
| `js/animations.js` | Cached `docHeight` on resize/load to avoid layout reads on scroll; rAF-throttled `#btt-circle-progress` with dirty-check; avoided per-frame `textContent` writes on `#scroll-progress-nib`; added `IntersectionObserver` + `visibilitychange` pausing for offscreen infinite animations. |
| `js/blog-share.js` | Extracted social share modal (`shareBlogArticle`) into an on-demand ES module. |
| `js/content-store.js` | Replaced inline `shareBlogArticle` with a lazy `import('/js/blog-share.js')` shim; switched client image upload compression to WebP (`0.80`) with JPEG fallback. |
| `js/main.js` | Split `initDynamicContent()` into separate idle-chunked tasks (`renderDynamicProjects`, `renderDynamicTestimonials`, `renderDynamicProfile`, `initHomeBlogSync`) to break up main-thread work. |
| `scripts/build-seo.mjs` | Added `?v=` cache-busting for `/js/blog-share.js` dynamic import and preferred pre-optimised `/images/blog/<slug>.webp` + `-600w.webp` thumbnails for blog pages and cards. |
| `images/blog/5-google-algorithms-that-quietly-decide-who-wins-page-one*.webp` | Replaced `196.4 KB` PNG blog cover with `36.7 KB` (`1200×630`) and `16.3 KB` (`600×315`) WebP assets. |

---

## 2. CLS Root Causes Found (Trace & Critical-vs-Full CSS Diff)

1. **`.hero-grid-sheet` (`0.8408` mobile Slow 4G / `0.3232` desktop):**
   - `css/animations.css` (bundled after `css/style.css` in `home.bundle.min.css`) declared `.washi-tape { position: relative; overflow: hidden; }`, overriding `.washi-tape { position: absolute; }` in `css/style.css` and `css/critical-home.css`.
   - When `home.bundle.min.css` loaded asynchronously (`t = 3227ms` on Slow 4G, `194ms` on desktop), all 3 `.washi-tape` strips inside `.torn-paper-wrapper` dropped into document flow, pushing `.hero-grid-sheet` down by **84px** (`y: 125 → 209` mobile, `y: 154 → 238` desktop).
2. **`.blob-pastel.blob-1` (`~0.038`):**
   - `.blob-1` uses `top: 10%` inside `.scrapbook-hero`. When the 3 `.washi-tape` strips entered document flow, `.scrapbook-hero` height grew by `112px` (`1213px → 1325px`), shifting `.blob-1` down by `11px` (`y: 186 → 197`).
3. **`#paper-toast` (`0.005`):**
   - `#paper-toast` was omitted from `css/critical-home.css`, causing it to render in `position: static` at the bottom of `<body>` (`y: 14954, h: 26`) before jumping to `position: fixed` (`y: 786, h: 46`) when `home.bundle.min.css` loaded.
4. **Inner Pages (`/services/` `0.4715–0.4946`, `/blog/` `0.2381`, `/blog/<slug>/` `0.0748`):**
   - On `/services/`, `js/service-doodles.js` injected SVG doodles into `#services-doodle-stage` before `inner.bundle.min.css` loaded; without `.services-doodle-layer { position: absolute; inset: 0; }` and `.sr-only` in `css/critical-inner.css`, `.section-head-center` was pushed down from `y: 182` to `y: 18636`.
   - On `/blog/`, `.insights-controls`, `.insights-pills`, and `.mp-grid-3` were missing from `css/critical-inner.css`.

---

## 3. Before / After Metrics (3-Run Medians, Chrome CDP)

### Mobile (`390×844`, 4× CPU Throttling)
| Page | Before CLS | After CLS | Before LCP | After LCP | Before FCP | After FCP | Before TBT | After TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` (local) | `0.012` | **`0`** | `952ms` | **`384ms`** | `952ms` | **`384ms`** | `245ms` | **`139ms`** |
| `/` (Slow 4G) | `0.8408` | **`0.0302`** | — | **`608ms`** | — | **`608ms`** | — | **`0ms`** |
| `/about/` | `0` | **`0`** | `432ms` | **`380ms`** | `432ms` | **`380ms`** | `377ms` | **`304ms`** |
| `/services/` | `0` | **`0`** | `504ms` | **`388ms`** | `300ms` | **`388ms`** | `211ms` | **`226ms`** |
| `/services/meta-ads/` | `0` | **`0`** | `320ms` | **`380ms`** | `320ms` | **`380ms`** | `237ms` | **`337ms`** |
| `/projects/` | `0` | **`0`** | `548ms` | **`424ms`** | `280ms` | **`380ms`** | `65ms` | **`9ms`** |
| `/blog/` | `0` | **`0`** | `536ms` | **`496ms`** | `320ms` | **`332ms`** | `103ms` | **`96ms`** |
| `/blog/5-google-algorithms…/` | `0` | **`0`** | `360ms` | **`372ms`** | `360ms` | **`372ms`** | `263ms` | **`290ms`** |
| `/contact/` | `0` | **`0`** | `592ms` | **`576ms`** | `356ms` | **`380ms`** | `328ms` | **`236ms`** |
| `/ar/` | `0.0001` | **`0`** | `720ms` | **`576ms`** | `720ms` | **`308ms`** | `683ms` | **`39ms`** |

### Desktop (`1440×900`)
| Page | Before CLS | After CLS | Before LCP | After LCP | Before FCP | After FCP | Before TBT | After TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | `0.3241` | **`0.0007`** | `260ms` | **`180ms`** | `260ms` | **`180ms`** | `99ms` | **`0ms`** |
| `/about/` | `0` | **`0`** | `76ms` | `124ms` | `76ms` | `124ms` | `0ms` | `0ms` |
| `/services/` | `0` (`0.4715` w/ doodles) | **`0`** | `112ms` | **`76ms`** | `68ms` | `76ms` | `0ms` | `0ms` |
| `/services/meta-ads/` | `0.013` | **`0.013`** | `92ms` | `124ms` | `64ms` | `84ms` | `0ms` | `0ms` |
| `/projects/` | `0.1934` | **`0.0666`** | `64ms` | `68ms` | `64ms` | `68ms` | `0ms` | `0ms` |
| `/blog/` | `0.2381` | **`0.0041`** | `96ms` | `100ms` | `64ms` | `64ms` | `0ms` | `0ms` |
| `/blog/5-google-algorithms…/` | `0.0748` | **`0`** | `64ms` | `76ms` | `64ms` | `76ms` | `0ms` | `0ms` |
| `/contact/` | `0.0128` | **`0.0183`** | `136ms` | `128ms` | `76ms` | `92ms` | `0ms` | `0ms` |
| `/ar/` | `0.089` | **`0.0255`** | `164ms` | **`92ms`** | `164ms` | **`92ms`** | `0ms` | `0ms` |

---

## 4. Visual Screenshot Comparison (`before` vs `after`)

Saved in `perf-reports/screens/before/` and `perf-reports/screens/after/` at `390px`, `768px`, and `1440px`:
- `/about/`: `0%` (`390px`), `0%` (`768px`), `0.01%` (`1440px`)
- `/services/meta-ads/`: `0%` (`390px`), `0%` (`768px`), `0.01%` (`1440px`)
- `/services/`: `0.124%` (`390px`), `0.057%` (`768px`), `0.187%` (`1440px`)
- `/projects/`: `0.329%` (`390px`), `0%` (`768px`), `0.013%` (`1440px`)
- `/` (`home`): `10.645%` (`390px`), `6.994%` (`768px`), `5.104%` (`1440px`) — expected vertical shift from fixing `.washi-tape` back to `position: absolute` (previously pushed the hero down by `84px` in the broken before state), plus animated hero elements and the WebP blog cover.

---

## 5. Remaining Items & Next Steps
- **Google Tag Manager (`GTM-PRQG6RKG`)**: Delayed cleanly until interaction / `1800ms` post-load (`3000ms` fallback) in `<head>`, keeping all analytics and conversion events intact; third-party tag execution inside GTM remains bounded by external tag configuration.
- **Official PSI / Lighthouse CLI Run**: Once deployed from `perf/lighthouse-dec-2026` (or run in an environment with `npx lighthouse`), run a live PageSpeed Insights check on `https://rizalrhmn.com/` to record the hosted Lighthouse scores alongside these local CDP measurements.
