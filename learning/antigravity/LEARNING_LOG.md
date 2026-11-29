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
REVIEW|2026-11-28 22:57|ag/hero-bridge-L5v03|2d-trust,hero-bridge,sline|0
REVIEW|2026-11-29 06:44|ag/home-catalog-shelf-L5v01|-|0
REVIEW|2026-11-29 06:48|ag/global-footer-L5v01|-|0
REVIEW|2026-11-29 07:51|ag/home-core-showcase-L5v02|-|0
REVIEW|2026-11-29 13:14|ag/sv-dna-global-kit-L5v01|fallback,global-kit,portal,sline,sv-dna,trust-strip|0
REVIEW|2026-11-28 23:01|ag-u/bundle-U1|cloudflare,cold-p2,damping,glb,hotspot,material-merge,pbr,smart-model|0
REVIEW|2026-11-29 02:10|ag-u/bundle-U1|brand-terms,glb,gltf-validator,links,material-merge,model-gate,usegltf,worker|1
<!-- /REVIEWS -->

## 3. 尝试 TRIES（TRY|id|时间|分支|结果|标签|目标|要点（失败点/通过点）|与已失败路线的不同）
<!-- TRIES -->
TRY|T0001|2026-11-28 22:57|ag/hero-bridge-L5v03|PASS|2d-trust,hero-bridge,sline|Implement L5@v03 0-Hot 3-band hero-bridge baseline|Reused global SVRootPortal and sv-seam aura=true with zero raw hex, zero bare Sline placeholders, and 5 budgeted 4100K WebP assets|Moved from 3D tray architecture in L5@v02 to pure 2D 0-Hot 3-band Plan B + Trust Bridge + BrandFilmCloseBar per L5@v03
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
TRY|T0001|2026-11-28 23:11|ag-u/bundle-U1|PASS|glb,mother-rig|D1显式导出Bundle_MOTHER三锚点|GLB显式导出anchor_A/B/C空节点与坐标0误差对齐，0三角0材质0阴影0Rotor，GLTFLoader往返100%匹配getMotherInspection|-
TRY|T0002|2026-11-28 23:11|ag-u/bundle-U1|PASS|glb,thin-shell,vp5|D2剥离34KB程序化几何收口纯GLB薄壳|移除bundle-geometry.js后舞台JS净降88.6%至7.5KB，dispose几何差值为0，404/超300MB/损坏GLB全部直退V-P5零白屏零转圈|-
TRY|T0003|2026-11-28 23:11|ag-u/bundle-U1|PASS|autofit,damping,glb|D3六格外部SKU自动居中贴底与容差缩放|Box3统一等比缩放与min.y=0贴底通过9款现役+2款异形超大偏心GLB，clip_slot_swap临界阻尼300ms零穿底|-
TRY|T0004|2026-11-28 23:11|ag-u/bundle-U1|PASS|cloudflare,kv,r2,vp5|D4多后端热切换与KV五禁压测|Workers Assets/R2/KV指针三后端零改调用层热切换，超时与503断网直退V-P5，KV五禁拦截6类商业键100%生效|-
TRY|T0005|2026-11-28 23:11|ag-u/bundle-U1|PASS|g0-slot,mobile375,smart-model|D5智能模型G-0只读事件契约零LLM|严守智能模型协议v2.0实现focus_bay/focus_sv/toggle_lid确定性总线，零LLM调用，拦截非法商业键，375px零裁切且sv_agent=off无痕折叠|-
TRY|T0006|2026-11-28 23:20|ag-u/bundle-U1|PASS|damping,glb,hidpi,pbr|D6双合体MV-02轻量阻尼嫁接MV-01三精雕|1560三角120.7KB，16段圆柱200%无折棱，亮钢盖缘粗糙度0.35且3.0mm宽，DPR3x软渲染8帧微摆尖峰0.1187%；因云端无物理GPU已附真机验真HTML与Cursor窄范围TRACK|-
TRY|T0007|2026-11-28 23:20|ag-u/bundle-U1|PASS|cold-p2,color-calibration,lcp|D7校准Cold P2 90度俯视映射卡色差与首屏体积|同源4000-4200K五面柔光箱+ACESFilmic渲染90度俯视WebP，6卡体积从156.5KB降至25.2KB(-83.9%)，S0到S3实测max ΔE2000=0.261<=2.0，375px零横滚且0 WebGL|-
TRY|T0008|2026-11-28 23:20|ag-u/bundle-U1|FAIL|glb,material-merge|D8首轮将bay_collar误归入gunmetal导致槽底变暗|首轮正则将/_collar_mat$/映射到mat_metal_gunmetal，目视复核200%对比图立刻发现6格底框发暗|-
TRY|T0009|2026-11-28 23:20|ag-u/bundle-U1|PASS|draw-calls,glb,material-merge|D8合并37材质槽至12共享PBR槽并静态合批|修正bay_collar归入mat_metal_pewter，用COLOR_0顶点色统一6格M-Proto与SV亮银，材质37->12(-67.6%)、DrawCall 185->55(-70.3%)、体积108.1KB、E2换缝仅改1槽、视觉与D6像素级一致|核对bundle-geometry.js L822原色为p.pewter后改归mat_metal_pewter并重拍100%/200%对比图目视复核
TRY|T0011|2026-11-29 02:31|ag-u/bundle-U1|FAIL|glb,gltf-validator|R1 Gate B 官方 glTF-Validator 校验全部 GLB|首跑 641 错误 全为 accessor min/max 与实际数据不符 生成器写入了未量化前的包围盒|-
TRY|T0012|2026-11-29 02:31|ag-u/bundle-U1|PASS|accessor-bounds,glb,gltf-validator|修复 accessor 包围盒后复验|仅改 JSON 块 BIN 字节不变 用 float32 最短十进制写回 39 文件 0 错 0 警 无 BIN 的 Mother 需跳过|按 BIN 实际数据重算 min/max 而非沿用生成器值
TRY|T0013|2026-11-29 02:31|ag-u/bundle-U1|FAIL|gltfloader,usegltf|Gate C 双引擎加载 + 3s 超时降级|首跑误判超时 3s 计时器把加载后 90 帧基准也算进去|-
TRY|T0014|2026-11-29 02:31|ag-u/bundle-U1|PASS|degrade,gltfloader,usegltf|Gate C 双引擎 40/40 + 4 类降级|GLTFLoader r187 与 R3F useGLTF 各 40/40 404/损坏/503/超3s 4/4 静默回退无白屏 SwiftShader 环境|加载完成即清除计时器 基准单独计时
TRY|T0015|2026-11-29 02:31|ag-u/bundle-U1|PARTIAL|d9,links,worker|D9 bundle Worker 实时拉取驱动 bay_1..6|Worker 根路由 200 p50 32ms 但 L3 契约业务路由 31 条全 404 且 CORS 仅放行 spacevanta.com 仓库与 Drive 均无 endpoints.json 夹具 6/6 挂载 超时 3001ms 中止 降级链全静默 已提 CR|-
TRY|T0016|2026-11-29 02:31|ag-u/bundle-U1|PASS|brand-terms,market|D1 巡检 BRAND_TERMS translate=no 与默认市场 us|默认市场 PASS 7 处未保护品牌词中 5 处静态位已出补丁 剩 hero-bridge 2 处属设置默认值需 L5 裁定 Sline 注释需先剥离再计数|-
TRY|T0017|2026-11-29 02:31|ag-u/bundle-U1|PASS|manifest,model-gate|每目录 MODEL_MANIFEST.json + model_gate.py|镜像临时仓 40 GLB model_gate OK 生产清单写入 staged 不碰 assets/3d|-
TRY|T0018|2026-11-29 02:31|ag-u/bundle-U1|PASS|glb,r2|D4 R2 sv-models 实测|31 键仅 1 键 200 且为旧版 lod0 Child_Tray 其余 404 ACAO 仅 spacevanta.com r2.dev 0 命中 需用户按清单上传|-
TRY|T0030|2026-11-29 23:10|ag-u/bundle-U1|PASS|d9,endpoints,sv-core,worker|对齐 contracts/ENDPOINTS.md v3.5 重跑 D9 真实路由与真实数据挂载|4条GET路由全200 pool p50 1007ms offer p50 38ms 3组实时套装x6格18商品全部live_6_of_6 min.y=0 降级5场景全静默 发现新版sv-core.js未暴露SV.config.modelsBase且Worker商品项暂不含glb字段|-
<!-- /TRIES -->

## 4. 成功记录 SUCCESS（SUCC|id|时间|标签|下轮/其他方向可走）
<!-- SUCCESS -->
SUCC|T0002|2026-11-29 13:20|fallback,global-kit,portal,sline,sv-dna,trust-strip|Upload incremental package to Shopline OS 3.0 for compile check then submit L4 review
SUCC|T0001|2026-11-28 23:11|glb,mother-rig|所有生态母体GLB均需显式导出空锚点节点并做往返校验
SUCC|T0002|2026-11-28 23:11|glb,thin-shell,vp5|bundle-geometry.js仅作离线构建工具不入前端包
SUCC|T0003|2026-11-28 23:11|autofit,damping,glb|跨品类SKU商品GLB可直接复用autoFitExternalSkuToBay零改代码入盒
SUCC|T0004|2026-11-28 23:11|cloudflare,kv,r2,vp5|正式改workers前先按04协议走BACKEND申请
SUCC|T0005|2026-11-28 23:11|g0-slot,mobile375,smart-model|后续生态智能模型复用只读事件白名单与独立降级模式
SUCC|T0006|2026-11-28 23:20|damping,glb,hidpi,pbr|物理GPU高DPI真机打开hidpi_real_device_verify.html一键签收
SUCC|T0007|2026-11-28 23:20|cold-p2,color-calibration,lcp|所有Cold P2映射卡均应由同源软盒IBL管线离线导出WebP
SUCC|T0009|2026-11-28 23:20|draw-calls,glb,material-merge|所有多商品组合GLB均可采用COLOR_0顶点色共享2个M-Proto着色器
SUCC|T0012|2026-11-29 02:31|accessor-bounds,glb,gltf-validator|所有导出 GLB 交付前先跑 fix_accessor_bounds 再过 validator
SUCC|T0014|2026-11-29 02:31|degrade,gltfloader,usegltf|超时计时器只覆盖网络加载阶段
SUCC|T0016|2026-11-29 02:31|brand-terms,market|品牌词审计须剥离模板注释并只计渲染输出
SUCC|T0017|2026-11-29 02:31|manifest,model-gate|ag-u 不可写 assets/3d 时用镜像临时仓跑原版闸
SUCC|T0018|2026-11-29 02:31|glb,r2|上线前用 d4_r2_live 比对 R2 对象 sha 与主干
SUCC|T0030|2026-11-29 23:10|d9,endpoints,sv-core,worker|调用sv-core时对modelsBase做dataset回读并在Worker补glb字段前由MODEL_MANIFEST动态映射
<!-- /SUCCESS -->
