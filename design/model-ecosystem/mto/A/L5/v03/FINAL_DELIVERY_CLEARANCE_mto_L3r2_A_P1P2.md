# 正式批复与协议 11「先清后交」三端交付指令书 · MTO 序列 A（`L3r2-A · L5@v03` · P1+P2）

- **签发日期**：2026-12-04
- **用户拍板**：`APPROVED_BY: user` — 正式批准采用 MTO 序列 A（`L3r2-A`）P1 工业精度精雕与三锚点可视化映射 + P2 统一 1+4 空间升维悬浮态与四向联动（`ag-u/mto-A-p1-p2-trial` @ `82bf441`，PR #108），放行主干晋升、沙箱清场与协议 11 v2.0 三端正式交付。
- **L4 放行依据**：`L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md`（`L4_RESULT: PASS`）
- **新定型不可变交付树**：`sv-models/生态业务模型/mto/A/V1/L5@v03/正式交付/`（既有 `v01` 资产、`L5@v01` 与 `L5@v02` 永久封存不动）

---

## 一、严格执行次序（先设计/治理入主干 → 再晋升并流与微校准 → 再彻底清场 → 最后三端同发）

### Step 1 · 设计侧（`design/`）与治理侧（`gov/`）前置合入 `main`
1. **`design/` 分支原字落盘（满足 CI `delivery_final.py check` 要求 L4 记录在 `base`）**：
   - 将 `L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md` 双落盘并合入 `main`：
     - `design/model-ecosystem/mto/A/L4/L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md`
     - `sv-models/生态业务模型/mto/A/V1/L4/对齐事项/L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md`（同步保留 `sv-models/生态业务模型/mto/A/L4/对齐事项/` 对齐位）
2. **`gov/` 分支配额实结与采用批复回写（非叠加，AB 共享周池）**：
   - 回写 `.actual.md` 与 `quota/LEDGER.md`：
     - `requests/P1/mto-A-precision-anchors-detail-p1.actual.md`：`CAP: 1,680,000` · `ACTUAL_TOKENS: 1,468,000`（节余 `12.6%`）
     - `requests/P2/mto-A-spatial-float-multidim-p2.actual.md`：`CAP: 2,800,000` · `ACTUAL_TOKENS: 2,557,000`（含基线 `2,412,000` + L4 路径 A 补件 `145,000`，节余 `8.7%`）
     - `requests/V1/mto-A-spatial-float-selector-upgrade-v1`：维持 `SUPERSEDED_BY_P2`（`ACTUAL_TOKENS: 0`，不叠加）
     - 合计实耗：**`4,025,000 / 4,480,000 CAP`**（约 `0.96%` AB 共享周池，节余 `+455,000 CAP`）。

### Step 2 · 施工分支（`ag/mto-A-L5v03`）主干晋升、并流与 2 项微校准
从最新 `main` 拉取正式收口分支（如 `ag/mto-A-L5v03`），将 `ag-u/mto-A-p1-p2-trial` @ `82bf441` 经 L4 验证通过的 20 份 `.glb`（含冻结 `SV_MOTHER_MTO_v01.glb`）、7 份 Cold 2D `.webp`、双 `MODEL_MANIFEST.json`、`mto-stage-v1c.json`、`catalog-mto-seed.v1.json`、`sv-mto-float.css` 及升级后驱动与模板晋升至生产路径，同时执行：
1. **修复 `sv-home-core-showcase.js` `mto-exit` 传参**：将 `buildZeroResetUrl({ baseUrl: rawHref, market: currentMarket() })` 改为 `buildZeroResetUrl(svModelsExit.mto.activeSelection, rawHref)`。
2. **与 Bundle 序列 B（`L3r2-B · L5@v03`）共享全局驱动层无损融合**：
   - 无损合并 `web/public/sv-driver/{sv-driver-hub.js,sv-glb-stage.js,catalog-adapter/CatalogFeedAdapter.js,fx/model/sv-fx-model.js,fx/REGISTRY.json}`，严禁直接覆盖任何一方改动（确保 Bundle B `trayLodSha256`、`SVBundleUnifiedDriver`、`tasting_sachet`、`buildAspectSafeLabelTexture`、`bundle-tray-b.json` 与 MTO A `openSpatialFloat`、三锚点实时可视化、`mto-stage-v1c.json`、双挂点 `SFX-3`、Defense #4 同时完整留存）；
   - 重新执行 `esbuild` 编译合一版 `web/public/sv-driver/sv-glb-stage.bundle.js` 并快速复验 Bundle + MTO 双业务无损；
   - 核对 `web/public/sv-driver/fx/REGISTRY.json` 已登记 `svfx-mto-stage-v1c` 新版 `model_sha256`（`f9bab4d773f64398ee2916be2c003989a4ce06e78128f42717146784e81958d6`）；
   - 严守红线：零触碰 `checkout*`、`protected-data.json`、线上 `workers/mto-status`、`SV_MOTHER_MTO_v01.glb`、`v01` 资产、`L5@v01` 与 `L5@v02`；`mto-model` 与 `catalog` 按现行 `links/LINKS.md` 边界执行不擅改。

### Step 3 · 彻底清场 + CI 总闸全绿 + 签发 `FINAL.md`
1. 彻底删除 `SCOPE` 范围内全部 `_trial/` 目录（含 `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/`、`u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/_trial/`）、临时测试脚本与 `*.bak / *.old / *~ / .DS_Store` 残留；保留不可变 `L5@v01`、`L5@v02` 与新落成的 `L5@v03`。
2. 在 `delivery/ag-mto-A-L5v03/MANIFEST.md` 登记 `GEMINI_DRIVE_UPLOAD: ACTIVE`，补齐 `TOOLS.md` 与 `GLOBAL_SCAN.md`。
3. 签发 `delivery/ag-mto-A-L5v03/FINAL.md`：
```text
ITEM: model-ecosystem/mto-L3r2-A
TREE_PATH: sv-models/生态业务模型/mto/A/V1/L5@v03/正式交付/
SCOPE: assets/3d/ecosystem/mto/
SCOPE: assets/3d/products/mto/
SCOPE: web/public/sv-model/mto/
SCOPE: web/public/sv-mto-studio/
SCOPE: web/public/sv-driver/
SCOPE: web/public/sv-home-core-showcase/
SCOPE: web/sections/sv-mto-studio/
SCOPE: web/sections/home-core-showcase/
SCOPE: u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/
SCOPE: u-runs/ag/VP/P2/mto-A-spatial-float-multidim-p2/
L4_REF: design/model-ecosystem/mto/A/L4/L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md
DRIVE_SYNCED: yes
DRIVE_PACK_ZIP: drivepack_mto_L3r2_A_L5v03.zip
INCREMENT_ZIP: chat_increment_mto_L3r2_A_L5v03.zip
INCREMENT_SHA256: <运行 delivery_final.py pack 后填入实算 64 位 SHA-256>
```
4. 终检三闸全绿后方可合入 `main`：
   - `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag/mto-A-L5v03` → `EXIT=0`
   - `python3 scripts/model_gate.py check origin/main HEAD` → `EXIT=0`
   - `python3 scripts/delivery_final.py check origin/main HEAD ag/mto-A-L5v03` → `EXIT=0`

### Step 4 · 协议 11 三端同步交付 + Cloudflare R2 双前缀上传包
1. **① GitHub 完整版 PR**：`ag/mto-A-L5v03` 合入 `main`（并关闭沙箱 PR #108），包含 `FINAL.md` 与完整 `sv-models/生态业务模型/mto/A/V1/L5@v03/正式交付/`。
2. **② Google Drive 完整版本备份**：运行
   `python3 scripts/delivery_final.py drivepack HEAD sv-models/生态业务模型/mto/A/V1 drivepack_mto_L3r2_A_L5v03.zip`
   同步上传至 `sv-models/生态业务模型/mto/A/V1/`（声明 `DRIVE_SYNCED: yes`）。
3. **③ 对话端可上传增量包 + R2 双前缀资产上传包**：
   - 运行 `python3 scripts/delivery_final.py pack origin/main HEAD chat_increment_mto_L3r2_A_L5v03.zip --strip web/ --kind chat`（附 `INCREMENT_MANIFEST.md` 标明新增 / 替换 / 删除及 SHA-256，供直传 Shopline 主题根）。
   - 另打包 **`r2_upload_mto_A_L5v03_sv-model.zip`**（同时包含规范键 `sv-model/{assets,product}/mto/*` 与兼容根映射键 `{assets,product}/mto/*`，覆盖 19 份新版 `.glb` + 7 份新版 Cold 2D `.webp`；`Content-Type: model/gltf-binary` / `image/webp`，严禁 `r2.dev`）供用户同步覆盖 Cloudflare R2 `sv-models` 存储桶并验 `CF-Cache-Status: HIT`。
