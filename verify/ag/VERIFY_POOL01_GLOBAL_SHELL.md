# VERIFY_POOL01_GLOBAL_SHELL — POOL-01 Global Header, Footer & Cart Drawer (`L5@v01`)

- **Branch**: `ag/pool01-global-shell`
- **Spec Source**: `sv-theme/global-header-footer/A/X/L5@v01` (`SpaceVanta_POOL00_POOL01_L5_v01_Package.zip`)
- **External Review Status**: `EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`
- **Theme Zip Packaging**: Explicitly deferred per user instruction (`在完成所有模版更迭前不需要融进新的模版`); changes delivered cleanly on branch/PR targeting `main`.
- **V1 Polish Round**: 1 lightweight E1 polish pass executed on `web/public/sv-global-footer/sv-global-footer.css` (mobile `375px` payment badge wrapping + single-line balanced Real People CTA buttons; zero E0 or legal copy mutation).

## 1. Static & Compliance Verification
- `node --check` PASS on:
  - `web/public/sv-header/sv-header.js`
  - `web/public/sv-global-footer/sv-global-footer.js`
  - `web/public/sv-cart/sv-cart.js`
- JSON & Shopline `{{#schema}}` validation PASS on `header-group.json`, `footer-group.json`, `global-header.html`, `sv-global-footer.html`.
- **Zero bare hex** (`STRICT_HEX=1`): `0` hits across all POOL-01 HTML, CSS, and SVG files.
- **Zero legacy compliance leaks**: `0` hits for `HK$`, `HKD`, `Sold by`, `MECHANISM & GUIDES` across all POOL-01 markup, CSS, and rendered DOM.
- **D-01 Veto Gate (Legal Disclosure Verbatim Match)**: Exact character-for-character match verified against `HEADER_FOOTER_CART_COPY_TRILOCALE.json`:
  > `Space Vanta is operated exclusively by Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd. (Dongguan, China · USCC: 91441900MAD1567G0A). Payment collection is facilitated via CHINA SHIPPING GROUPS LIMITED (Hong Kong) solely for Stripe payment processing.`
- **Worker Links Registered in `links/LINKS.md`**: `L-SHELL-01` (`shipping-intelligence`), `L-SHELL-02` (`market-festival`), `L-SHELL-03` (`promotion`).

## 2. Live Headless Chromium Verification (Playwright · Local Harness on POOL-00 PALETTE v1.3.0)

| Suite | Viewport / Scenario | Measured Result | Verdict |
|---|---|---|---|
| Desktop Shell | `1440×900` (`scrollWidth = 1440`) | DDP bar `36px` gunmetal `rgb(49, 53, 64)` + `1.5px --sv-fx-seam-grad`; Buyer Nav `70px` warm paper `rgb(247, 241, 231)`; transparent SVG logo (`filter: none`, `naturalWidth > 0`); 5 nav items all `rgb(37, 35, 33)` + sage dot `rgb(46, 90, 68)`; Mega menu hover/Esc PASS; Sticky scroll `data-scrolled="true"` PASS | **PASS** |
| Trilocale Sync | `US -> UK -> CA -> US` | Header DDP bar, Footer Real People (`English-labeled` / `English-labelled` / `labeled`), Footer currency note (`USD` / `GBP £135` / `CAD GST`), Cart tax hint, and CA Month-1 Mega Menu gate (`5` pantry items locked) sync bidirectionally with ZERO `HK$` | **PASS** |
| Season Kill Switch | `?sv_season=off` vs mock `L-SHELL-02` | Normal mock returns E2 `--svd-seam` (`data-sv-season="active"`) while E0 paper remains `rgb(247, 241, 231)`; `?sv_season=off` locks `data-sv-season="off"` | **PASS** |
| Cart Drawer (OK) | `L-SHELL-01` + `L-SHELL-03` Mock OK | Panel `rgb(247, 241, 231)` (0% metal, 0% aura); `SFX-2-FSP` shows `82%` bright seam; `$0 Privilege Bonus Tasting Slot` adds `$0` sample without inflating `$92.00` subtotal; US Air Co-Pay displays live quoted label (hidden on UK/CA); `Ship Together` default checked; Z1 line items & checkout button `animationDuration: 0s`, `transitionDuration: 0s`; 2500ms triple-click idempotency lock (`1` allowed, `2` blocked); Esc & backdrop close PASS | **PASS** |
| Worker Timeout | `3.8s` stall vs `3000ms` AbortController | All 3 hanging endpoints aborted cleanly at `3000ms`; `SFX-2-FSP` hidden silently (`hidden=true`); `$0 Privilege` slot hidden silently (`hidden=true`); `0` console/page errors | **PASS** |
| Mobile 375px | `375×812` (`scrollWidth = 375`) | **DDP bar persisted (`41.7px`, never collapsed)**; Nav bar `56px`; Mobile drawer open/Esc close PASS; Cart Drawer `375px` (`left=0`, `0px` overflow); Footer Real People 1-line buttons + 2-col links + full-width Quiet Updates + clean wrapped payment badges | **PASS** |
| Console / Page Errors | Full Desktop + Mobile Run | `console_errors = 0`, `page_errors = 0` | **PASS** |

## 3. Ownership & Boundary Check
- Zero edits to `design/`, `workers/`, `contracts/`, `scripts/`, `protected-data.json`, or `/checkout*` (`LOCK-Z0`).
- Zero overlap with PR #124 (`ag/pool00-05-06-layout`) under `web/`.
