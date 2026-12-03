# 正式批复与协议 11「先清后交」三端交付指令书 · Bundle 序列 B（`L3r2-B · L5@v03` · P1+V1+P2）

- **签发日期**：2026-12-04
- **用户拍板**：`APPROVED_BY: user` — 确认采用 **`V1-Float-B`（侧翼一体化悬浮抽屉）** 为默认形态（保留 `V1-Float-A` 为 `layoutVariant: 'float_a'` 运行时可切参数），批准 `MS-BUNDLE-B-TRAY-01` 并入 `SMART_MODEL_REGISTRY.md`，放行主干晋升、沙箱清场与协议 11 v2.0 三端正式交付。
- **L4 放行依据**：`L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md`（`L4_RESULT: PASS`）
- **新定型不可变版本树**：`sv-models/生态业务模型/bundle/B/V1/L5@v03/正式交付/`（序列 A `L5@v01..v03` 及序列 B `L5@v01`、`L5@v02` 永久封存不动）

---

## 一、严格执行次序（先设计/治理落盘 → 再晋升与 3 项微校准 → 再彻底清场 → 最后三端同发）

### Step 1 · 设计侧（`design/`）与治理侧（`gov/`）前置合入 `main`
1. **`design/` 分支落盘（满足 `delivery_final.py check` 要求 L4 记录在 `base`）**：
   - 双落盘 `L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md` 至：
     - `design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md`
     - `sv-models/生态业务模型/bundle/B/L4/对齐事项/L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md`（及 `sv-models/生态业务模型/bundle/B/V1/L4/对齐事项/` 兼容位）
   - 将 `SMART_MODEL_REGISTRY_delta_MS_BUNDLE_B_TRAY_01.md` 合并登记至 `design/smart-model/SMART_MODEL_REGISTRY.md`。
2. **`gov/` 分支配额实结回写（非叠加，AB 共享周池）**：
   - 回写三单实耗：P1 `1,790,000 CAP`（上限 `2.24M`）+ V1 `2,380,000 CAP`（上限 `3.36M`）+ P2 `2,640,000 CAP`（上限 `3.36M`）= **合计 `6,810,000 CAP`（约 `1.62%`，较 `8,960,000 CAP` 非叠加封顶节余 `24.0%`）**；按实结写入 `quota/LEDGER.md` 与对应 `.actual.md`。

### Step 2 · 施工分支（`ag/`）正式晋升主干 + 闭环 3 项必带微校准
按 `DRIVER_CONSOLIDATION_MAP.md` 晋升路径将 P1 / V1 / P2 成果落位主干（并关闭或变基合流原开放沙箱 PR #102 / #106 / #107），同步完成以下 3 项微校准：
1. **`single_pool` 跨页 `handoffUrl` 市场前缀校准**：改为调用 `SpaceVanta.market.buildPath('pages/bundles')`（兜底 `/en-hk/pages/bundles?...`），确保多市场跳转无损保留 `/{market}/` 前缀与 `bays / source / scope / layout=float_b` 参数。
2. **Mobile `V1-Float-B` 刻字槽条件展开校准**：将 Pool 5 48h 激光刻字框改为仅在草稿含 Pool 5 单品或激活 Pool 5 标签时展开，使 `375×812` `62vh` 抽屉首屏直接展示第一排 SKU 卡。
3. **清单元数据与驱动哈希校准**：
   - 修正 `assets/3d/ecosystem/ag/Child_Tray_B/lod{0,1,2}/MODEL_MANIFEST.json` 中 `"request"` 路径（去除多余 `VP/`，改为 `requests/P1/bundle-B-cold2d-realcard-mapping-p1.request.md`，设置 `in_repo: true`, `status: "IN_MAIN_REGISTERED"`）。
   - 将新版 `SV_MPROTO_BASE_tasting_sachet.glb`（`13,176 B / 600 tris / f08a311b…`）落位 `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/` 并合并更新同目录 `MODEL_MANIFEST.json`（保留 `in_repo: true`）。
   - 刷新 `web/public/sv-driver/sv-driver-hub.js` 中的 `trayLodSha256`（`lod0: 20a3ad11…`, `lod1: 8bbc601e…`, `lod2: 034c3cf5…`）及 `web/public/sv-driver/fx/REGISTRY.json` 对 `bundle-tray-b.json` 的登记。
   - 严守红线：零触碰 `checkout*`、`protected-data.json`、线上 `workers/`、旧 `L5@v01 / L5@v02`、`Bundle_MOTHER.glb`（`732 B`）。

### Step 3 · 彻底清场 + CI 终检 + 签发 `FINAL.md`
1. 删除 `SCOPE` 范围内全部 `_trial/` 目录（含 `u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/`、`u-runs/ag/VP/V1/bundle-B-spatial-float-unified-authority-v1/_trial/`、`u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/_trial/`）、临时测试脚本与 `*.bak / *.old / *~ / .DS_Store` 残留；保留 `L5@v01`、`L5@v02` 与新落成的 `L5@v03` 永久不动。
2. 在 `delivery/ag-bundle-B-L5v03/MANIFEST.md` 登记 `GEMINI_DRIVE_UPLOAD: ACTIVE`，并补齐 `TOOLS.md`（仅列 `T01–T10, T12`）与 `GLOBAL_SCAN.md`。
3. 签发 `delivery/ag-bundle-B-L5v03/FINAL.md`：
```text
ITEM: model-ecosystem/bundle-L3r2-B
TREE_PATH: sv-models/生态业务模型/bundle/B/V1/L5@v03/正式交付/
SCOPE: assets/3d/ecosystem/ag/Child_Tray_B/
SCOPE: web/public/bundle-child-cold/
SCOPE: web/public/sv-bundle-cold2d/
SCOPE: web/public/sv-bundle/
SCOPE: web/public/sv-driver/
SCOPE: web/sections/home-core-showcase/
SCOPE: web/sections/sv-bundle-atelier-desk/
SCOPE: u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/
SCOPE: u-runs/ag/VP/V1/bundle-B-spatial-float-unified-authority-v1/
SCOPE: u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/
L4_REF: design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md
DRIVE_SYNCED: yes
DRIVE_PACK_ZIP: drivepack_bundle_L3r2_B_L5v03.zip
INCREMENT_ZIP: chat_increment_bundle_L3r2_B_L5v03.zip
INCREMENT_SHA256: <运行 delivery_final.py pack 后填入实算 64 位 SHA-256>
```
4. 终检全绿：
   - `STRICT_HEX=1 bash scripts/check_gates.sh HEAD <收口分支>` → `EXIT=0`
   - `python3 scripts/model_gate.py check main HEAD` → `EXIT=0`
   - `python3 scripts/delivery_final.py check main HEAD <收口分支>` → `EXIT=0`

### Step 4 · 三端一致交付 + Cloudflare R2 对象同步清单
1. **① GitHub 完整版 PR**：收口分支合入 `main`（含 `FINAL.md`、完整 `L5@v03/正式交付/` 与更新后资产/代码）。
2. **② Google Drive 完整版本备份**：运行 `python3 scripts/delivery_final.py drivepack HEAD sv-models/生态业务模型/bundle/B/V1 drivepack_bundle_L3r2_B_L5v03.zip` 同步上传至 `sv-models/生态业务模型/bundle/B/V1/`（声明 `DRIVE_SYNCED: yes`）。
3. **③ 对话端可上传增量包 + R2 4 份新 `.glb` 待传包**：
   - 运行 `python3 scripts/delivery_final.py pack main HEAD chat_increment_bundle_L3r2_B_L5v03.zip --strip web/ --kind chat`（附 `INCREMENT_MANIFEST.md` 标明新增 / 替换 / 删除及 SHA-256，直传 Shopline 主题根）。
   - 另打包 `r2_upload_bundle_B_L5v03_glbs.zip` 供用户同步覆盖 Cloudflare R2 `sv-models` 存储桶以下 4 个对象键（`Content-Type: model/gltf-binary`，禁 `r2.dev`）：
     1. `sv-model/assets/bundle/B/lod0/Child_Tray_B.glb` (`436,964 B`, `20a3ad11…`)
     2. `sv-model/assets/bundle/B/lod1/Child_Tray_B_lod1.glb` (`110,356 B`, `8bbc601e…`)
     3. `sv-model/assets/bundle/B/lod2/Child_Tray_B_lod2.glb` (`49,360 B`, `034c3cf5…`)
     4. `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_tasting_sachet.glb` (`13,176 B`, `f08a311b…`)
   - 上线后在真实 GPU 桌面与手机端抽检一次 `LOD0` 60fps 旋转、`440ms` 封箱演礼、`single_pool` 带市场前缀跳独立页及 Mobile `62vh` 首屏 SKU 展示，即可正式封盘。
