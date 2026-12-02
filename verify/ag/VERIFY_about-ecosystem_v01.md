# VERIFY_about-ecosystem_v01.md

- **Branch**: `ag/theme-about-ecosystem-v01`
- **Design Source (L5)**: `design/theme/about-ecosystem/X/X/L5/v01/L5_about-ecosystem_v01_施工对齐稿.md` + `design/theme/batch3/PATCH-BATCH3-APPROVAL_v01.md`
- **Variant Policy**: `NO_VARIANT`
- **Drive Sync**: `DRIVE_SYNCED: yes` (`DRIVE_BATCH3_SYNC_DONE=14`, including `SHA256SUMS.txt` and patched `Node 03` L4/L5 spec)

## 1. Delivered Scope (Shopline OS 3.0)
- `web/templates/page.about.json`
- `web/sections/sv-about-curation-hero/sv-about-curation-hero.html`
- `web/sections/sv-about-seam-flow/sv-about-seam-flow.html`
- `web/public/sv-about/sv-about.css` (token-only `var(--sv-*)`, zero bare hex, medium narrative tier)
- `web/public/sv-about/sv-about.js` (pure DOM + `textContent`, zero HTML-string concatenation)
- `links/LINKS.md` (`LINK|about-seam-flow|page|public/sv-driver/fx/page/profiles/about-seam-flow.v1.json|DEFERRED|sfx-about-flow|...`)
- `deferred/sfx-about-flow/PROPOSAL.md`
- `web/i18n/en.json` + 8 `web/i18n/*.schema.json` (`sv_about_eco.*`)

## 2. L5@v01 & PATCH-BATCH3-APPROVAL Verification
- **5-Step Corporate Roadmap Retired**: Zero references to `Space Tech`, `Space Capital`, or `Space Life`.
- **Origin-to-Door Seam Flow (`SFX-4`) Reserved Slot**:
  - Three verifiable nodes rendered in SSR `r1` warm-paper static diagram (`CLS = 0.000`): `Node 01 · Origin Small-Batch (1=A Inner Pack)`, `Node 02 · Dongguan Hub Batch Check & English/EN-FR Over-Sticker`, `Node 03 · One-Box DDP Consolidated Parcel` (zero `Space Express`).
  - Schema exposes `fx_seam_flow_enabled` (default `false`), `fx_seam_flow_config_url` (default `/public/sv-driver/fx/page/profiles/about-seam-flow.v1.json`), and `fx_seam_flow_fallback_poster`.
  - DOM outputs `[data-sv-fx="sfx-4-seam-flow"]` with `3000ms` timeout silent fallback and `?sv_motion=off` / `prefers-reduced-motion` static lock.
- **Weak `r3` Craft Box Stage (`prod_scene_choco_v01`)**:
  - `S0` warm-studio `choco-poster.png` loads with `fetchpriority="high"`, no `loading="lazy"`, `4:3` aspect-ratio container.
  - On-demand elevation calls `SpaceVanta.models.scene.mountHot(host, 'sku_handmade_filled_choco', { timeoutMs: 3000 })` with `3000ms` silent fallback to `S0` poster.
  - `/en-ca/` and May–Sep warm season lock stage pill to `Craft Box Archive Showcase` without edible checkout exposure.
- **Compliance Wording & Structured Data**:
  - Supplier-provided third-party lab dossiers (CNAS / ISO 17025 / SGS / PONY) reviewed & archived on file by `Space Vanta`; zero self-testing claims.
  - Dual-channel payment settlement disclosure (sole direct operator `Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.`, USCC `91441900MAD1567G0A`; Stripe card settlement via non-operating `CHINA SHIPPING GROUPS LIMITED`, Hong Kong BRN `71506605`; zero `Sold by`).
  - `AboutPage` + `Organization` + `BreadcrumbList` JSON-LD verified valid JSON.

## 3. Headless Playwright Verification (`1440x900` / `375x812`)
- **Desktop `1440x900` (US + `?sv_test_3d_timeout=1`)**: `scrollWidth === 1440`, 1 H1, 3 seam nodes, `data-sv-fx-state="r1-static"`, weak 3D click cleanly falls back to `S0` poster (`data-sv-model-state="cold"`), `0` page errors.
- **Mobile `375x812` (`/en-ca/pages/about`)**: `scrollWidth === 375`, `data-sv-showcase-lock="ca-nonfood"`, `Craft Box Archive Showcase` active, market links prefixed `/en-ca/`, `0` page errors.
- **Warm Season + `?sv_motion=off`**: `data-sv-showcase-lock="warm-season"`, `data-sv-motion="off"`, `0` page errors.

## 4. Gate Status
- `STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-about-ecosystem-v01`: **PASS**
- Pushed to GitHub (`origin/ag/theme-about-ecosystem-v01`), intentionally unmerged pending unified integration & live testing.
