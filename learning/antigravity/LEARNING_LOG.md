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
REVIEW|2026-11-28 11:11|ag/scene-products-L5v01|glb,hotspot,pbr,r3,tumbler|0
REVIEW|2026-11-28 23:08|ag/scene-products-L5v01|drive,glb,hotspot,pbr,r3,tumbler|0
REVIEW|2026-11-28 23:55|ag/scene-products-L5v01|glb,lod,pbr,r3,tumbler|1
<!-- /REVIEWS -->

## 3. 尝试 TRIES（TRY|id|时间|分支|结果|标签|目标|要点（失败点/通过点）|与已失败路线的不同）
<!-- TRIES -->
TRY|T0001|2026-11-28 11:45|ag/scene-products-L5v01|PASS|glb,hotspot,pbr,r3,tumbler|完成第一个商品 Oil Paintings Coffee Tumbler (prod_scene_tumbler_v01) 3D 建模与 Draco GLB 交付包|独立 2K 圆柱 UV 油画与受控微置换雕刻刻度（1.946x 长宽比补偿避免拉伸）、KHR_materials_clearcoat 0.30、4100K 五面柔光箱与 22 度掠射辅光、9 热点空节点与 4 条内置动画轨零穿模、bbox.min.y=0.00000m 全部通过 WebGL2 实测|-
TRY|T0002|2026-11-28 23:08|ag/scene-products-L5v01|FAIL|drive,glb,hotspot,pbr,r3,tumbler|完成 Coffee Tumbler 首版双端交付落盘|仅本地 git 提交，未推送 GitHub 远端且未上传至 Drive sv-model/scene-products/antigravity/，导致 Drive 交付为空被退回|补齐双端落盘：上传完整产物包与 VERIFY_scene_products.md 至 Drive 并推送 GitHub 远端分支
TRY|T0003|2026-11-28 23:10|ag/scene-products-L5v01|PASS|drive,glb,hotspot,pbr,r3,tumbler|完成 Coffee Tumbler (prod_scene_tumbler_v01) GitHub 与 Drive 双端交付落盘|补齐 verify/ag/VERIFY_scene_products.md、Drive sv-model/scene-products/antigravity/ 全量产物包上传与 chain_check.py 重交付链路验证 PASS，并推送远端分支 ag/scene-products-L5v01|补齐双端落盘：Drive 产物包与 VERIFY 上传 + GitHub 远端推送
TRY|T0004|2026-11-28 23:55|ag/scene-products-L5v01|FAIL|glb,lod,pbr,r3,tumbler|满r3光效与LOD1/LOD2减重及台账复评|1) 满r3底座光外溢仅1.12%/视口0.54%偏弱如r2；2) LOD1贴图仍2K(5.78MB超2.2MB)且LOD2未剥离r3光环导致包围盒偏大且体积2.15MB超350KB；3) VERIFY字节数与协议版本号需与manifest及v3.0严格对齐|为r3底环新增柔和径向衰减透明贴图层使静息外溢落入18%-26%容器/8%-12%视口；LOD1降1K<=2.2MB、LOD2剥离r3光环并降512px<=350KB；自动脚本同步VERIFY与manifest字节数及v3.0版本号
TRY|T0005|2026-11-29 00:10|ag/scene-products-L5v01|PASS|glb,lod,pbr,r3,tumbler|完成满r3舞台光效、LOD1/LOD2减重剥离光环与台账v3.0精确对齐|r3静息舞台光外溢18.22%/视口10.83%且oilBleedPixels=0，补交clip_tumbler_r3_reveal 4关键帧分镜；LOD1降1K至941,672B(0.90MB<=2.2MB)；LOD2剥离r3光环回归真实杯径并降512px至247,164B(241.4KB<=350KB)；VERIFY与manifest字节100%一致且对齐v3.0|为r3底环新增径向透明衰减贴图层；LOD1/2分级降贴图并剥离LOD2光环；自动脚本同步台账
<!-- /TRIES -->

## 4. 成功记录 SUCCESS（SUCC|id|时间|标签|下轮/其他方向可走）
<!-- SUCCESS -->
SUCC|T0001|2026-11-28 11:45|glb,hotspot,pbr,r3,tumbler|继续按 L5@v01 完成 Handmade Filled Chocolate 与 Matcha Nut Crisps 3D 建模及 Scene 页面薄壳接入
SUCC|T0003|2026-11-28 23:10|drive,glb,hotspot,pbr,r3,tumbler|继续按 L5@v01 完成 Handmade Filled Chocolate 与 Matcha Nut Crisps 3D 建模及 Scene 页面薄壳接入
SUCC|T0005|2026-11-29 00:10|glb,lod,pbr,r3,tumbler|顺接推进Step 2：Handmade Filled Chocolate 弱r3 + Matcha Nut Crisps 弱r2 + Scene 网页薄壳
<!-- /SUCCESS -->
