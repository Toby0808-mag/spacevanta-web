# Verification Report · global-footer (L5@v01 · B0 Baseline · NO_VARIANT)

- **Branch:** `ag/global-footer-L5v01`
- **Variant Policy:** **`NO_VARIANT` (hard locked — zero V1/V2 variant requests or runs submitted)**
- **L5 Source of Truth:** `L5_global-footer_v01_手册.md` + `AGENT_ASSET_REGISTRY_global-footer.md` + `PALETTE v1.2.1`
- **Scope:**
  - `web/sections/sv-global-footer/sv-global-footer.html` + `snippets/footer-nav-columns.html` + `snippets/footer-payment-badges.html`
  - `web/public/sv-global-footer/sv-global-footer.css` + `sv-global-footer.js`
  - `web/locales/en.json` (`theme.footer.*`)
  - `links/LINKS.md` + `deferred/def-site-routes-01/PROPOSAL.md`

## 1. Playwright Chromium Runtime Verification (`1440×900` & `375×812`)

| ID | Criterion | Measured Result | Status |
| :--- | :--- | :--- | :---: |
| **V-01** | 4 Balanced Columns & Single SSR DOM SEO | `cols: 4`, `navLinks: 20` (4 × 5, 0 orphan/duplicate), `jsonLdCount: 1` (`Organization + ContactPoint`) | **PASS** |
| **V-02** | Mobile 375px Accordion & Zero Overflow | `scrollWidth === 375`, `detailsCount: 4`, `defaultOpenCount: 0`, `navLinksInDom: 20` (100% SSR DOM), `summaryHeightPx: 48`, `supportBtnHeightsPx: [44, 44]`, `footerPadBottomPx: 64` (`+ safe-area`) | **PASS** |
| **V-03** | Shared Market Drawer & Focus Restoration | `dupDrawerInFooter: 0`, `v03_shared_drawer_open: true` (delegated via `SVRootPortal`), 0 flag emoji, `Escape` returns focus to exact footer trigger (`true`) | **PASS** |
| **V-04** | Market Fallback, Stripe & Brand Lock | `marketBtnText: "HK · HKD · English"`, Stripe + 7 monochrome linear card orgs (`paymentBadges: 8`), `brandLockedCount: 3` (`Space Vanta` `translate="no" class="notranslate"`), `newsletterForms: 0` | **PASS** |
| **V-05** | 3s Timeout, L5 No-JS & Console | 3s silent fallback on `market-festival` / market plugin; native `<details>` + 20 `<a>` + `mailto:` functional without JS; `console_errors: 0` | **PASS** |
| **V-06** | PALETTE v1.2.1 & Lowest Compatible Tier | `STRICT_HEX=1` 0 raw hex, `alpha = 0%` (`--sv-paper-subtle` main surface), 0 seam blue link text, `canvasOrVideoCount: 0`, 0 Hot / 0 GLB | **PASS** |
| **V-07** | G-0 Clearance & Six Kill-Switches | Desktop Band 3 `padding-right: 128px` (`>= 120px`); Mobile `padding-bottom: 64px + safe-area`; `?sv_season=off&sv_motion=off&sv_agent=off` → `seasonAttr: "off"`, `motionAttr: "off"`, `g0Hidden: true` | **PASS** |
| **V-08** | Paths, Links, `NO_VARIANT` & Checkout | `paths_check.py` PASS, `links_check.py` PASS (`shipping-intelligence`/`mto-status`/`market-festival` = `LINKED`, 20 routes = `DEFERRED`), 0 variant requests (`NO_VARIANT`), Checkout untouched | **PASS** |
| **V-09** | Shopline Sline & Pre-Final Delivery | Native `{{#stylesheet}}`, 0 binary `asset_url()` refs, full English `{{#schema}}`; **pending user upload of `global-footer_L5v01_increment_shopline.zip` and L4 engineering review before `FINAL.md` three-end delivery** | **PASS (Code/Playwright) · Pending Shopline Upload** |

## 2. Artifacts Synced to Drive (`theme/global-footer/antigravity/`)
- `VERIFY_global-footer_v01.md`
- `footer_1440_idle.png`, `footer_375_idle.png`
- `global-footer_L5v01_increment_shopline.zip` (`--strip web/` code-only incremental package)
