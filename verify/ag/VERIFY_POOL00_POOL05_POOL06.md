# Verification Report — POOL-00 + POOL-05 + POOL-06 (`L5@v01`)

- **Branch**: `ag/pool00-05-06-layout`
- **Role**: `antigravity` (`ag/`)
- **L5 Immutable Baselines**:
  - `sv-theme/global-foundation/A/X/L5@v01` (POOL-00 · Option A scope approved)
  - `sv-theme/homepage/A/X/L5@v01` (POOL-05)
  - `sv-theme/bundle-page/A/X/L5@v01` (POOL-06)
- **External Review Status**: `EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`
- **Theme Archive**: `spacevanta-theme-v1-2-9.zip` (`1,167` files, `5.36 MB`, SHA-256 `913524a9621d5c5d889a44001ead29336fe9de4a7d277190dbd0f243a0cd3005`, Drive ID `19cKFlqqp-Dlfol_mkDxWmPCYqmU7wOVM`)
- **Verification Harness**: Local headless Chromium (T04) against `127.0.0.1` compiled from `v1-2-9-build` templates and assets; Desktop `1440x900` and Mobile `375x812`; visual pixel inspection completed on all desktop and mobile captures.
- **Scope Exclusions Verified**:
  - Zero edits to `design/`, `workers/`, `contracts/`, `protected-data.json`, `/checkout*` (`LOCK-Z0`), or `POOL-01` header/footer sections.

---

## 1. POOL-00 Global Foundation Engine (`PALETTE v1.3.0` + `sv-layout.css` + V-A Option A)

| Check | Target | Measured Result | Verdict |
| :--- | :--- | :--- | :--- |
| `--svd-paper` / `body` background | `rgb(247, 241, 231)` (warm linen paper) | `rgb(247, 241, 231)` | PASS |
| `--svd-paper-subtle` / `--svd-surface-warm` | `rgb(237, 229, 216)` / `rgb(250, 245, 236)` | `rgb(237, 229, 216)` / `rgb(250, 245, 236)` | PASS |
| V-A 4 soft-FX tokens + `REGISTRY.json` | 4 `--sv-fx-*` tokens + 14 registered effects | Verified (`--sv-fx-seam-grad` computed linear-gradient; `REGISTRY.json` valid JSON, 14 entries) | PASS |
| Theme setting override sync | Clean legacy warm-paper/link defaults in `theme.config.json` & `theme.schema.json` | Zero legacy `#FBF7F0` or `#F3EFE8`; light schemes ink links; `scheme-4` warm ivory | PASS |
| Standard link specificity protection | `:where([data-sv-domain]) a` ink + underline; button CTAs preserved | Standard link `rgb(37, 35, 33)` + `underline`; `.sv-he-btn-primary` `rgb(247, 241, 231)` on `rgb(37, 35, 33)` | PASS |
| Zero bare hex outside `dna.css` | `STRICT_HEX=1` = 0 hits | 0 hits across all new/modified CSS & HTML | PASS |
| `?sv_season=off` E2 lock | Locks `data-sv-season="off"`, E0 base unchanged | `data-sv-season="off"`, `bodyBg = rgb(247, 241, 231)` | PASS |

---

## 2. POOL-05 Homepage 5-Band Editorial (`ORD-02`)

| Check | Target | Measured Result | Verdict |
| :--- | :--- | :--- | :--- |
| 5-Band sequence (`templates/index.json`) | `home-hero` -> `home-bridge` -> `home-fusion` -> `home-craft-band` -> `home-custom-entry` | Exact 5 bands rendered; legacy 5-step vision diagram removed | PASS |
| Unique H1 | Exactly 1 H1 | `1` — `"Thoughtful daily rituals, packed in one box."` | PASS |
| Hero image priority | `fetchpriority="high"`, no lazy load | `fetchpriority="high"`, `loading=null`, 4000K real studio WebP | PASS |
| Gunmetal craft band metal ratio | `<= 14%` of page height | **`9.69%`** (`319px / 3292px`) with `1.5px var(--sv-fx-seam-grad)` top hairline | PASS |
| Pure-white container count | `0` | **`0`** | PASS |
| 3-Scene switcher INP | `<= 200ms` | **`66.6ms`** (`scene-30cm-coffee` -> `scene-14day-morning`) | PASS |
| Tri-locale routing | `/en-ca/` Month-1 note; `/en-gb/` VAT & duties copy | `/en-ca/` CA Month-1 Pool 4+5 note visible; `/en-gb/` VAT & duties copy active | PASS |
| Route parity (`/pages/mto` & `/pages/made-to-order`) | Both routes resolve cleanly | `templates/page.made-to-order.json` added + canonical alias in `sv-dna-head.html` | PASS |
| Forbidden copy scrub (`HK$`, `Sold by`, `SpaceVanta Limited`) | `0` hits | `0` hits | PASS |
| Desktop `1440x900` & Mobile `375x812` overflow & errors | `0px` overflow, `0` page errors | `0px` overflow on both viewports, `0` page errors, `0` console errors | PASS |

---

## 3. POOL-06 Bundle 65/35 Sticky Dual-Column Workbench (`ORD-03`)

| Check | Target | Measured Result | Verdict |
| :--- | :--- | :--- | :--- |
| Unique H1 & zero `routine.routine.` typo | Exactly 1 H1 | `1` — `"Build Your Everyday Box in Under Two Minutes."` | PASS |
| Zero `forbidden_ui_strings` in DOM `innerText` | `0` hits (`ASSIGNED BUNDLE POOL`, `6-BAY TRAY`, `No 3D Required`, `P1-01`, `P1-02`, `squeeze honey`, `routine.routine.`, `HK$`) | **`0` hits** | PASS |
| 5 human-readable pools | `Coffee & Tea`, `Quick Breakfasts`, `Clean Snacks`, `Bar & Tabletop`, `Custom Gifts (7-Day)` | Exact 5 tabs rendered; 9 warm-ivory cards in Pool 1 (`Lab-Verified` sage badges, 0 broken images) | PASS |
| Pure-frontend dietary filter INP | `<= 200ms` | **`43.1ms`** (`0g Added Sugar` toggle) | PASS |
| Pool 5 transparent 7-day notice | Persistent notice when switching to `Custom Gifts (7-Day)` | Visible with exact 7-day craft & split/combine shipping notice | PASS |
| Canada `/en-ca/pages/bundles` Month-1 gate | Lock Pools 1–3; open Pools 4–5 only; show gate notice | 3 pantry tabs disabled (`Soon in CA`), default `pool_4`, starter slots `P4-01`, `P4-02`, `P5-01`, CA notice visible | PASS |
| Default 2D 6-slot tray + G-0 Read-Only Lab Card | `activeWebGL === 0` before toggle; `llmCallsCount === 0` | `0` canvases on initial load; clicking Slot 01 opens `CNAS-2026-P101` card with **`llmCallsCount === 0`** | PASS |
| On-demand 3D + 3000ms hard abort silent fallback | Hard timeout aborts cleanly to warm-paper studio poster, `0` page errors | `fallback3d: true`, `fallbackReason: "resource_timeout"`, `fallbackVisible: true`, `fallbackImgOk: true`, `canvasCount: 0`, `CLS: 0.0194`, `0` page errors | PASS |
| Z1 checkout zone zero animation | `animationDuration: 0s`, `transitionDuration: 0s` | Verified (`0s` / `0s`) | PASS |
| Z1 triple-click idempotency lock | 3 rapid clicks dispatch exactly once | **`cartDispatchCount === 1`** after 3 rapid clicks | PASS |
| Out-of-bounds `<3` inline warm nudge + Undo | `<= 200ms` nudge, Undo restores count & clears nudge | **`43.5ms`** warm nudge; Undo restores `count = 3` and clears nudge | PASS |
| Pure-white containers & Mobile `375x812` drawer | `0` pure-white containers; `0px` overflow; sticky bottom bar + 6-slot drawer | **`0`** pure-white containers; `0px` overflow (`375/375`); sticky bar (`3/6 Selected · 5% Off`) opens drawer cleanly; `0` page errors | PASS |

---

## 4. Visual Pixel Audit & Fixes Applied Before Packaging
1. **Card image 404 elimination**: Visual capture caught unverified remote `textureThumbUrl` fallback on `P1-05R`, `P1-07`, and `P4-01`. Patched `resolveCardPhoto()` and added `onerror` fallback in `web/public/sv-bundle/sv-bundle-pool06.js` so all 45 SKU cards and slot thumbnails render crisp 4000K warm editorial photos with zero broken images.
2. **Mobile 375px eyebrow flow**: Visual capture caught `inline-flex` eyebrow wrapping around `<span translate="no">` brand terms on 375px viewports. Switched `.sv-he-eyebrow` and `.sv-b6-eyebrow` to `display: block` with inline-block leading seam bar; re-verified crisp typography on 375px captures.
3. **Undo nudge reset**: Added `setNudge('')` on Undo restore so out-of-bounds notice clears immediately once slot count returns to `>= 3`.
