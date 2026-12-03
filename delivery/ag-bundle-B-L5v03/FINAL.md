# 最终交付声明：Bundle 生态业务模型序列 B（定型代号 `L3r2-B` · `L5@v03` · `ag/bundle-B-L5v03`）

ITEM: model-ecosystem/bundle/B
BASELINE_DESIGNATION: L3r2-B
TREE_PATH: sv-models/生态业务模型/bundle/B/V1/L5@v03/正式交付/
SCOPE: assets/3d/ecosystem/ag/Child_Tray_B/
SCOPE: web/public/bundle-child-cold/
SCOPE: web/public/sv-bundle-cold2d/
SCOPE: web/public/sv-bundle/
SCOPE: web/public/sv-driver/
SCOPE: web/sections/home-core-showcase/
SCOPE: web/sections/sv-bundle-workspace/
SCOPE: u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/
SCOPE: u-runs/ag/VP/V1/bundle-B-spatial-float-unified-authority-v1/
SCOPE: u-runs/ag/VP/P2/bundle-B-multidim-interactive-float-p2/
L4_REF: design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md
DRIVE_SYNCED: yes
GEMINI_DRIVE_UPLOAD: ACTIVE
DRIVE_PACK_ZIP: drivepack_bundle_L3r2_B_L5v03.zip
R2_UPLOAD_ZIP: r2_upload_bundle_B_L5v03_glbs.zip
R2_UPLOAD_SHA256: 8d2f7013b70a3f464c0e06158383dbf8e37e8372eb770ae0c77b6fbf7e03741c
INCREMENT_ZIP: chat_increment_bundle_L3r2_B_L5v03.zip
INCREMENT_SHA256: 7d5b7fc4c4b21270f178409370ad2ec2b6e4bdd5320a420f9cc9e655ec066573

## 封板说明
- **定型基准代号**：`L3r2-B`（生态业务模型 `KIND: M-E` · 唯一实体源模型 `Child_Tray_B` + 2D 真卡片映射 · `L5@v03` · 正式采纳 `V1-Float-B` 默认形态，`V1-Float-A` 保留为 `layoutVariant: 'float_a'` 运行时可切；`MS-BUNDLE-B-TRAY-01` 已登记入 `SMART_MODEL_REGISTRY.md`）
- **L4 终审与治理前置**：
  - PR #110（`design/`）：原字未改落盘 `L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md`（`L4_RESULT: PASS`）、`FINAL_DELIVERY_CLEARANCE_bundle_L3r2_B_P1V1P2.md` 并登记 `MS-BUNDLE-B-TRAY-01` 至 `design/smart-model/SMART_MODEL_REGISTRY.md`。
  - PR #111（`gov/`）：正式采纳批复 `bundle-B-L5v03-adoption.approval.md`，回写三份 `.actual.md` 与 `quota/LEDGER.md`（AB 共享周池非叠加实耗 P1 `1,790,000` + V1 `2,380,000` + P2 `2,640,000` = `6,810,000 CAP` / 约 `1.62%`，较 `8,960,000 CAP` 封顶节余 `24.0%`）。
- **三项 L4 必带微校准实机闭环（详见 `verify/ag/VERIFY_bundle_B_L5v03.md`）**：
  1. `single_pool` 跨页 `handoffUrl` 改经 `SpaceVanta.market.buildPath('pages/bundles')`（兜底 `/en-hk/pages/bundles?...`），全量无损带参 `bays/source/scope/layout=float_b`。
  2. Mobile `375×812` `62vh` `V1-Float-B` Pool 5 48h 激光刻字框按需展开（初始收起为单行触发胶囊，激活 Pool 5 标签或点按即展开），首屏 `scrollWidth === 375` 且第一排 SKU 卡完整露于 `Z1` 上方（净余 `71 px`）。
  3. 修正 `Child_Tray_B/lod{0,1,2}/MODEL_MANIFEST.json` `"request"` 路径并翻转为 `in_repo: true / IN_MAIN_REGISTERED`；合并登记第 6 款 `SV_MPROTO_BASE_tasting_sachet.glb` 至 `mproto-base/MODEL_MANIFEST.json`；同步刷新 `sv-driver-hub.js` `trayLodSha256` 与 `fx/REGISTRY.json`（完整保留 PR #112 Tumbler/Choco 新增条目），杜绝 `sha256_mismatch` 降级。
- **清场与红线保留**：10 条 `SCOPE` 下 `_trial/` 与 `*.bak/*.old/*~/.DS_Store` 100% 清零；序列 A `L5@v01..v03`、序列 B `L5@v01/L5@v02`、`732 B Bundle_MOTHER.glb`、`checkout*`、`protected-data.json` 及线上 `workers/` 全部零改动、零删除。
- **三端一致交付**：① GitHub 完整 PR 合入 `main`（关闭原沙箱 PR #102/#106/#107）；② Google Drive `sv-models/生态业务模型/bundle/B/V1/` + `L5@v03/正式交付/`（`drivepack_bundle_L3r2_B_L5v03.zip`）；③ 对话端可直传 Shopline 主题根增量包 `chat_increment_bundle_L3r2_B_L5v03.zip`（新增 12 / 替换 5 / 删除 0）与 R2 4 份新 `.glb` 待传包 `r2_upload_bundle_B_L5v03_glbs.zip`。
