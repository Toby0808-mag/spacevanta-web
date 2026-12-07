# VERIFY_THEME_V2_STAGE3_PATCH — Stage 3 纯前端地基补牢验收报告（零改动 18 冻结地基 · 零后端依赖）

- **执行分支**：`ag/theme-v2-stage3`（纯前端微观补牢，不触碰后端 Worker 路由与 `web/theme.config.json`）
- **施工依据**：`SpaceVanta_Stage3_Patch_And_Stage4A_ZeroBackend_Package_v1.0.zip` → `01_stage3-patch/STAGE3_PREFLIGHT_PATCH_ORDER.md` & `STAGE3_PATCH_SPEC.json`
- **核验对象（`CHECKED_AGAINST`）**：
  - `web/public/sv-copy/metadata-c03-v1.json`
  - `web/public/sv-templates/sv-tpl-runtime.js`（`v1.8.3`）
- **决策锁定**：`POOL-12` About & Journal 锁死 `760px`（零 `CR`，`web/layout/theme.html` 永久不动）；Stage 4-B 后端路由切流项全部暂缓至 Codex 封板后热插拔。

---

## 1. 四处纯前端焊点逐项实测（Playwright Chromium 1440×900 实机无头验证）

| 焊点 | 修改文件 | 实装变更 | 实机实测结果 | 判定 |
| :-: | :--- | :--- | :--- | :-: |
| **S3-P1** | `web/public/sv-copy/metadata-c03-v1.json` | 将 `16077903942110866329511170`（`Oil Painting Insulated Coffee Tumbler – 480ml`）的 `pool_number` 由 `null` 修正为 `4` | 切 `/en-ca/pages/bundles` 调用 `SVEcoStore.addSlot(mergeItemWithC03({ product_id: '16077903942110866329511170' }))` 返回 **`{ ok: true, box_id: "box-1", summary: { count: 1, formatted_total: "C$0.00" } }`**（彻底消除 `CA_POOL_LOCKED` 误锁） | **PASS** |
| **S3-P2** | `web/public/sv-copy/metadata-c03-v1.json`<br>`web/public/sv-templates/sv-tpl-runtime.js` | 保留 5 款真 R2 主模型与 38 款池内商品 `model_id_v03: null` 不变；全部 32 条 `"mproto_2d_card_only"` 统一替换为 `"spatial_3d_card_instanced"`（含 `sv-tpl-runtime.js` 兜底默认角色与元数据策略声明，全库残留 `mproto_2d_card_only === 0`） | `totalItems: 43`、`realR2Count: 5`、`mprotoRemaining: 0`、`spatialCardCount: 32`（另含 1 条 `scene_featured_2d` 与 5 条 `standalone_2d_only` 共 38 款 `model_id_v03: null`） | **PASS** |
| **S3-P3** | `web/public/sv-templates/sv-tpl-runtime.js`（`v1.8.3`） | ① 新增 `resolveValidPoolNumber()` 保护 `mergeItemWithC03()` 与 `normalizeCatalogItem()`，空池号保持 `null` 严禁 `Number(null) === 0`；② `bindMarketHeaderSync()` 删除无效 `s.subscribe(...)`，改为监听全局 `window` 事件 `sv:eco:change` | ① `mergeItemWithC03({ product_id: '16078190337813320897061170', pool_number: null }).pool_number === null`、`UNKNOWN-SKU` 同为 `null`；② 调用 `SVEcoStore.setMarket('en-gb')` 后，页眉 `<select>` 由 `en-ca` 立即实时同步为 **`en-gb`** | **PASS** |
| **S3-P4** | `web/public/sv-templates/sv-tpl-runtime.js`（`v1.8.3`） | 双向镜像 `SVEcoStore.getState().view_mode` 与 `localStorage['sv_view_pref_v2']`（`'2d-minimal'` ↔ `'2d'`，`'3d-spatial'` ↔ `'3d'`）；页面加载、`sv:eco:change` 与 `storage` 事件自动回显 `[data-sv-view-toggle]` 的 `aria-pressed` 与按钮文案 | ① 在 `/pages/bundles` 点击 `List View (2D)` 后立即切至 `data-sv-view-mode="2d"`、`localStorage['sv_view_pref_v2'] === "2d-minimal"`、`aria-pressed="true"`、文案 `"Return to 3D Stage"`；② 跨页跳转 `/pages/mto` 自动回显 **`mode: "2d"` / `pref: "2d-minimal"` / `aria-pressed="true"` / `"Return to 3D Stage"`**；③ 切回 3D 后跳回 `/pages/bundles` 自动回显 `"List View (2D)"` 与 `"3d-spatial"` | **PASS** |

---

## 2. 红线与 CI 门禁核验

| 核验项 | 目标 | 实测结果 | 状态 |
| :--- | :--- | :--- | :-: |
| 18 个 Stage 1 `L5@v02` 冻结地基文件 | 严格 `0 bytes` 改动 | `git diff origin/main...HEAD -- <18 frozen files> \| wc -c` = **`0`** | **PASS** |
| 仅改 2 个非地基文件 + 本验证报告 | 严禁越界触碰 `workers/`、`contracts/`、`design/`、`theme.config.json`、`/checkout*` | 本次补牢仅改 `metadata-c03-v1.json`、`sv-tpl-runtime.js` 及配套验证/元数据文件，零后端触碰 | **PASS** |
| JS / JSON 语法与运行时零报错 | `0` 语法错、`0` `pageErrors` | `node --check` PASS、`json.tool` PASS、Playwright `pageErrors: []` | **PASS** |
| 全量 CI 门禁（`STRICT_HEX=1`） | 12/12 PASS | `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag/theme-v2-stage3` → **`OK: gates passed (ag)`** | **PASS** |

---

## 3. 暂缓至 Stage 4-B 项（按补牢单严格保留不动）
- `fetchWorker('privilege')` → `fetchWorker('promotion')` 对齐
- `fetchCatalogV2` 路由优先级调整与 C-03 await 排序
- `web/theme.config.json` 生产 Worker 域名与白名单切流

> 结论：Stage 3 纯前端地基补牢 **100% PASS**，已封板作为 `ag/theme-v2-stage4a` 零后端依赖轨施工基线。
