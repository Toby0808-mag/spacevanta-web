# PATCH_R2_STAGE4A_VISUAL

- **执行分支**: `ag/theme-v2-bedrock-deep`（基于 Batch 1 `ffa5a73` + Batch 2 `2dca213` + `PATCH_R1` `2708439` 视觉收口补丁；不切 `main`，不 `push origin`）
- **复核补丁范围**: 全量闭环 Gemini 20/20 全量目视复核指出的 8 项视觉收口点（`V-01 ~ V-08`），全部 12 张受影响实机 PNG 均已刷新并目视逐张核验，20/20 张全量保持 `0 px #FFFFFF`
- **同步刷新报告与数据**:
  - `verify/ag/VERIFY_STAGE4A_BATCH1_VISUAL_COPY_SEO.md` & `verify/ag/stage4a_batch1_report.json`
  - `verify/ag/VERIFY_STAGE4A_BATCH2_INTERACTION_3PROP.md` & `verify/ag/stage4a_batch2_report.json`

---

## 1. 硬红线与只读隔离锁核验（全绿）

| 核验项 | 目标门禁 | 实测结果 | 状态 |
| :--- | :--- | :--- | :---: |
| 18 个 Stage 1 `L5@v02` 冻结文件 Diff | `0 bytes` | `0 bytes` | PASS |
| `web/public/sv-driver/fx/sv-fx-source-core.js` | 只读不改（`10,738 B` gz） | `0 bytes diff`（`10,738 B` gz） | PASS |
| `web/theme.config.json`（Stage 4-B 锁） | `0 bytes diff` | `0 bytes diff` | PASS |
| 现存 Bundle P1/P2 只读核心模型与脚本 Diff | `0 bytes` | `0 bytes` | PASS |
| 20 张双端 PNG 纯白 `#FFFFFF` 像素总数 | `0` | `0`（Batch 1: `0` + Batch 2: `0`） | PASS |
| Console Errors / Page Errors | `0 / 0` | `0 / 0` | PASS |

---

## 2. V-01 ~ V-08 逐项视觉收口核验

### V-01 [阻断] · 修复 Bundle 靶机双端 3D 舞台空白 & `From Home Hero` 气泡叠压（`B2-03`、`B2-08`）
- 在通用外壳 `web/sections/sv-spatial-studio-shell.html` 为 `Interact with 3D Stage` 补齐 `data-sv-ascend-trigger` 绑定，并在 `web/public/sv-templates/sv-surface-debox-v2.css`（`@layer sv.template`）为空闲态舞台补充 4000K 兜底海报背景；同时修复 Apple Silicon 无头浏览器 WebGL2 启动参数（改用原生 Metal ANGLE），并在截屏前填充 3 件商品卡。
- 重拍 `03_bundle_3d_sfx2_coexist_desktop_1440x900.png` 与 `08_bundle_3d_375px_fov36_mobile_375x812.png`：双端均清晰呈现 4000K 微倒角 3D 立体卡、`01 ● 02 ● 03 ●` 标尺锚点与底部 Dock（`3 / 6 pieces · Save 5% · $62.70`，`ascendCls === 0`）。
- 将 `From Home Hero` 到达回显条改回 `<main>` 顶部行内胶囊（由全屏 3D 升维层自然覆盖），彻底消除对右侧 `Matcha Nut Crisps` 列表行与底栏的叠压。

### V-02 [阻断] · 修复书签原生灰框按钮 & 全站 `.sv-btn` `notranslate` 双倍词距（`B2-07`、`B1-06`、`B1-07`、`B1-01/02`）
- 在 `web/public/sv-driver/fx/component/sv-fx-sfx2-components.css`（`@layer sv.template`）为 `.sv-guide-bookmark > button[data-sv-guide-trigger]` 补齐完整样式重置（`appearance: none; background: transparent; border: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; color: var(--sv-ink); font: inherit; text-align: left; cursor: pointer;`），彻底消灭原生灰色方框与 `note+` 粘连。
- 将 `.sv-btn` 及相关 CTA 按钮调整为 `display: inline-block; padding: 11px 20px; line-height: 1.35; text-align: center;`，彻底消除 Flex `gap` 包裹 `<span class="notranslate">` 造成的双倍词距（`Explore Scene Setups`、`Build Your Bundle (5–10% Off)`、`Edit in 3D Bundle Box` 词距均恢复自然单空格）。

### V-03 [阻断] · 修复 Cart 4B 裂图、禁用小号蓝字链接并补拍桌面书签实景（`B2-02`）
- 修复 `web/public/sv-templates/sv-tpl-cart.js` 默认示例商品缩略图指向本地 4000K 样本（`scene-coffee-4000k.webp` & `scene-choco-4000k.webp`）并补齐 `onerror` 兜底，实测 `thumbsOk: true`（`img.complete && img.naturalWidth > 0`）。
- 在 `web/public/sv-templates/sv-tpl-cart.css` 将 `.sv-cart-z4-dock a`（`+ Add Piece`）由 `--sv-seam` 改为 `var(--sv-ink)` + 下划线（`addPieceColorNotBlue: true`）。
- 将 Cart 4B 眉标润色为 `PARCEL REVIEW · DUTIES-PAID ORDER SUMMARY`，重拍 `02_cart_4b_guide_bookmark_desktop_1440x900.png` 清晰呈现指导书签展开态（V-B 2px 暖浮 + V-A 1.5px 左侧蓝缝线，`z1GapPx: 875`）。

### V-04 [阻断] · 替换 Journal 错配“海盐黑胡椒”图与卡通袋图（`B1-05`）
- 在 `web/sections/sv-page-journal-v2.html` 将 `GUIDE 01` 替换为 `home-hero-4000k.webp`（手动咖啡磨豆机洁净 4000K 样本）、`GUIDE 02` 替换为 `mto-matcha-4000k.webp`（白釉茶碗与竹茶筅 4000K 洁净器物图）、`GUIDE 03` 替换为 `scene-choco-4000k.webp`（手工黑巧礼盒），清零错图与卡通包装。

### V-05 [重要] · 彻底闭合 `/en-ca/` 双端首月非食饮图文一致性（`B1-02`、`B1-07`）
- 在 `web/sections/sv-page-home.html` 与 `web/public/sv-templates/sv-tpl-home.js` 为 `/en-ca/` 双端切换纯器物 4000K 主图（`mto-matcha-4000k.webp`，移除冰咖啡与咖啡豆）、眉标切为 `DONGGUAN TABLETOP & CRAFT STUDIO`、底部生态带第 4 项 `Privilege` 副标切为 `Studio member perks`。

### V-06 [重要] · 补拍 Lab 档案抽屉展开态与 `3s Undo` 实景，弱化原始 26 位 ID（`B2-05`）
- 在 `web/public/sv-templates/sv-tpl-peripheral.js` 移除卡片外层 26 位原始 `ID: 1607...`（实测 `cardSurfaceRaw26DigitIds: 0`），表面仅展示清晰批次号与 `CNAS / PONY Verified`，完整 SKU ID 收进抽屉详情区。
- 在 `web/sections/sv-page-lab-reports-v2.html` 绑定 `inline:archive-drawer` 与 `inline:undo-toast`，重拍 `05_lab_drawer_undo_desktop_1440x900.png` 完整呈现点击 `Inspect Batch` 后的档案抽屉展开态与左下角 `3s Undo` 蓝缝进度条（`drawerOpened: true`、`undoToastVisible: true`）。

### V-07 [重要] · 修复 2D 兜底页矛盾双按钮、补齐到达回显入镜并去工程词（`B2-09`）
- 在 `web/public/sv-templates/sv-tpl-runtime.js` 的 `syncViewToggleButtons()` 中，当 `view_mode === '2d'` 时自动隐藏 `[data-sv-3d-engage-btn]`（`engageBtnHiddenIn2d: true`），仅保留单一清晰的 `Return to 3D Stage` 切换芯片。
- 将 `sv-spatial-studio-shell.html` 中的 `2D Parallel Selector` 改为自然买手英文 `Quick Studio Selector`；重拍 `09_2d_fallback_arrival_echo_mobile_375x812.png`，顶部 `From Home Hero · Track: express` 轻回显胶囊清晰可见且零遮挡。

### V-08 [细节] · 清洗 About 内部品牌词 & 修复 Mobile 客服长邮箱断字（`B1-04`、`B2-10`）
- 将 `web/sections/sv-page-about-v2.html` 第二张卡内部术语替换为 `Crafted in Dongguan · Delivered duties-paid to US, UK & Canada`。
- 在 `web/sections/sv-page-trust-policy-v2.html` 与 `web/public/sv-templates/sv-tpl-peripheral.css` 为 `customer_service_center@spacevanta.com` 增加独立行类 `.sv-support-email`，彻底消除 `375px` 移动端折行孤字 `m`；确认 `Trust/Policy` 属 `policy-lite` 静默页（零动态书签，书签视觉以 `B2-02` Cart 4B 与 `B2-07` Cart Preview 为准）。
