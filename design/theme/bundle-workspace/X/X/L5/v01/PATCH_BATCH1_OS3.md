# 正式批复与路径对齐补丁：Batch 1A + 1B 五项工程疑点裁决（`PATCH-BATCH1-OS3`）

- **签发日期**：2026-12-02
- **适用范围**：Batch 1A（`sv-theme/scene-hub`、`sv-theme/scene-detail`）+ Batch 1B（`sv-theme/bundle-workspace`、`sv-theme/mto`）`L5@v01` 施工执行
- **归档说明**：本文件作为 Batch 1 四份 `L5@v01` 的官方实机路径补充说明，请随 `design/batch1-ab-v01-docs` 一并合入 `main` 并同步至 Google Drive 各模块 `L5@v01/对齐事项/`，作为后续统一 `L4` 复核与 CI 校验的权威依据。

---

## 一、 施工方五项工程疑点逐条正式批复（可直接转发 Antigravity 执行）

### 1. Shopline OS 3.0 物理目录路径对齐（批准按本仓实机规范落位 · 零改动 `web-paths.json`）
- **裁决**：**完全同意**。遵循路径配置协议 `13 v1.0 §1–§4`（模版私有资源路径不固定，固定全局路径严禁非 `gov` 分支改动）与全局协议 `10 v2.0 §4`（语言与 Schema 规范），废除 L5 文本示意性的 `web/assets/`、扁平 `web/sections/*.html` 与 `web/locales/` 写法，统一按本仓 Shopline OS 3.0 实机结构（`learning_log B004`）映射落位，**严禁修改 `web-paths.json`**：

| 并行方向 | 模版 JSON (`web/templates/`) | OS 3.0 同名子目录区块 (`web/sections/<name>/<name>.html`) | 模版静态资源 (`web/public/`) | 多语言与 Schema (`web/i18n/`) |
| :--- | :--- | :--- | :--- | :--- |
| **1A-1 `scene-hub`** | `page.routines.json` | `sv-routine-hub-hero/sv-routine-hub-hero.html`<br>`sv-routine-hub-grid/sv-routine-hub-grid.html` | `public/sv-scene-hub/sv-scene-hub.{css,js}` | `web/i18n/*.json` & `*.schema.json`<br>*(命名空间 `sv_scene_hub.*`)* |
| **1A-2 `scene-detail`** | `page.routine-detail.json` | `sv-scene-hybrid-stage/sv-scene-hybrid-stage.html`<br>`sv-scene-single-pieces/sv-scene-single-pieces.html`<br>`sv-scene-corner-mto/sv-scene-corner-mto.html` | `public/sv-scene-detail/sv-scene-detail.{css,js}` | `web/i18n/*.json` & `*.schema.json`<br>*(命名空间 `sv_scene_detail.*`)* |
| **1B-1 `bundle-workspace`** | `page.bundles.json` | `sv-bundle-atelier-desk/sv-bundle-atelier-desk.html` | `public/sv-bundle-desk/sv-bundle-workspace.{css,js}`<br>*(只读复用既有 `public/sv-bundle/` 驱动)* | `web/i18n/*.json` & `*.schema.json`<br>*(命名空间 `sv_bundle_desk.*`)* |
| **1B-2 `mto`** | `page.mto.json` | `sv-mto-spine-studio/sv-mto-spine-studio.html` | **固定路径** `public/sv-model/mto/` 下新增宿主样式与脚本 *(保留父级 `public/sv-model/mto.js` 兼容不动)* | `web/i18n/*.json` & `*.schema.json`<br>*(命名空间 `sv_mto_spine.*`)* |

---

### 2. 上游 PR #60（`ag/mto-A-L5v02`）未合入 `main` 的衔接策略（锁定方案 A）
- **裁决**：**批准采用方案 A（推荐方案）**。
- **执行次序**：
  1. **第一波立即开跑**：基于当前 `main` 先行启动 **`1A-1 (ag/theme-scene-hub-v01)`** 与 **`1B-1 (ag/theme-bundle-workspace-v01)`**；
  2. **合入上游底座后接力第二波**：待 PR #60（`ag/mto-A-L5v02`，含 `SpaceVanta.models.mto`、`mto-stage-v1c.json`、`catalog-mto-seed.v1.json` 等全局底座）合入 `main` 后，再基于更新后的 `main` 拉起 **`1A-2 (ag/theme-scene-detail-v01)`** 与 **`1B-2 (ag/theme-mto-v01)`**，确保零防御性桩代码冗余、零合并冲突。

---

### 3. 既有 `page.routines.json` / `page.bundles.json` 旧区块替换与留存策略
- **裁决**：**完全同意**。
- **执行边界**：直接将 `page.routines.json`、`page.bundles.json`、`page.mto.json` 切换指向上述新区块，并新增 `page.routine-detail.json`；施工阶段**暂保留旧目录 `web/sections/sv-scene-routine/`、`web/sections/sv-bundle-workspace/` 与 `page.scene.json` 不删除**，防止破坏历史引用或触发路径闸门回退（待全站统一终态 `L4_RESULT: PASS` 发布并配好 301 重定向后，再按 `11 §4` 统一清理）。

---

### 4. `V1` 模版变体裁决（`NO_VARIANT`）与本地测试边界
- **裁决**：**批准本轮统一标注 `NO_VARIANT`，并按本地闸门测试边界执行**。
- **执行边界**：
  1. 依据协议 `06 §3-7` 与 `01 §3`，特批 Batch 1A + 1B 四套模版在本轮首版落盘时统一在各自 `TRACK` 记录 **`NO_VARIANT`**，直接按 `L5@v01` 施工交付（待后续商品/集合/政策 handle 上传至 Shopline 预览沙盒 `space-206e.myshopline.com` 后，再视实机联调需求决定是否单开全局变体）；
  2. 确认本轮**不做 Shopline 在线主题合并上传测试**，施工自检仅执行本地 Playwright 双端（`1440x900` / `375x812`）实测与 `STRICT_HEX=1 scripts/check_gates.sh` 全绿过闸。

---

### 5. 设计文档同步与分支交付节奏（沿用 P0-B 模式）
- **裁决**：**完全同意**。
- **执行边界**：请先以独立 `design/batch1-ab-v01-docs` 分支将 Batch 1 有效设计文档（连同本路径对齐补丁）原字未改合入 `main`，并同步代传至 Google Drive 对应 `sv-theme/<模块>/X/X/` 目录（附 `SHA256SUMS.txt`，登记 `DRIVE_SYNCED: yes`）；随后按上述方案 A 节奏完成并推送 4 条 `ag/theme-*-v01` 分支至 GitHub（附各自 `VERIFY_*_v01.md`），留待与 P0-B 及后续 Batch 2 模版统一提交 Gemini 终态 `L4` 复核。