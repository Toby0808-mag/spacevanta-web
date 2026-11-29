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
REVIEW|2026-11-28 23:01|ag-u/bundle-U1|cloudflare,cold-p2,damping,glb,hotspot,material-merge,pbr,smart-model|0
<!-- /REVIEWS -->

## 3. 尝试 TRIES（TRY|id|时间|分支|结果|标签|目标|要点（失败点/通过点）|与已失败路线的不同）
<!-- TRIES -->
TRY|T0001|2026-11-28 22:57|ag/hero-bridge-L5v03|PASS|2d-trust,hero-bridge,sline|Implement L5@v03 0-Hot 3-band hero-bridge baseline|Reused global SVRootPortal and sv-seam aura=true with zero raw hex, zero bare Sline placeholders, and 5 budgeted 4100K WebP assets|Moved from 3D tray architecture in L5@v02 to pure 2D 0-Hot 3-band Plan B + Trust Bridge + BrandFilmCloseBar per L5@v03
TRY|T0001|2026-11-28 23:11|ag-u/bundle-U1|PASS|glb,mother-rig|D1显式导出Bundle_MOTHER三锚点|GLB显式导出anchor_A/B/C空节点与坐标0误差对齐，0三角0材质0阴影0Rotor，GLTFLoader往返100%匹配getMotherInspection|-
TRY|T0002|2026-11-28 23:11|ag-u/bundle-U1|PASS|glb,thin-shell,vp5|D2剥离34KB程序化几何收口纯GLB薄壳|移除bundle-geometry.js后舞台JS净降88.6%至7.5KB，dispose几何差值为0，404/超300MB/损坏GLB全部直退V-P5零白屏零转圈|-
TRY|T0003|2026-11-28 23:11|ag-u/bundle-U1|PASS|autofit,damping,glb|D3六格外部SKU自动居中贴底与容差缩放|Box3统一等比缩放与min.y=0贴底通过9款现役+2款异形超大偏心GLB，clip_slot_swap临界阻尼300ms零穿底|-
TRY|T0004|2026-11-28 23:11|ag-u/bundle-U1|PASS|cloudflare,kv,r2,vp5|D4多后端热切换与KV五禁压测|Workers Assets/R2/KV指针三后端零改调用层热切换，超时与503断网直退V-P5，KV五禁拦截6类商业键100%生效|-
TRY|T0005|2026-11-28 23:11|ag-u/bundle-U1|PASS|g0-slot,mobile375,smart-model|D5智能模型G-0只读事件契约零LLM|严守智能模型协议v2.0实现focus_bay/focus_sv/toggle_lid确定性总线，零LLM调用，拦截非法商业键，375px零裁切且sv_agent=off无痕折叠|-
TRY|T0006|2026-11-28 23:20|ag-u/bundle-U1|PASS|damping,glb,hidpi,pbr|D6双合体MV-02轻量阻尼嫁接MV-01三精雕|1560三角120.7KB，16段圆柱200%无折棱，亮钢盖缘粗糙度0.35且3.0mm宽，DPR3x软渲染8帧微摆尖峰0.1187%；因云端无物理GPU已附真机验真HTML与Cursor窄范围TRACK|-
TRY|T0007|2026-11-28 23:20|ag-u/bundle-U1|PASS|cold-p2,color-calibration,lcp|D7校准Cold P2 90度俯视映射卡色差与首屏体积|同源4000-4200K五面柔光箱+ACESFilmic渲染90度俯视WebP，6卡体积从156.5KB降至25.2KB(-83.9%)，S0到S3实测max ΔE2000=0.261<=2.0，375px零横滚且0 WebGL|-
TRY|T0008|2026-11-28 23:20|ag-u/bundle-U1|FAIL|glb,material-merge|D8首轮将bay_collar误归入gunmetal导致槽底变暗|首轮正则将/_collar_mat$/映射到mat_metal_gunmetal，目视复核200%对比图立刻发现6格底框发暗|-
TRY|T0009|2026-11-28 23:20|ag-u/bundle-U1|PASS|draw-calls,glb,material-merge|D8合并37材质槽至12共享PBR槽并静态合批|修正bay_collar归入mat_metal_pewter，用COLOR_0顶点色统一6格M-Proto与SV亮银，材质37->12(-67.6%)、DrawCall 185->55(-70.3%)、体积108.1KB、E2换缝仅改1槽、视觉与D6像素级一致|核对bundle-geometry.js L822原色为p.pewter后改归mat_metal_pewter并重拍100%/200%对比图目视复核
<!-- /TRIES -->

## 4. 成功记录 SUCCESS（SUCC|id|时间|标签|下轮/其他方向可走）
<!-- SUCCESS -->
SUCC|T0001|2026-11-28 23:11|glb,mother-rig|所有生态母体GLB均需显式导出空锚点节点并做往返校验
SUCC|T0002|2026-11-28 23:11|glb,thin-shell,vp5|bundle-geometry.js仅作离线构建工具不入前端包
SUCC|T0003|2026-11-28 23:11|autofit,damping,glb|跨品类SKU商品GLB可直接复用autoFitExternalSkuToBay零改代码入盒
SUCC|T0004|2026-11-28 23:11|cloudflare,kv,r2,vp5|正式改workers前先按04协议走BACKEND申请
SUCC|T0005|2026-11-28 23:11|g0-slot,mobile375,smart-model|后续生态智能模型复用只读事件白名单与独立降级模式
SUCC|T0006|2026-11-28 23:20|damping,glb,hidpi,pbr|物理GPU高DPI真机打开hidpi_real_device_verify.html一键签收
SUCC|T0007|2026-11-28 23:20|cold-p2,color-calibration,lcp|所有Cold P2映射卡均应由同源软盒IBL管线离线导出WebP
SUCC|T0009|2026-11-28 23:20|draw-calls,glb,material-merge|所有多商品组合GLB均可采用COLOR_0顶点色共享2个M-Proto着色器
<!-- /SUCCESS -->
