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
BASE|B006|shopline-sline|Sline 严禁空 if 分支（{{#if cond}}{{#else /}}X{{/if}} 报 is empty branch），必须取反为 {{#if !(cond)}}X{{/if}}；分支用 {{#else /}} 非 {{else}}|来源：Shopline OS 3.0 v11-v12 实机编译|实测
BASE|B007|shopline-sline|Sline 表达式禁用单引号与嵌套管道：用双引号 "..."、| default("...")，嵌套资产先 {{#var d = "a" | asset_url() /}} 再 | default(d)|来源：Shopline OS 3.0 实机编译|实测
BASE|B008|shopline-cdn,threejs|Shopline asset_url() 带哈希改名导致 ES 相对 import 404；3D 舞台用 esbuild 单文件 sv-glb-stage.bundle.js + data-* 注入 Draco URL|来源：Shopline OS 3.0 实机编译|实测
BASE|B009|shopline-sline|Sline {{#for}} 严禁 Liquid 尾部修饰符 limit:N / offset:N / reversed（报 tag for statement error: build strict expression error）；必须改用循环内 {{#if forloop.index > N}}{{#break/}}{{/if}} 或 get_product_pagination(N)|来源：Shopline OS 3.0 v12-v13 实机编译 + Treat5 cart-coupon.html|实测
BASE|B010|r2-path,glb|assets.spacevanta.com 自定义域直接映射 R2 sv-model 桶根，URL 不得带 sv-model/ 前缀；Bundle 路径为 assets/bundle/child/lod0..2/Child_Tray*.glb，MTO 路径为 assets/mto/ 与 product/mto/|来源：curl -I 实机探活 200 OK|实测
BASE|B011|shopline-sline,pdp,collection|Sline 商品图片用 {{#component "image" data=product.featured_media /}}（严禁 src="{{product.featured_image}}" 破图）；变体用 product ｜ get_variants()；富文本描述用三花括号 {{{ description }}} 防 HTML 原文转义|来源：Shopline OS 3.0 v13-v14 实机打回修复|实测
BASE|B012|threejs,bundle,mto|Child_Tray.glb D8 合批烘焙块为 d8_bay*_item_mat_mproto_*（bay_i_item_mount 同级子节点），替换实时商品卡时必须先测 Box3 再同时隐藏 mproto_* 与 d8_bay*_item_mat_mproto_* 防止双层穿模|来源：v14 GLB 节点树解剖 + Playwright 实测|实测
BASE|B013|shopline-sline|Sline 过滤器 default(...) 内部严禁嵌套管道（如 default(vars ／ first()) 报 missing ',' separator），必须先用 {{#var fb = vars ／ first() /}} 抽出变量再写 default(fb)|来源：Shopline OS 3.0 v14-v15 实机编译|实测
BASE|B014|softfx,sv-seam-field|SoftFX 1.0 sv-seam-field 不仅须在 sv-dna-head 挂载脚本，各区块边界节点还必须显式标注 data-sv-seam="primary/secondary/edge/progress"，且宿主严禁 overflow:hidden 裁切伪元素 ::after（bottom:0, z-index:3）并配合 MutationObserver 兼容编辑器异步重绘|来源：v16 SoftFX 实机未见根因排查 + Playwright 实测|实测
<!-- /BASELINE -->

## 2. 施工前已读 REVIEWS（REVIEW|时间|分支|标签|看到的失败条数）
<!-- REVIEWS -->
REVIEW|2026-11-28 22:57|ag/hero-bridge-L5v03|2d-trust,hero-bridge,sline|0
REVIEW|2026-11-29 06:13|ag/hero-bridge-L5v04|hero-bridge,l5v04,v11|0
REVIEW|2026-11-29 06:44|ag/home-catalog-shelf-L5v01|-|0
REVIEW|2026-11-29 06:48|ag/global-footer-L5v01|-|0
REVIEW|2026-11-29 07:51|ag/home-core-showcase-L5v02|-|0
REVIEW|2026-11-29 13:14|ag/sv-dna-global-kit-L5v01|fallback,global-kit,portal,sline,sv-dna,trust-strip|0
REVIEW|2026-11-30 14:53|ag/home-catalog-shelf-L5v01-v02|-|0
REVIEW|2026-12-01 13:03|ag/bundle-B-L5v01|bundle-b,glb,manifold,r3f,shopline-sline,threejs|0
<!-- /REVIEWS -->

## 3. 尝试 TRIES（TRY|id|时间|分支|结果|标签|目标|要点（失败点/通过点）|与已失败路线的不同）
<!-- TRIES -->
TRY|T0001|2026-11-28 22:57|ag/hero-bridge-L5v03|PASS|2d-trust,hero-bridge,sline|Implement L5@v03 0-Hot 3-band hero-bridge baseline|Reused global SVRootPortal and sv-seam aura=true with zero raw hex, zero bare Sline placeholders, and 5 budgeted 4100K WebP assets|Moved from 3D tray architecture in L5@v02 to pure 2D 0-Hot 3-band Plan B + Trust Bridge + BrandFilmCloseBar per L5@v03
TRY|T0002|2026-11-29 06:13|ag/hero-bridge-L5v04|PASS|hero-bridge,l5v04,v11|Land V11 winning variant into hero-bridge trunk per L5@v04|Applied Band A 1.12:0.88, Plan B 16:10, s4 spacing, 160ms transition, hk default fallback; verified 1440 bandBTop=435px and 375 scrollWidth=375 with STRICT_HEX=1|-
TRY|T0002|2026-11-29 06:44|ag/home-catalog-shelf-L5v01|PASS|home-catalog-shelf,route-a-plus,sv-cart|Implement home-catalog-shelf L5@v01 baseline|Playwright 1440x900 & 375x812 verified: 4-col/76vw, 2.5s idempotency, SVRootPortal Quick Select, safe DOM notranslate brand span, 0 console errors, 0 raw hex|-
TRY|T0003|2026-11-29 07:48|ag/home-catalog-shelf-L5v01|PASS|locales-patch,shopline-sline,v1-request|Remove {{#comment}} tags, separate locales/en.json patch, and submit V1 request (CAP=75000)|Verified 0 Sline errors, Playwright 1440/375 PASS, and Protocol 06 V1 request submitted|-
TRY|T0004|2026-11-29 14:36|ag/home-catalog-shelf-L5v01|PASS|hidden-css,p0-fix,quick-select,shopline|Fix Quick Select drawer open-on-load and unclickable X in Shopline preview|Enforced [hidden]/[data-sv-open=false] display:none !important, added standalone backdrop/X/Esc close fallback when SVRootPortal is absent, and verified getComputedStyle(qs).display==='none' in Playwright|-
TRY|T0005|2026-11-29 21:45|ag/home-catalog-shelf-L5v01|PASS|alignment,ov-1a,sv-dna-global-kit,toast|Align home-catalog-shelf & sv-cart to sv-dna-global-kit (dna.tokens.css, dna.primitives.css, dna.runtime.js)|Playwright 1440/375 verified with 0 console errors, [hidden] display:none !important preserved, private toast/sr-only removed|-
TRY|T0002|2026-11-29 06:48|ag/global-footer-L5v01|PASS|g0-clearance,global-footer,no-variant|Implement global-footer L5@v01 baseline (NO_VARIANT)|Playwright 1440x900 & 375x812 verified: 4 cols/20 links SSR DOM, <details> mobile accordion, shared SVRootPortal market drawer, alpha=0%, 128px/64px+safe-area G-0 clearance, 0 console errors, 0 raw hex|-
TRY|T0003|2026-11-29 07:46|ag/global-footer-L5v01|PASS|global-footer,locales-patch,shopline-sline|Remove invalid {{#comment}} tags and separate locales/en.json into incremental JSON patch|Verified 0 Sline errors and Playwright 1440/375 PASS after remediation|-
TRY|T0004|2026-11-29 21:47|ag/global-footer-L5v01|PASS|light-alignment,no-variant,sv-dna-global-kit|Light-align global-footer L5@v01 to sv-dna-global-kit (sv-act--a4 + sv.kit.g0.enforce)|Playwright 1440/375 PASS, alpha=0%, 128px/64px+safe-area G-0 clearance, 0 console errors|-
TRY|T0002|2026-11-29 07:51|ag/home-core-showcase-L5v02|PASS|home-core-showcase,l5v02,sline-clean,v04-winner|Land V04 winning parameters (84:16, 52/32px, MTO 236px, 180ms, 375 single CTA) as L5@v02 final delivery|Playwright 1440x900 (mtoTop=542px, peek=15.8%) & 375x812 (visiblePrimaryCtaCount=1, scrollWidth=375) PASS, 0 Sline errors, 0 raw hex, _trial cleaned|-
TRY|T0003|2026-11-29 21:46|ag/home-core-showcase-L5v02|PASS|light-alignment,sv-dna-global-kit,v04-preserved|Align home-core-showcase L5@v02 to sv-dna-global-kit (remove private toast/sr-live, delegate to SpaceVanta.kit.toast)|V04 metrics preserved (peek=15.8%, mtoTop=542px, 375 visiblePrimaryCtaCount=1, scrollWidth=375, 0 console errors)|-
TRY|T0002|2026-11-29 13:20|ag/sv-dna-global-kit-L5v01|PASS|fallback,global-kit,portal,sline,sv-dna,trust-strip|Implement sv-dna-global-kit L5@v01 6 global primitives|Passed Playwright 1440x900 & 375x812 (0 overflow, 44px tap, 2.5s 3-click lock, 5-round Portal Esc focus return, CSS adjacent middot, V-P5 Zero-Reset, 6 kill switches) and STRICT_HEX=1 with rgb() tokens|-
TRY|T0003|2026-11-29 21:44|ag/sv-dna-global-kit-L5v01|PASS|400px-drawer,ov-1a,sv-dna-global-kit|Align Desktop OV-1A to 400px right slide-out drawer per L5@v01|Playwright 1440x900 verified ovWidth=400, ovHeight=900, ovRight=1440, 375x812 bottom 82vh sheet, g0 90x90 empty, 0 console errors|-
TRY|T0014|2026-11-30 14:53|ag/home-catalog-shelf-L5v01-v02|PASS|final-delivery,home-catalog-shelf,v1-v02-winner|Promote V02 winning E1 parameters (4:5, 20px gap, 44px pad, flex-start tabs, subtle [+], 160ms, 2px chamfer) and clean _trial/|All gates PASS (STRICT_HEX=1, paths, links, global-scan), 0 _trial/ remaining, 0 Sline errors, pure-code V02 zip packed|-
TRY|T0015|2026-12-01 13:50|ag/global-resources-v01|PASS|r2-path,shopline-sline,sv-global-cart,sv-global-collection,sv-global-pdp|Fix 5 Shopline Sline empty if branches across sv-global-cart/collection/pdp and align MTO r2ProductBase to product/mto|Replaced {{#if cond}}{{#else /}}X{{/if}} with {{#if !(cond)}}X{{/if}} across 5 lines; verified R2 product/mto/SV_MTO_PROD_01..04_v01.glb=200 and flagged assets/bundle/Child_Tray.glb=404|Negated single-branch Sline condition instead of empty true branch
TRY|T0016|2026-12-01 14:30|ag/global-resources-v01|PASS|r2-path,shopline-sline,softfx,sv-global-cart,sv-seam-field|Fix v12 Sline {{#for ... limit:4}} error, align R2 Bundle/MTO paths, and integrate SoftFX 1.0 sv-seam-field into global layer (v13)|Replaced limit:4 in sv-global-cart.html:93 with {{#if forloop.index > 4}}{{#break/}}{{/if}} after full-repo {{#for}} scan; verified R2 assets/bundle/child/lod0..2/Child_Tray*.glb=200 & assets/mto/MODEL_MANIFEST.json=200 & stripped sv-model/ bucket prefix in MtoGlobalDriver.js + sv-driver-hub.js; mounted SoftFX 1.0 sv-seam-field in sv-dna-head.html|Used Treat5 native forloop.index + {{#break/}} instead of Liquid limit: modifier
TRY|T0017|2026-12-01 16:18|ag/global-resources-v01|PASS|bundle,hero-bridge,mto,pdp,collection,shopline-sline|Execute v14 3-module overhaul: 1) Bundle single-layer zero-clip + Don't want it removal + out-of-tray priority & MTO 1+4 independent blocks; 2) PDP/Collection/Cart Sline rewrite + default template promotion + /collections redirect; 3) Hero-Bridge Scene carousel + centered frameless floating 3D|Playwright verified warm-paper tumbler-poster.png, single-layer Bundle 6-bay render, and 1-center+4-sat independent blocks MTO render; 0 Sline audit errors, 0 raw hex, 0 JS syntax errors; legacy skeleton templates deleted|Replaced legacy circular MTO stage & hidden d8_bay mproto meshes; switched PDP/Collection to Treat5 native image component, get_variants(), and triple-brace descriptions
TRY|T0018|2026-12-01 17:20|ag/global-resources-v01|PASS|bundle-b,cleanup,notify,pre-publish,softfx,sv-seam-field|Reject Bundle L3r2-A & submit L3r2-B + V1/P1/P2 requests, fix SoftFX sv-seam-field live visibility across 12 sections, clean dead duplicates/comments, and stage approved templates into pre-publish + main under NOTIFY|Playwright verified seamCount=6, TIDAL_GLIDE, BEVEL_DWELL (opacity=0.234), WHEEL_DETENT, and CHECKOUT_ZERO_INJECTION; 0 Sline comments/errors, 0 raw hex, 4 Bundle B requests PASS request_check.py|Bound data-sv-seam across 12 storefront sections, fixed overflow:hidden clipping (bottom:0, z-index:3), and added MutationObserver rescan
TRY|T0019|2026-12-01 13:37|ag/bundle-B-L5v01|PASS|bundle-b,glb,manifold,r3f,shopline-sline,threejs|序列B L5@v01转正四项必修门禁|无损按IEEE-754 float32重算GLB accessor.min/max使官方Khronos glTF-Validator 28/28实现0 Errors/0 Warnings且保持0非流形半边；补齐732B三锚点Bundle_MOTHER.glb与24款M-Proto正式R2清单；以esbuild-wasm+Playwright实跑真实GLTFLoader与R3F useGLTF双引擎28/28及4类V-P5回退；清零生产innerHTML与写死金额及en-us兜底|相较L3r2-A与沙箱初版：去除bundle-geometry.js、按BIN精确重算float32边界避免round(x,6)精度误差、全量改用replaceChildren/textContent与Worker占位符
TRY|T0020|2026-12-01 22:15|ag/global-resources-v01|PASS|bundle-b,scene-bundle-fusion,shopline-sline,softfx,trust-system|Pull newly opened trust-system & scene-bundle-fusion templates, align shared assets/SVCart/SoftFX/Sline, and align Bundle Series B L5@v01 across sv-fusion-tray & sv-glb-stage|Fixed 31 prohibited single quotes inside {{ ... }} across 7 new HTML templates; wired sv-fusion-tray to SpaceVanta.models.bundle (T1-A Cold WebP + Child_Tray_B.glb Hot + live bay sync + lid toggle); calibrated Series B 80x86mm bay dims in sv-glb-stage.bundle.js; Playwright WebGL PASS (Cold 1200px, Hot 1368x320, Trust 375px)|Replaced non-existent driver.mountStage() call in sv-fusion-tray.js with SpaceVanta.models.bundle.mountCold/mountHot and converted all Sline single quotes to double quotes
<!-- /TRIES -->

## 4. 成功记录 SUCCESS（SUCC|id|时间|标签|下轮/其他方向可走）
<!-- SUCCESS -->
SUCC|T0002|2026-11-29 13:20|fallback,global-kit,portal,sline,sv-dna,trust-strip|Upload incremental package to Shopline OS 3.0 for compile check then submit L4 review
SUCC|T0015|2026-12-01 13:50|r2-path,shopline-sline,sv-global-cart,sv-global-collection,sv-global-pdp|Re-pack spacevanta-treat5-live-v12.zip and upload to Shopline OS 3.0 for compile verification
SUCC|T0016|2026-12-01 14:30|r2-path,shopline-sline,softfx,sv-global-cart,sv-seam-field|Pack spacevanta-treat5-live-v13.zip, upload to Drive, and run Shopline OS 3.0 live compile verification
SUCC|T0017|2026-12-01 16:18|bundle,hero-bridge,mto,pdp,collection,shopline-sline|Pack spacevanta-treat5-live-v14.zip + mto-blocks-r2-upload-v14.zip, upload to Drive, and run Shopline OS 3.0 live preview check
SUCC|T0018|2026-12-01 17:20|bundle-b,cleanup,notify,pre-publish,softfx,sv-seam-field|Merge staged NOTIFY pre-initial-release storefront into main, upload spacevanta-treat5-live-v16-notify.zip, and await user/Gemini approval on Bundle L3r2-B + V1/P1/P2
SUCC|T0019|2026-12-01 13:37|bundle-b,glb,manifold,r3f,shopline-sline,threejs|获工程终态L4_RESULT: PASS后清理_trial与T1-B并签发FINAL.md执行三端同步交付
SUCC|T0020|2026-12-01 22:15|bundle-b,scene-bundle-fusion,shopline-sline,softfx,trust-system|Pack spacevanta-treat5-live-v17.zip to Drive, push ag/global-resources-v01, and notify user to upload r2_upload_bundle_B_L5v01_sv-model.zip to R2 bucket root
<!-- /SUCCESS -->
