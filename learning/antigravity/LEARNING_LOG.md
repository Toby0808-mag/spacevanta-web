# Antigravity 学习记录

用途：每次新尝试的失败点与通过点；每次施工前先过一遍；"基本盘"是已验证可用的写法/语言，新路线跑不通时的最后保底。
标签用英文小写、逗号分隔（如 shopline-syntax,hotspot,glb）。行内不要写 `|`。

## 1. 基本盘 BASELINE（BASE|id|标签|可用写法/语言|验证证据|来源）
<!-- BASELINE -->
BASE|B001|shopline-syntax|输出 {{ x }} 转义 / {{{ x }}} 不转义；引用 {{#component "名" /}}、{{#section "名" /}}、{{#sections "组" /}}；文案 {{ "a.b" ／ t() }}|来源：官方 Fashion 1.1.14 源码（Treat5）通读|种子
BASE|B002|shopline-schema|区块必须在末尾 {{#schema}}…{{/schema}} 里声明 presets，否则不出现在编辑器"添加区块"|来源：官方源码 + 项目 doc 08|种子
BASE|B003|shopline-comment|源码里没有 {{!-- --}} 注释写法：新文件不用模板注释|来源：官方源码全文检索未出现|种子
BASE|B004|shopline-asset|public/ 是 asset_url() 的根；区块里 ./x.css 相对该文件所在目录|来源：官方源码|种子
BASE|B005|sv-core|window.SpaceVanta：market/season/api/slots；失败静默回退；3 秒超时；仅 https|来源：SpaceVanta-Base 0.1.0，真实浏览器测过|种子
<!-- /BASELINE -->

## 2. 施工前已读 REVIEWS（REVIEW|时间|分支|标签|看到的失败条数）
<!-- REVIEWS -->
REVIEW|2026-12-05 06:28|ag/theme-v2-clean|3d-driver,bedrock,seo,shopline-syntax,softfx,theme-v2|0
REVIEW|2026-12-05 12:36|ag/theme-v2-stage2|bundle,css-layers,home,lifestyle,seo,shopline-syntax,theme-v2|0
REVIEW|2026-12-06 04:00|ag/theme-v2-stage3|bundle,cart,dual-discount,e2e,r47,real-media,scene,theme-v2|0
<!-- /REVIEWS -->

## 3. 尝试 TRIES（TRY|id|时间|分支|结果|标签|目标|要点（失败点/通过点）|与已失败路线的不同）
<!-- TRIES -->
TRY|T0001|2026-12-05 06:41|ag/theme-v2-clean|PASS|3d-driver,bedrock,seo,shopline-syntax,softfx,theme-v2|Theme v2.0 Stage 1 Clean-Slate Bedrock (L5@v01)|46-file clean OS 3.0 chassis (96.2% leaner than v1-3-2), zero bare hex outside sv-dna/dna.css, AAA 13.94:1 CTA & 10.91:1 gunmetal, 3-wing Desktop & 375px Tri-State Sheet with pan-y anti-scroll-jacking, native dialog overscroll-behavior:contain drawer, 5-class R2 fault fallback & dynamic shipping timeout hidden — 100% Playwright PASS|-
TRY|T0002|2026-12-05 12:06|ag/theme-v2-clean|PASS|3d-driver,bedrock,css-layers,stress-test,theme-v2,worker-registry|Stage 1 Stress-Test Hardening Patch H-01~H-05|Caught two real edge cases during Playwright stress testing: (1) loadR2Model default stub profile_sha256 caused false SHA256_MISMATCH when manifestUrl was passed without profileUrl (fixed by defaulting stub model_sha256 to empty string); (2) scoping mobile .sv-studio-stage-canvas min-height:40vh to studio-3wing shifted PDP mobile 10_pdp_4a_mobile_375x812.png by 35px (fixed by keeping shared stage canvas responsive height unscoped in @layer sv.layout). Re-ran Stress-A~E: 5/5 PASS, 0 page errors, 0/14 screenshot pixel drift (0.0000%)|Fixed before freeze
TRY|T0003|2026-12-05 12:43|ag/theme-v2-stage2|PASS|bundle,css-layers,home,lifestyle,seo,shopline-syntax,theme-v2|Stage 2 Vertical Slice 1 (S2-01 SEO + S2-02 Home + S2-03 Bundle)|Zero edits to 18 frozen L5@v02 bedrock files; 100% @layer sv.template CSS with 0 !important & 0 bare Hex; caught mobile 375px hero caption overlap by overlapping L2 card during screenshot inspection and moved caption to top-left on mobile. All 8 PNGs 0px pure white, 0px overflow, 4 JSON-LD valid, metal 7.4% <= 14%, explicit POST /quote & CA Pool 4+5 CAD lock PASS|-
TRY|T0004|2026-12-05 13:50|ag/theme-v2-stage2|PASS|bundle,copy-dict,css-layers,home,mobile-375,seo,theme-v2,wave-3d|Stage 2 Slice 1.5 Formal Upgrade (3D Wave + SEO Physical Isolation + Copy Dict + Mobile Tactile & Breaker)|Zero edits to 18 frozen L5@v02 bedrock files; implemented template-layer sv-tpl-runtime.js for GET /v2/shipping/quote (300ms debounce + 15s session cache = 1 call under 5x burst) & GET /v2/catalog/items & POST /v2/bundle/quote; @layer sv.template Z-plane wave with html/body/main perspective=none & 500ms idle RAF auto-pause; data-sv-seo-shell isolated vs sibling data-sv-spatial-portal (CLS=0, JS-disabled SSR & r3==r2==r1 anti-cloaking); web/public/sv-copy/copy-v2.json landed with 0 forbidden strings; 375px proximity + preflight/L1/L2 hard breaker (store preserved) + 8 new 0px pure-white PNGs PASS|-
TRY|T0005|2026-12-05 14:45|ag/theme-v2-stage2|PASS|cart,collection,css-layers,mto,pdp,privilege,scene,seo,theme-v2|Stage 2 Slice 2 Six-Page Rollout (Scene / MTO / Privilege / PDP 4A / Collection / Cart 4B) + Home rLevel Micro-Fix|Zero bytes diff on all 18 frozen L5@v02 bedrock files; fixed Home carryover rLevel=Lv.4_STEADY_WAVE; caught two real issues via Playwright visual inspection (else-if template parsing in harness + CSS token alias mapping to exact dna.css --sv-paper/--sv-surface-warm/--sv-ink/--sv-seam tokens) and fixed before sealing. All 6 pages verified on 1440x900 & 375x812 (15 PNGs 0px pure white, 0px overflow, 0 page errors, JS-disabled SSR + 4 JSON-LD, POST /v2/mto/quote-check + US/CA tariff block + UK 0% duty, PDP bundle_eligible=false strict hiding, Cart 0% 3D/metal & UK £135 ruler & LOCK-Z0 /checkout) PASS|Fixed token mapping before sealing
TRY|T0006|2026-12-05 18:36|ag/theme-v2-stage2|PASS|cart,codex-sync,css-layers,markers,p3-manifest,r46,shipping,theme-v2|Codex R46 & P3 6-Item Pre-Stage 3 Template-Layer Protocol Alignment|Zero bytes diff on all 18 frozen L5@v02 bedrock files; upgraded sv-tpl-runtime.js to v1.7.0 (Shipping R46 POST /quote nested groups + GET /product-shipping-guidance, Catalog/Bundle/Privilege/MTO real route adapters, R2 P3 bucket-root & sv-model/* key resolver, header market auto-sync); wired 5 zero-price checkout Marker IDs & Air Only 4th badge & dynamic bundle-sea-promo slot in Cart/PDP/Bundle; fixed Cart UK header UK·GBP & £0.00 Pre-Auth sync; caught native checkbox #FFFFFF checkmark and [hidden] flex override via screenshot audit and fixed with warm DNA tokens (0px pure white) PASS|Fixed native checkbox pure white & flex hidden
TRY|T0007|2026-12-06 04:15|ag/theme-v2-stage3|PASS|bundle,cart,dual-discount,e2e,r47,real-media,scene,theme-v2|Stage 3 Real 2048x2048 Media Implant, R47 Dual-Discount Decoupling & Full-Ecosystem E2E|Zero bytes diff on all 18 frozen L5@v02 bedrock files; implanted real 2048x2048 CDN photography across all 8 pages with 4000K warm multiply blend (0px #FFFFFF across 12 PNGs); upgraded sv-tpl-runtime.js v1.8.0 for R47 combine+itemQuantities, bundleSeaPerk.applied, notices.carrierRestrictionResolution, and resolveItemFulfillment/resolveItemImage so frozen sv-eco-store.js never drops Air Only or photo metadata across pages; verified Cocoa Moment -> Bundle -> Cart dual-discount decoupling (3 pcs 5% product savings vs 1 sea-eligible pc), PDP graceful slider hiding, and Bundle lightweight-card-mproto-only 3D boundary PASS|Resolved frozen store metadata preservation in template runtime
<!-- /TRIES -->

## 4. 成功记录 SUCCESS（SUCC|id|时间|标签|下轮/其他方向可走）
<!-- SUCCESS -->
SUCC|T0001|2026-12-05 06:41|3d-driver,bedrock,seo,shopline-syntax,softfx,theme-v2|Stage 2 vertical slice (Home + Bundle real R2 spatial interaction & fixed SEO) after Gemini STAGE1_BEDROCK=PASS
SUCC|T0002|2026-12-05 12:06|3d-driver,bedrock,css-layers,stress-test,theme-v2,worker-registry|H-01 dynamic Worker registry + H-02/H-03 4K-12K progressive loader & WebGPU-ready backend + H-04 5-layer CSS isolation + H-05 store slices & template plugins verified 100% PASS with 0-pixel visual regression; ready for STRESS_PASS & BEDROCK_FROZEN
SUCC|T0003|2026-12-05 12:43|bundle,css-layers,home,lifestyle,seo,shopline-syntax,theme-v2|Stage 2 Slice 2 rollout (Scene / MTO / Privilege / PDP 4A / Collection / Cart 4B) after Gemini visual anti-flatness Lifestyle PASS on Slice 1
SUCC|T0004|2026-12-05 13:50|bundle,copy-dict,css-layers,home,mobile-375,seo,theme-v2,wave-3d|Stage 2 Slice 2 rollout (Scene / MTO / Privilege / PDP 4A / Collection / Cart 4B / Lab Reports) after Gemini Slice 1.5 PASS
SUCC|T0005|2026-12-05 14:45|cart,collection,css-layers,mto,pdp,privilege,scene,seo,theme-v2|Stage 3 full-ecosystem closure, 29+ photography implant & Codex live Worker integration after Gemini Slice 2 PASS
SUCC|T0006|2026-12-05 18:36|cart,codex-sync,css-layers,markers,p3-manifest,r46,shipping,theme-v2|Zero-rework live Worker URL cutover once Codex closes B-01~B-04 + Stage 3 29+ photography implant & ecosystem loop
SUCC|T0007|2026-12-06 04:15|bundle,cart,dual-discount,e2e,r47,real-media,scene,theme-v2|Stage 4 live Worker URL injection & Codex P3 KTX2 GLB cutover once Gemini passes Stage 3
<!-- /SUCCESS -->
| 2026-12-06 | `T0008` | `ag/theme-v2-stage3` | Stage 3 CONDITIONAL PASS 四项收口（清除全站残留 Stage 2 假品名并 1:1 对齐真实实拍与 `clean_override_url` 槽位；Cart 4B 可海运件 `<4` 严格隐藏 `-$5.00` 海运福利 + Z4 `unlock 8%/10%` + Free Sea DDP 差额按折后净额对齐；删除 Scene 工程词并强化 MTO/Privilege 首屏实拍主视觉；锁定 `LIVE_WORKER_FIRST_THEN_STATIC_MEDIA_V3` 数据优先级并跑通 `r3/r2/r1` + Mobile 双级熔断回归） | E2E Mock Catalog 与模板层默认项必须同步维护为真实 43 款 SKU 与匹配主图，避免测试路由回填旧 Stage 2 假品名造成文不对图；高分辨率真图截屏前须显式 `img.decode()` 并在无水印、无中文包装主视觉中优先选取英文纯净实拍 |
