# VERIFY_MODEL_P3_BEDROCK — Dual Model P3 + Bedrock Fusion 全量联合验收报告

> **[IMPORTANT · R2_LIVE_23_VERIFIED: `pending_cfops_upload`]**
> 2026-12-10 只读探针核验 `assets.spacevanta.com`（CORS 头已放行 `space-206e.myshopline.com`）：4 件 Bundle P3 键与 19 件 MTO P3 `v3/` 键当前均为 HTTP `404`（`0/23` 在线）。**须待 CFOPS 完成 23 件 R2 上传验签后再上传 `SpaceVanta_Bedrock_v1.1_ModelP3_ShoplineTest_2d9709f.zip` 至 Shopline 真机预览，以免触发 `SHA256_MISMATCH`**（若提前上传，故障梯将静默退守 4000K WebP 海报 + 2D 工作台，不阻塞购物车与结账）。

- **目标分支**: `ag/theme-v2-bedrock-deep`
- **起点基线 (`BASE_BEDROCK_SHA`)**: `5058e28950a76dcd3430c1db132095675cf30e14` (`5058e28`)
- **单一原子整合提交 (`HEAD` Code Freeze)**: `2d9709fbcf058e31bbd3d687fba2c7cd26719b10` (`2d9709f`)
- **合并输入源验证**:
  - Bundle P3 (`cx-p3/bundle-B-v2-hardening`): `478dbc3d70` + `P3_PATCH.diff` (`sha256: 6e26f6812764c8e44aece79014cf0ea37624dead88a0987254bee7a4d05bced9`, 13 路径)
  - MTO P3 (`cx-p3/mto-A-v2-hardening`): `5b291439ab` + `P3_PATCH.diff` (`sha256: aaffe9325b0876d5535924aad42802236fbc1ff4e48b58fb29cf5d6dbbfab4ce`, 23 路径)
  - 仓库外临时目录无损展开、零路径冲突并入；同步更新 8 份 `MODEL_MANIFEST.json`、`asset.json` 与 `SHA256SUMS.txt`，23/23 `.glb` 实盘 SHA-256 与双 Profile (`bundle-tray-b.v2.json` / `mto-stage.v2.json`) 100% 吻合。
- **定向解锁留痕**: `[APPROVED_BY: user]` 仅对 `web/public/sv-core/sv-eco-store.js` 的 `dedupeSlots` 增加 2 行安全复制（`engraving_text` `<= 24` 字、`finish` `<= 32` 字），提交封账后立即恢复冻结态。其余 17 个 Stage 1 `L5@v02` 冻结文件、`sv-fx-source-core.js`、`sv-tpl-runtime.js`、`sv-customer-help.js`、`web/theme.config.json`、`links/LINKS.md`、`workers/`、`contracts/`、`protected-data.json`、`design/`、`web/templates/`、`tools/TOOL_POLICY.json`、`.gitignore`、`/checkout*` 全部严格 `0 bytes diff`。
- **机器遥测证据**: `verify/ag/model_p3_bedrock_report.json`
- **门禁与硬锁回执**: `verify/ag/GATE_AND_DIFF_RECEIPT_MODEL_P3_BEDROCK.txt`

---

## 1. 核心验收矩阵（12/12 全部 PASS）

| 验收维度 | 关键实测指标 | 结论 |
| :--- | :--- | :---: |
| **纯声明式首屏 (State 0)** | `/en-us/bundles` & `/en-us/mto`: `engineJsRequests === 0`, `rendererJsRequests === 0`, `glbRequests === 0`, `CLS === 0`, WebP 4000K 海报首屏加载 HTTP `200`, `openBtnSize: 179×44px (>=44×44px)` | **PASS** |
| **Shopline `asset_url()` 延迟加载** | Bundle 与 MTO 宿主均补齐 `data-sv-msp-renderer`；点击开台后 `sv-model-space-source-v1.js` (`15,274 B gz`) 与 `sv-model-space-renderer.js` (`28,587 B gz` ESM) 均返回 HTTP `200` (`application/javascript`)；MTO 动态同步 `shared_bundle_profile` (`card_model_sha256: d0e8aced...`, `guest_bundle_container.lod0: 7eefd480...`) | **PASS** |
| **跨模型三性回显 + 3s Undo** | MTO Track A 输入 `"P3 STUDIO"` + 选择 `"ceramic"` → 触发 T4 单上下文客串 (`drawCalls: 6 <= 8`, `webglContexts: 1`, `llmCallsCount === 0`) → 切至 `/en-us/bundles`：3D 槽位轨 (`small`: `P3 STUDIO · ceramic` 以 `max-inline-size: 6ch` / `36.64px` 省略且 `aria-label` 完整)、Info 抽屉、2D 工作台三处均转义回显 `"P3 STUDIO · ceramic"`；删除后 3 秒 Undo 完整恢复刻字与饰面 (`1 → 0 → 1`) | **PASS** |
| **5 轮 `dispose()` 零泄漏** | 连续 5 轮开台/收台：`openContexts: 1`, `closedContexts: 0`, `maxContextsSeen === 1`, 零 WebGL 上下文/显存泄漏 | **PASS** |
| **6 类故障 <= 3000ms 静默退守** | `MISSING_ANCHOR` (`34ms`), `SHA256_MISMATCH` (`30ms`), `MALFORMED_PROFILE` (`10ms`), `TIMEOUT_3000MS` (`2432ms <= 3000ms`), `UNTRUSTED_R2_ORIGIN` (`24ms`), `WEBGL_CONTEXT_LOST` (`94ms`) — 全部静默退守 `2d-minimal`（WebP 海报 + 2D 工作台可见、`storePreserved: true`、`webglContexts: 0`、`z1Static: true`） | **PASS** |
| **CPU 4× 与 SEO 4 态隔离** | CDP CPU `4×` 节流空闲 `>50ms` 长任务 `=== 0`；`SVSeoIsolationSentinel` 4 态 `hashMatched: true`, `driftPct === 0.0%` | **PASS** |
| **文案、区域关税与零内部词** | Track A 使用 `"7-Day Dispatch"`（零 `"7-Day Express"`）；Track B 仅展示 `"$0.00 · up to 3 business days (72h) Research Processing Days"`（零 `"100% customizable"`）；零内部工程词 (`SV-MODEL-MTO` / `Beat 1/2/3`)；US & CA 重型厨柜 (`kitchen_joinery`) 自动阻断，GB 放行 | **PASS** |
| **地基既有业务零回归** | Stage 4-B Privilege v2 (`/pages/privilege` S1–S3 实网连通、Bundle S1 状态条显示、Cart 4B 邮编/运费/FSP v2 正常且 `waapiAnimationsOnZ1Count === 0`)、`/en-ca/` 纯器物底图 `01-main-17.jpg` + `CAD` + 零 `HK$`、Batch 2 Vision FX-Space 单焦点仲裁 (`maxContexts <= 1`) 全部 PASS | **PASS** |
| **Mobile 375px (@ DPR3)** | MTO Beat 2 清晰蓝缝 & 无穿卡 (`overflowX: 0`)；Bundle 46mm 翻卡展示英文背标 (`CNAS-2026-P505`) + `6ch` 省略刻字 (`overflowX: 0`)；2D 最小工作台 WebP 海报 + `"P3 STUDIO · ceramic"` 回显 + 静态 Z1 (`overflowX: 0`, `webglContexts: 0`) | **PASS** |
| **23/23 GLB 校验与画质铁律** | `gltf-validator` 23/23 全部 `0 errors / 0 warnings`；5 张 WebP 海报/图版 + 8 张实机截图 `totalPureWhitePx === 0`；视口金属占比 `<= 8%`；`pageErrorsCount === 0`, `consoleErrorsCount === 0` | **PASS** |

---

## 2. 8 张拆散实机验收截图（全量 `0px #FFFFFF`）

### Desktop `1440×900`（5 张）
1. `verify/ag/screenshots/model-p3-bedrock/01_bedrock_bundle_state0_webp_and_s1_banner_1440x900.png` — Bundle State 0 4000K WebP 静态海报 + Stage 4-B Privilege Option A 状态条 + `0` 引擎/GLB 请求（`pureWhitePixels: 0`）
2. `verify/ag/screenshots/model-p3-bedrock/02_bedrock_bundle_3d_open_and_engraving_echo_1440x900.png` — Bundle 72° 开盖 + 槽位轨 `P3 S...` 与 Info 抽屉回显 `"P3 STUDIO · ceramic"`（`pureWhitePixels: 0`）
3. `verify/ag/screenshots/model-p3-bedrock/03_bedrock_mto_overview_and_beat2_sintering_1440x900.png` — MTO 1+4 舞台台基 `HS_SV_CREST` 铭牌断口 + 2.4mm 激光等高烧结与 `"P3 STUDIO"` 刻字预览（`pureWhitePixels: 0`）
4. `verify/ag/screenshots/model-p3-bedrock/04_bedrock_mto_t4_bundle_cameo_clean_1440x900.png` — MTO T4 单上下文 Bundle 客串，光学井与 6 格礼盒洁净入盒（`drawCalls: 6 <= 8`, `pureWhitePixels: 0`）
5. `verify/ag/screenshots/model-p3-bedrock/05_bedrock_bundle_ca_nonfood_and_cart4b_privilege_1440x900.png` — 左：`/en-ca/pages/bundles` 纯器物 `01-main-17.jpg` 与 `CAD` 非食品回归；右：`/en-us/cart` Cart 4B 运费/邮编/Privilege 零回归（`pureWhitePixels: 0`）

### Mobile `375×812 @ DPR3`（3 张）
6. `verify/ag/screenshots/model-p3-bedrock/06_bedrock_bundle_mobile375_flip_and_echo.png` — 375px Bundle 46mm 翻卡背标 + `6ch` 省略刻字（`overflowX: 0`, `pureWhitePixels: 0`）
7. `verify/ag/screenshots/model-p3-bedrock/07_bedrock_mto_mobile375_beat2_and_calipers.png` — 375px MTO 清晰蓝缝烧结 & 定制抽屉无穿卡（`overflowX: 0`, `pureWhitePixels: 0`）
8. `verify/ag/screenshots/model-p3-bedrock/08_bedrock_2d_fallback_and_z1_static_mobile375.png` — 375px 2D 工作台 WebP 海报 + `"P3 STUDIO · ceramic"` 回显 + 静态 Z1 栏（`overflowX: 0`, `webglContexts: 0`, `pureWhitePixels: 0`）

---

## 3. R2 23 文件只读探针状态与 Shopline 预览包说明

- **R2 探针结论**: `R2_LIVE_23_VERIFIED: pending_cfops_upload`（`http_200_count: 0 / 23`, `sha_matched_count: 0 / 23`, CORS 已验证返回 `space-206e.myshopline.com`）。
- **已导出本地预览包**:
  - 全量 Shopline OS 3.0 主题测试包：`delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.1_ModelP3_ShoplineTest_2d9709f.zip`（`2,996,023 B`, `145` 条目, `22` 个 `sections/<name>/<name>.html` 规范目录, SHA-256: `0a36e1682a2d5c4567ee072fdffb2de36b5f6e1d55470c03cb0dbb0906633a6b`）
  - 纯前端增量包 (`5058e28..2d9709f`)：`delivery/ag-theme-v2-bedrock-deep/packages/ModelP3_BedrockFusion_WebIncrement_2d9709f.zip`（`1,917,453 B`, 新增 `21` / 替换 `5` / 删除 `0`, SHA-256: `54b4d8aa8b2606c07266cde32a12f9c8170e0c95482997a8a0b40c79cfdff027`）
- **快速原子回滚**: `git revert 2d9709f` 即可单步复原至 `5058e28`（同步恢复 `sv-eco-store.js` 冻结态）；R2 侧严禁覆盖或删除历史 `v2/` 与 `v3/` 对象。
