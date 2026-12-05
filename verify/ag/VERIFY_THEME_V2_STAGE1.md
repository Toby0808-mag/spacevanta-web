# VERIFY_THEME_V2_STAGE1 — Space Vanta Theme v2.0 Stage 1 Bedrock Verification Report (`L5@v01`)

- **Branch**: `ag/theme-v2-clean` (clean-slate branch off `origin/main` `fe170ea`)
- **Design Authority**: `sv-theme/theme-v2-core/A/X/L5@v01/` (`L4_RESULT: PASS`, `EXTERNAL_REVIEW_STATUS: PENDING_NON_BLOCKING`)
- **Predecessor Disposition**: Closed all legacy theme patch PRs (`#130`, `#129`, `#128`, `#127`, `#126`, `#125`, `#124`, `#123`, `#92`, `#9`, `#3`) per `review/gemini/base-redo-v01/R2.md` (`VERDICT: REJECT · ABORT_PATCH_TRACK`). All `L5@v03` R2 business & product model `.glb` assets (`https://assets.spacevanta.com/`) remain 100% untouched and preserved.
- **Clean-Slate Footprint**: `46` total files under `web/` (`33` newly built Clean-Slate v2.0 files + `13` baseline/i18n repo files), replacing the rejected `1,201`-file (`5.41 MB`) legacy patch shell (`96.2%` file reduction, zero legacy `base/index.css` debt).
- **Verification Harness**: Local `127.0.0.1` headless Playwright Chromium (`1440x900` Desktop & `375x812` Mobile) rendering actual Sline layout, components, sections, templates, CSS, and JS directly from `web/`.
- **Dual-Viewport Screenshots (`14` PNGs)**: `verify/ag/screenshots/theme-v2-stage1/`

---

## 1. Stage 1 Immutable Bedrock Manifest Alignment (`BEDROCK_L5_v01_MASTER_MANIFEST.json`)

| # | Bedrock Group | Implemented Path(s) | Status |
| :--- | :--- | :--- | :--- |
| 1 | Minimal OS 3.0 Layout | `web/layout/theme.html` (4 consolidated shells, single-selector `<main data-sv-sector>` with zero duplicate boot selectors) | **LOCKED** |
| 2 | Core Theme Config & Schema | `web/theme.config.json` & `web/theme.schema.json` (canonical Shopline OS 3.0 root paths locked to `sv_dna_paper: "#F7F1E7"`, `sv_default_market: "us"`, `sv_models_base: "https://assets.spacevanta.com/"`, `sv_endpoint_catalog: ""`, `sv_ca_phase1_nonfood_only: true`, `sv_fx_enabled: true`) | **LOCKED** |
| 3 | PALETTE v1.3.0 Token Layer | `web/public/sv-dna/dna.css` (sole CI-whitelisted hex token source) + `web/public/sv-core/sv-palette-v1.3.0.css` (exact sRGB `rgb()`/`rgba()` equivalents, zero bare hex) | **LOCKED** |
| 4 | Anti-Flatness & 3-Wing Bedrock CSS | `web/public/sv-core/sv-bedrock-v2.css` (Borderless First, `L0`/`L1`/`L2-float` depth, `.sv-editorial-asymmetric`, 3-Wing Desktop Studio, Mobile 375px Tri-State Sheet, native `<dialog>` `overscroll-behavior: contain` drawer, AAA contrast isolation, `Z1`/`Trust`/`reduced-motion` locks, zero bare hex) | **LOCKED** |
| 5 | Single State Store | `web/public/sv-core/sv-eco-store.js` (multi-box deduplication, `bundle_eligible` gate, CA Month-1 Pool 4+5 lock, USD/GBP/CAD zero `HK$`, rollback-safe cart add, dynamic Worker-only shipping state) | **LOCKED** |
| 6 | Four-Sector Source Driver | `web/public/sv-driver/sv-driver-core.js` (four-sector arbitration, `M-P`/`M-E`/`W`/`F` `r`-series governance, single WebGL pool + `contentvisibilityautostatechange`/IO pause, R2 `https://assets.spacevanta.com/` contract loader + 5-class silent fault isolation + `3000ms` hard timeout, dynamic `shipping-intelligence` consumer) | **LOCKED** |
| 7 | Global Soft-FX Bedrock CSS | `web/public/sv-driver/fx/sv-fx-bedrock-v2.css` (`SFX-1`..`SFX-4`, pure `transform`/`opacity`, `CLS = 0`, LCP & `Z1` & `Trust` guarded, zero bare hex) | **LOCKED** |
| 8 | Global Soft-FX Registry | `web/public/sv-driver/fx/REGISTRY.json` (verbatim `SFX_REGISTRY_SEED_v2.json`) | **LOCKED** |
| 9 | Global Shell Sections | `web/sections/header-group.json`, `footer-group.json`, `sv-shell-header.html`, `sv-shell-footer.html`, `sv-shell-cart-drawer.html` | **LOCKED** |
| 10 | Spatial Studio, Z1 HUD & Fulfillment Tag | `web/sections/sv-spatial-studio-shell.html`, `sv-z1-hud.html`, `sv-fulfillment-tag.html`, `web/components/sv-fulfillment-tag.html`, `sv-dna-head.html`, `sv-dna-body.html` + 4 consolidated shell templates (`web/templates/*.json`) | **LOCKED** |

---

## 2. Dual-Viewport Playwright E2E Audit (`1440x900` Desktop & `375x812` Mobile)

| Route | Shell & Sector | Desktop Overflow | Mobile Overflow | Main Width (D / M) | WebGL Active | `Z1` Anim / Trans | Errors / 404s | Screenshots |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/pages/bundles` | Shell 1 · `business` (`M-E r3`) | `0px` | `0px` | `1440px` / `375px` | `0` (Stage 1 stub) | `none` / `0s` | `0 / 0` | `01_bundle_studio_desktop_1440x900.png`, `02_bundle_studio_desktop_left_open_1440x900.png`, `03_bundle_studio_desktop_right_collapsed_1440x900.png`, `04_bundle_studio_mobile_collapsed_375x812.png`, `05_bundle_studio_mobile_expanded_375x812.png`, `06_bundle_studio_mobile_inspector_375x812.png` |
| `/pages/mto` | Shell 1 · `business` (`M-E r3`) | `0px` | `0px` | `1440px` / `375px` | `0` (Stage 1 stub) | `none` / `0s` | `0 / 0` | `07_mto_studio_desktop_1440x900.png`, `08_mto_studio_mobile_375x812.png` |
| `/products/eligible-piece` | Shell 2 · `transaction` `4A` (`bundle_eligible=true`) | `0px` | `0px` | `1440px` / `375px` | `0` | `none` / `0s` | `0 / 0` | `09_pdp_4a_desktop_1440x900.png`, `10_pdp_4a_mobile_375x812.png` |
| `/products/bespoke-piece` | Shell 2 · `transaction` `4A` (`mto_bespoke`, `bundle_eligible=false`) | `0px` | `0px` | `1440px` / `375px` | `0` | `none` / `0s` | `0 / 0` | Headless gate verified (`gateHidden: true`) |
| `/cart` | Shell 3 · `transaction` `4B` (`0% 3D`, `0% metal`) | `0px` | `0px` | `1440px` / `375px` | `0` (`SECTOR_3D_FORBIDDEN`) | `none` / `0s` | `0 / 0` | `11_cart_4b_desktop_1440x900.png`, `12_cart_4b_mobile_375x812.png` |
| `/pages/shipping-ddp-guarantee` | Shell 4 · `trust` (`policy-lite`, `760px`) | `0px` | `0px` | `760px` / `375px` | `0` (`SECTOR_3D_FORBIDDEN`) | `none` / `0s` | `0 / 0` | `13_trust_policy_desktop_1440x900.png`, `14_trust_policy_mobile_375x812.png` |
| `/pages/quality-lab-reports` | Shell 4 · `trust` (`lab`, `<=8%` sage) | `0px` | `0px` | `1440px` / `375px` | `0` | `none` / `0s` | `0 / 0` | Headless verified |

---

## 3. Computed Contrast, Spatial Studio & Mobile Anti-Scroll-Jacking Verification

- **AAA Contrast Ratios (Computed Chromium `getComputedStyle`)**:
  - Primary Ink on Warm Oat Paper (`rgb(37, 35, 33)` on `rgb(247, 241, 231)`): **`13.94:1` AAA** (`>= 7.0:1`).
  - Solid Reversed CTA Button (`rgb(247, 241, 231)` on `rgb(37, 35, 33)`): **`13.94:1` AAA** (`>= 10.90:1`).
  - Gunmetal DDP Topbar & Link (`rgb(247, 241, 231)` on `rgb(49, 53, 64)`): **`10.91:1` AAA** (`>= 10.90:1`).
- **Desktop 1440px 3-Wing Independent Studio (`sv-spatial-studio`)**:
  - Left Info floating overlay defaults to `data-sv-open="false"` (100% hidden); clicking hotspot `HS_01` slides Left Info open (`data-sv-open="true"`, cleared cleanly below H1 at `top: 96px`).
  - Right Quick Rail collapses cleanly (`data-sv-right-collapsed="true"`, `44px` handle width), releasing full-width borderless 3D stage.
- **Mobile 375px Tri-State Bottom Sheet & Anti-Scroll-Jacking**:
  - Top `58vh` 3D stage computes `touch-action: pan-y` by default (single-finger vertical page scroll zero hijacking); dedicated `Interact with 3D Stage` button toggles `data-sv-3d-engaged="true"` (`touch-action: none`).
  - Bottom sheet starts collapsed (`48px` pill above fixed `62px` Z1 HUD), expands to `62vh` quick catalog (`data-sv-sheet-state="expanded"`), and switches cleanly to Inspector view (`data-sv-open="true"`) on hotspot tap.
- **Native `<dialog>` Cart Drawer (0% Metal / 0% 3D)**:
  - Opens via `showModal()`, closes via `Escape` (`closedByEsc: true`) and backdrop/close button, enforces `overscroll-behavior: contain` on `:modal` & `::backdrop`, and leaves `body` overflow unmutated (`clip visible`, zero horizontal scrollbar jump).

---

## 4. Four-Sector Arbitration, `sv-eco-store`, `bundle_eligible` Gate & 5-Class Fault Injection

### A. Single State Store (`sv-eco-store.js`)
- **SKU Deduplication**: Second `addSlot('P1-02')` rejected with `DUPLICATE_SKU`; `toHandoffQuery('home')` produces deduplicated `?preset=P1-02%2CP4-01%2CP5-01&from=home`.
- **`bundle_eligible` & `mto_bespoke` Hard Gate**:
  - `addSlot({ fulfillment_type: 'mto_bespoke', bundle_eligible: false })` rejected with `NOT_BUNDLE_ELIGIBLE`.
  - PDP (`/products/eligible-piece` -> `gateHidden: false`; `/products/bespoke-piece` -> `gateHidden: true`) and Cart (`/cart` bespoke group -> `bespokeGateHidden: true`) strictly gate Bundle insertion & 3D Box links.
- **Canada Month-1 Non-Food Hard Gate (`/en-ca/`)**:
  - Switching to `en-ca` prunes Pool 1–3 slots (`caPrunedSlots: 1`), rejects Pool 2 additions with `CA_POOL_LOCKED`, retains Pool 4 & 5 items formatted in CAD (`C$60.00`), with zero `HK$`/`HKD` exposure.
- **Rollback-Safe Cart Add**: Calling `addToCart()` against local HTTP `500` mock endpoint rolls back state cleanly (`cartRollbackOk: true`, cart count unchanged).

### B. Five-Class R2 Model Fault Isolation (`sv-driver-core.js`)
| Fault Class | Injected Condition | Driver Result | Page Errors |
| :--- | :--- | :--- | :--- |
| `F-1` Missing Mount | `stageId: "non-existent-stage"` | `MISSING_MOUNT` -> silent `2d` fallback | `0` |
| `F-2` SHA256 Mismatch | `manifest.sha256 !== profile.model_sha256` | `SHA256_MISMATCH` -> silent `2d` fallback | `0` |
| `F-3` Malformed Config | Invalid JSON response from manifest endpoint | `MALFORMED_CONFIG` -> silent `2d` fallback | `0` |
| `F-4` 3000ms Hard Timeout | Local endpoint delayed `3300ms` | `TIMEOUT_3000MS` (`3001ms` abort) -> silent `2d` fallback | `0` |
| `F-5` WebGL Context Loss | Simulated WebGL loss | `WEBGL_CONTEXT_LOST` -> silent `2d` fallback | `0` |
| Unauthorized External Origin | Non-canonical external URL rejected | `MALFORMED_CONFIG` -> blocked | `0` |
| Sector 3D Prohibition | `loadR2Model()` attempted in `trust` and `cart (4B)` | `SECTOR_3D_FORBIDDEN` (`webglCount === 0`) | `0` |

### C. Dynamic `shipping-intelligence` Worker Dual-State & `r`-Series / Reduced-Motion
- **Live `200 OK` Mock**: `hydrateShipping()` renders dynamic DDP ETA, `SFX-2-FSP` blue-seam progress track (`fspVisibleWhenLive: true`), and optional Air Upgrade — zero hardcoded rates/thresholds.
- **Timeout (`>3000ms`)**: Aborts at `3001ms` (`TIMEOUT_3000MS`) and sets `hidden = true` on all dynamic shipping containers (`visibleDynamicNodes: 0`, zero placeholder tokens).
- **`r`-Series & Reduced Motion**: Verified `r3` -> `r3`, `r2` -> `r2`, `r1` -> `r1`, and `prefers-reduced-motion: reduce` forces `data-sv-fx-tier="r1"` with `.sv-sfx1-seam` `animationName: "none"`.

---

## 5. Permanent Hard Locks & CI Gate Compliance

- **`LOCK-Z0` (Checkout Zero Intrusion)**: `0` files created or modified under `/checkout*`, `sections/main-*`, or `sections/customers-*`; both `sv-core.js`, `sv-eco-store.js`, and `sv-driver-core.js` abort physically on `/checkout*`.
- **`LOCK-LEGAL` & Brand Protection**: Verbatim Dongguan sole-operator (`Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd.`, `USCC: 91441900MAD1567G0A`) and Hong Kong Stripe-only disclosure (`CHINA SHIPPING GROUPS LIMITED ... solely for Stripe`) verified on all 7 routes; `0` `Sold by` Hong Kong; `0` `HK$`/`HKD`; brand terms protected with `translate="no" class="notranslate"`.
- **Static Audits**: `25/25` JSON valid, `3/3` JS `node --check` pass, `13/13` HTML Sline syntax pass (`0` single quotes, `0` forbidden filters, `0` unclosed `else`), `0` bare hex outside CI-exempt `web/public/sv-dna/dna.css`.
- **Stage 1 Discipline**: Strictly built and locked the immutable bedrock & skeleton without over-tuning fake-data micro-drag physics or polishing Stage 3 marketing copy.

---

## 6. Stress-Test Gate (`H-01` ~ `H-05` Hardening & `Stress-A` ~ `Stress-E` Real-Machine Audit)

- **Hardening Order Authority**: `SpaceVanta_Stage1_StressTest_Hardening_Patch_Order_v1.0.zip` (`SHA256: 34b86a974d041ba0f97e746c8bb78f9928348142ef4257f0671f68bb7d4db7dc`)
- **Applied Hardening Welds (`H-01` ~ `H-05`)**:
  - **`H-01` Compatibility & Arbitrary Future Worker Registry**: Pre-wired all 7 canonical named Worker slots (`sv_endpoint_catalog`, `sv_endpoint_shipping`, `sv_endpoint_bundle`, `sv_endpoint_mto_status`, `sv_endpoint_promotion`, `sv_endpoint_festival`, `sv_endpoint_mto_model`, preserving legacy aliases `sv_endpoint_market` / `sv_endpoint_mto`), base asset slots (`sv_api_base`, `sv_manifest_url`, `sv_fx_profile_base`, `sv_season_override`), and zero-code dynamic future Worker slots (`sv_extra_workers_json` via safe `<script type="application/json" data-sv-extra-workers>` + `sv_worker_registry_url` + `sv_allowed_worker_origins`) in `web/theme.config.json`, `web/theme.schema.json`, `web/components/sv-dna-body.html`, `web/public/sv-dna/sv-core.js`, and `web/public/sv-driver/sv-driver-core.js` (`SVDriver.registerWorker` / `getEndpoint` / `fetchWorker` / `registerAdapter` / `getAdapter`).
  - **`H-02` 4K–12K Dual-Stage Progressive R2 Loading**: Split `loadR2Model()` into **Stage-A** (strict `3000ms` first-frame guard protecting LCP `<= 2.5s` & `CLS = 0`) and **Stage-B** (`r4-spatial` background `priority: "low"` upgrade channel with `15000ms` default timeout, `lod_tiers` `["2k","4k","8k","12k"]`, and `AbortController` auto-abort hooks on `visibilitychange` / `pagehide` / viewport exit / 2D List View switch; Stage-B failure never flickers or degrades Stage-A).
  - **`H-03` GPU/VRAM Capability Probe & Pluggable Renderer Backend**: Added lazy non-leaking `SVDriver.getGpuCapabilities()` (`MAX_TEXTURE_SIZE`, `deviceMemory`, mobile viewport, `prefers-reduced-motion` clamping matrix blocking `8k`/`12k` on mobile/weak GPU) and `SVDriver.registerRendererBackend()` / `getActiveBackend()` / `acquireViewport()` / `releaseViewport()` (`webgl2` default, `webgpu`-ready fallback, single active WebGL context pool `<= 1`).
  - **`H-04` 5-Layer CSS Cascade Isolation & Decoupled Layout Presets**: Declared `@layer sv.tokens, sv.bedrock, sv.layout, sv.template, sv.locks;` across `dna.css`, `sv-palette-v1.3.0.css`, `sv-bedrock-v2.css`, and `sv-fx-bedrock-v2.css`; decoupled 3-wing studio styles into `@layer sv.layout` on `[data-sv-layout="studio-3wing"]`; added `data-sv-layout` / `data-sv-template` / `data-sv-variant` to `web/layout/theme.html` and `web/sections/sv-spatial-studio-shell.html`; locked AAA reversed CTA/Gunmetal, Trust `760px` static, 2D fallback, `Z1` zero-motion, and `reduced-motion` inside highest-priority `@layer sv.locks`.
  - **`H-05` State Store Slices & Branch Template Lifecycle Plugins**: Added `SVEcoStore.registerSlice` / `getSlice` / `dispatchSlice` / `subscribeSlice` (strict `PROTECTED_NAMESPACE` guard over core transaction keys + reducer `try/catch` fault isolation + `structuredClone` fallback) and `SVDriver.registerTemplate` / `unmountTemplate` (`mount` / `unmount` / `onStoreUpdate` / `onHotspot` with frozen read-only `ctx`).

### Stress-A ~ Stress-E Real-Machine Playwright Chromium Audit Results

| Suite | Category & Coverage | Key Real-Machine Measurements | Page Errors | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Stress-A** | Compatibility · 7 Named Slots + Future Arbitrary Workers (`sv_extra_workers_json` + `sv_worker_registry_url`) | `A1`: 7/7 `sv_endpoint_*` resolved (`source: "theme_setting"`). `A2`: Virtual 8th Worker `future_advisor` (`/ping`) -> `200 OK` (`pong: true`); 9th Worker `future_registry_worker` -> `200 OK`; adapter verified. `A3`: `3400ms` slow mock aborted at **`3001ms`** (`TIMEOUT_3000MS`). `A4`: `evil.example.com`, `pub-123.r2.dev`, `javascript:alert(1)` all blocked (`UNTRUSTED_ORIGIN`, `getEndpoint: null`, `registerWorker: false`); broken JSON `"{not-valid-json-string"` safely fell back to `{}`. `A5`: Unknown key -> `UNLINKED`. | `0` | **PASS** |
| **Stress-B** | Scalability · 4K–12K Dual-Stage Progressive & Mobile VRAM Clamping | `B1` (Desktop `1440x900`, `MAX_TEXTURE_SIZE=16384`, `deviceMemory=16`): Stage-A `r1` ready in **`625ms`** (`<3000ms`); Stage-B `12k` completed in **`5506ms`** (`totalMs: 6130ms`, NOT killed by `3000ms`), upgrading `data-sv-lod-active="12k"`, `tier="r4-spatial"`, `stageARemainsReady: true`. `B2` (Mobile `375x812`, `MAX_TEXTURE_SIZE=4096`, `deviceMemory=4`): clamped to `max_lod="4k"`, `allow_r4_spatial=false`, Stage-B fetched `4k` (`355ms`), server log confirmed **`0` requests to `8k`/`12k`**. `B3`: Switching to 2D List View at **`5000ms`** aborted Stage-B in **`2ms`** (`settledMs: 5002ms`, `aborted: true`, `reason: "SWITCHED_TO_2D"`, `stageARemainsReady: true`). | `0` | **PASS** |
| **Stress-C** | Extensibility · Same-Source Branch Template Zero-Intrusion (`spatial-showroom-demo` Sandbox) | `C1`: Mounted `data-sv-sector="business" data-sv-layout="custom-branch" data-sv-template="spatial-showroom-demo" data-sv-variant="immersive-100vh"` (zero `web/templates/` pollution). `C2`: `@layer sv.template` overrode `.sv-editorial-asymmetric` to single-column **`1440px`** full-bleed stage with **0 `!important`** & 0 bedrock edits. `C3`: Hostile `@layer sv.template` attempts to animate `Z1` and recolor `.sv-btn--solid` crushed by `@layer sv.locks` (`z1Anim="none"`, `z1Trans="0s"`, CTA remained **`13.94:1` AAA**). `C4`: `registerSlice('showroom')` passed (`cameraIdx: 0->2`, throwing reducer caught cleanly, core `boxes` intact); `registerSlice('boxes')` rejected with `PROTECTED_NAMESPACE`. `C5`: `registerTemplate` fired `mount=1`, `onStoreUpdate=1`, `onHotspot=1`, `unmount=1`. | `0` | **PASS** |
| **Stress-D** | Scalability · Pluggable Renderer Backend (`WebGL2` -> `WebGPU` Reserve) & Single Context Pool | `D1`: `SVDriver.registerRendererBackend('webgpu', mockFactory)` returned `true`. `D2`: Under `navigator.gpu === undefined`, `getActiveBackend()` fell back automatically to `"webgl2"`; 3 consecutive stage mounts + 1 `sharedScissor` mount kept **`maxContexts === 1`** (`counts: [1, 1, 1, 1]`), `countAfterRelease === 0`. | `0` | **PASS** |
| **Stress-E** | Zero-Drift Visual & Hard-Lock Full Regression (14 Dual-Viewport PNGs + CI Gates) | `E1`: All 7 routes at `1440x900` & `375x812`: `0px` horizontal overflow, AAA contrast **`13.94:1` / `13.94:1` / `10.91:1`**, **`0px` pure white `#FFFFFF`**, and **pixel-by-pixel diff across all 14 PNGs vs Stage 1 approved baseline = `0` changed pixels (`0.0000%` drift)**. `E2`: Live `/checkout` `LOCK-Z0` verified (`svCoreLoaded=false`, `svEcoStoreLoaded=false`, `svDriverLoaded=false`), `25/25` JSON, `3/3` JS, `13/13` HTML Sline, `0` bare hex outside `dna.css`, `STRICT_HEX=1 check_gates.sh` 100% PASS. | `0` | **PASS** |

- **Freeze List Alignment (`UPDATED_BEDROCK_FREEZE_LIST_v1.1.json`)**: All 18 read-only bedrock freeze targets (including `web/theme.config.json`, `web/theme.schema.json`, `web/components/sv-fulfillment-tag.html` single source of truth, 5-layer CSS bedrock, `sv-eco-store.js` v2.1.0, and `sv-driver-core.js` v2.1.0) are hardened, verified, and ready for Gemini **`STRESS_PASS & BEDROCK_FROZEN`** sign-off and user PR `#131` merge approval before Stage 2 launch.

