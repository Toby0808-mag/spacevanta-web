# 最终交付声明：MTO 生态业务模型序列 A（定型代号 `L3r2-A` · `L5@v03` · `ag/mto-A-L5v03`）

ITEM: model-ecosystem/mto/A
BASELINE_DESIGNATION: L3r2-A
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
GEMINI_DRIVE_UPLOAD: ACTIVE
DRIVE_PACK_ZIP: drivepack_mto_L3r2_A_L5v03.zip
R2_UPLOAD_ZIP: r2_upload_mto_A_L5v03_sv-model.zip
R2_UPLOAD_SHA256: 452d17a1cad22ce0f40f6c49504537db6cda1a871939305a75ba45366f5a460f
INCREMENT_ZIP: chat_increment_mto_L3r2_A_L5v03.zip
INCREMENT_SHA256: d974209e86b71628089c0c6d48d91eea066a0792d22786253ad655792af32fef

## 封板说明
- **定型基准代号**：`L3r2-A`（生态业务模型 `KIND: M-E` · `r2 -> r1 -> Cold 2D`，`r3 = 0` · `L5@v03`；装配母根 `SV_MOTHER_MTO_v01.glb` 逐字节冻结；`SMART_MODEL_SLOT_MTO_G0` 确定性只读 `llmCallsCount === 0`）
- **L4 终审与治理前置**：
  - PR #114（`design/mto-A-L3r2-L5v03-l4-pass`）：原字未改落盘 `L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md`（`L4_RESULT: PASS`）与 `FINAL_DELIVERY_CLEARANCE_mto_L3r2_A_P1P2.md`。
  - PR #115（`gov/mto-A-L3r2-L5v03-settlement`）：正式采纳批复 `requests/PROJECT/mto-A-L5v03-adoption.approval.md`，回写两份 `.actual.md` 与 `quota/LEDGER.md`（AB 共享周池非叠加实耗：P1 `1,468,000` + P2 含路径 A 补件 `2,557,000` = `4,025,000 CAP` / 约 `0.96%`，较 `4,480,000 CAP` 封顶节余 `+455,000 CAP` / `10.2%`；原 PR #95 V1 记 `SUPERSEDED_BY_P2` / `0 CAP`）。
- **两项 L4 必带并流微校准实机闭环（详见 `verify/ag/VERIFY_mto_A_L5v03.md`）**：
  1. `sv-home-core-showcase.js` `mto-exit` 传参修正为 `buildZeroResetUrl(svModelsExit.mto.activeSelection, rawHref)`，实机验证自定义 `route_mto_mother` 完整透传。
  2. 与 Bundle B（`L3r2-B · L5@v03` / PR #113）及 Tumbler & Choco（PR #112）共享全局驱动层无损合流（完整保留 `trayLodSha256`、`tastingSachetSha256`、`tasting_sachet`、`buildAspectSafeLabelTexture`、`bundle-tray-b.json`、非 MTO 6 面暖光软箱 IBL、`sv-fx-model.js` v1.3.1 与 MTO A `openSpatialFloat`、三锚点实时可视化、`mto-stage-v1c.json` 新版哈希 `f9bab4d7…`、双挂点 `SFX-3`、Defense #4），重编唯一 `sv-glb-stage.bundle.js` (`709,950 B`) 并通过三业务实机共存 Playwright 校验（`maxEngraveMs=2.1ms`、`maxSyncMs=3.4ms`、`bundleLiveMountMode="hot"`、`pageErrors=0`）。
- **清场与红线保留**：10 条 `SCOPE` 下 `_trial/` 与 `*.bak / *.old / *~ / .DS_Store` 100% 清零；永久保留既有 `v01` 资产、`L5@v01`、`L5@v02`、新落成 `L5@v03`、`SV_MOTHER_MTO_v01.glb`、`checkout*`、`protected-data.json` 与线上 `workers/mto-status` 零改动。
- **三端一致交付**：① GitHub 完整 PR 合入 `main`（关闭原沙箱 PR #108）；② Google Drive `sv-models/生态业务模型/mto/A/V1/` + `L5@v03/正式交付/`（`drivepack_mto_L3r2_A_L5v03.zip`）；③ 对话端可直传 Shopline 主题根增量包 `chat_increment_mto_L3r2_A_L5v03.zip`（新增 1 / 替换 19 / 删除 0）与 Cloudflare R2 双前缀资产上传包 `r2_upload_mto_A_L5v03_sv-model.zip`（19 份新版 `.glb` + 7 份新版 Cold 2D `.webp` + 2 份 `MODEL_MANIFEST.json`，双前缀 56 键）。
