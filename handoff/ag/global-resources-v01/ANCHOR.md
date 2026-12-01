GOAL: 完成全局资源整合分支 `ag/global-resources-v01` 的 v14 三模块打回修复（1. 模型状态确认与优化：Bundle 单层零穿模 + Don't want it 移出区 + 候选优先 & MTO 1+4 独立方块；2. PDP/Collection/Cart Sline 重写 + 默认模板替换 + 旧骨架清理 + `/collections` 重定向至 `/collections/all`；3. Hero-Bridge Scene 轮播 + 屏幕正中无背景板浮空 3D 独立空间）。

PROGRESS:
- [已完成 · v11–v13] 协议 15/16 对齐、全局页与模型拉入、Sline 空 `if` 与 `{{#for limit:4}}` 编译修复、R2 路径对齐、SoftFX 1.0 `sv-seam-field` 全局挂载。
- [已完成 · v14-1 模型状态与交互优化]
  - **Bundle**：解剖 `Child_Tray.glb` 定位两层穿模根因为合批网格 `d8_bay*_item_mat_mproto_*` 未隐藏；在 `sv-glb-stage.js` 先测局部 `Box3` 再同时隐藏 `mproto_*` 与 `d8_bay*_item_mat_mproto_*`，实现单层零穿模；重构 `sv-home-core-showcase.js` 新增顶部 6 槽状态条 + 「Don't want it」拖拽/点击移除区，下方选择卡优先展示不在盒中的商品。
  - **MTO（并行双保险）**：生成并导出 1 中心独立主方块 + 4 四周对齐独立小方块新 GLB（`assets/3d/ecosystem/mto/SV_MP_MTO_STAGE_V1C_v01[_lod1|_lod2].glb` + `MODEL_MANIFEST.json`，打包 `mto-blocks-r2-upload-v14.zip` 上传 Drive）；`sv-glb-stage.js` 同时内置同源 1+4 独立方块保底，点击四周小方块即切换中心主方块展示。
  - 已重新 esbuild 打包 `sv-glb-stage.bundle.js` 并通过 Playwright WebGL 实图验证。
- [已完成 · v14-2 PDP/Collection/Cart Sline 重写 + 默认模板 + All Collections 重定向]
  - 重写 `sv-global-pdp.html` / `sv-global-pdp.js`：采用 `{{#component "image" data=product.featured_media /}}`、多图缩略图真实切换、`product | get_variants()`、`{{{ product.description }}}`，彻底清除所有硬编码铝加工/Kuroda/Matte Gunmetal 假文案。
  - 重写 `sv-global-collection.html`：修复 `{{{ collection.description }}}` 转义、4:5 真实商品图渲染、空 `vendor` 隐藏、`get_variants()` 多规格判断。
  - 提升 `sv-global-pdp` / `sv-global-collection` / `sv-global-cart` 为默认 `product.json` / `collection.json` / `cart.json`，删除 8 个旧骨架/冗余副模板。
  - 新增 `sv-collections-redirect`，将 `collections_all.json`（`/collections`）重定向至 `/collections/all`（保留 All Products 正常可用）。
- [已完成 · v14-3 Hero-Bridge 优化]
  - Playwright 重新渲染 4100K 暖纸底 `tumbler-poster.png`（消除黑底割裂）；`sv-hero-bridge.js` / `.css` 改为单主视觉 Scene 轮播舞台；点击升维改为 `data-sv-overlay-kind="float-3d"` + `transparentBg: true` 的屏幕正中无背景板浮空 3D 空间（同步统一 `sv-driver-hub.js` `promoteModal`）。

CONSTRAINTS:
- 严格遵循 `AGENTS.md`、`docs/protocols/00_总协议_v3.0.md`、`contracts/GLOBAL_LAYER_CONTRACT.md` §一–四、`15_配额纪律协议_v5.0.md`、`16_上下文接力协议_v1.0.md`。
- 不碰 Checkout 源码/布局；品牌词 `Space Vanta` / `SpaceVanta` 锁 `translate="no" class="notranslate"`；零裸 hex；zip 根目录不含 `README.md` / `.DS_Store` / `_trial/`。
- `Matcha Nut Crisps`（`sku_matcha_nut_crisps`）已永久取消。
- 仅在用户确认后合入 `main`，当前工作均在 `ag/global-resources-v01`。

BRANCH_OR_PATH:
- GitHub 分支：`ag/global-resources-v01`
- 规范与学习：`contracts/GLOBAL_LAYER_CONTRACT.md`、`learning/antigravity/LEARNING_LOG.md`
- 最新 Drive 主题包：`spacevanta-treat5-live-v14.zip`（File ID: `1tWczLawklrAveqfkqNhRUvib55FtoogJ`，Parent: `0AGu6DP2umvJSUk9PVA`）
- MTO 独立方块 R2 替换包：`mto-blocks-r2-upload-v14.zip`（File ID: `1a24WwGZfCBrD9gpkcBCpQuVRxn4bjIM6`，Parent: `0AGu6DP2umvJSUk9PVA`，解压覆盖 R2 `assets/mto/`）
- 锚点路径：`handoff/ag/global-resources-v01/ANCHOR.md`

NEXT:
1. 用户上传 `spacevanta-treat5-live-v14.zip` 至 Shopline OS 3.0 实机验收（Home Hero-Bridge 轮播 & 浮空 3D / Bundle 单层零穿模 & Don't want it / MTO 1+4 独立方块 / PDP & Collection & Cart 默认模板 / `/collections` 重定向至 `/collections/all`）。
2. 用户按需将 `mto-blocks-r2-upload-v14.zip` 内 4 个文件覆盖上传至 R2 `assets/mto/`（未上传前代码保底也会立即呈现 1+4 独立方块）。
3. 实机验收通过并获用户批准后合入 `main`。

UPDATED: 2026-12-01 16:20
