# 最终交付声明：MTO 生态业务模型（定型代号 `L3r2-A` · `ag/mto-A-L5v02`）

ITEM: model-ecosystem/mto/A
BASELINE_DESIGNATION: L3r2-A
TREE_PATH: sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/
SCOPE: assets/3d/ecosystem/mto/
SCOPE: assets/3d/products/mto/
SCOPE: web/public/sv-model/mto/
SCOPE: web/public/sv-mto-studio/
SCOPE: web/sections/sv-mto-studio/
L4_REF: design/model-ecosystem/mto/A/L4/L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md
DRIVE_SYNCED: yes
GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES
DRIVE_PACK_ZIP: drivepack_mto_L3r2_A_L5v02.zip
R2_UPLOAD_ZIP: r2_upload_mto_A_L5v02_sv-model.zip
R2_UPLOAD_SHA256: c642db16697c66b6644a1846720daf6f9573a152812a6d56536adfe0ed190aab
INCREMENT_ZIP: chat_increment_mto_L3r2_A_L5v02.zip
INCREMENT_SHA256: a5554ebc8b0e7f08eed2eee3bd34dd7caea87635641b925d1f016e41113a31b7

## 封板说明
- **定型基准代号**：`L3r2-A`（生态业务模型 `KIND: M-E` · 呈现精度档 `L3 r2` · 序列 `A` · `L5@v02` + `PATCH-v02.1`）
- **L4 终审依据**：`design/model-ecosystem/mto/A/L4/L4_REVIEW_mto_L3r2_A_L5v02_FINAL.md`（`L4_RESULT: PASS`）与批复指令书 `design/model-ecosystem/mto/A/L5/v02/FINAL_DELIVERY_CLEARANCE_mto_L3r2_A_v02.md`
- **r 档统一标定（零改 `.glb` 二进制）**：`assets/3d/ecosystem/mto/MODEL_MANIFEST.json`、`assets/3d/products/mto/MODEL_MANIFEST.json`、`mto-stage-v1c.json` 及 `REGISTRY.json` 全部 `v02` 主模型与 `_lod1` 标定 `r2`；`_lod2`、`SV_MOTHER_MTO_v01.glb` 与 `SV_MTO_PROXY_PEDESTAL.glb` 标定 `r1`；`model_gate.py check` 零错误通过。
- **与 `ag/bundle-B-L5v02`（`L3r2-B` / PR #61）共享全局层四项无损并流**：单一 `CatalogFeedAdapter.js` (`v1.1.0`) 双池并流、单一 `SFX-3` 主驱 `sv-fx-model.js` (`v1.1.0`) 归一（`sv-sfx3-runtime.js` 零重复逻辑转发壳）、`esbuild` 重编合一版 `sv-glb-stage.bundle.js`、`links/LINKS.md` 与 `8` 份 `web/i18n/*.schema.json` 并集保留；共存回归 `gate_fusion_bundle_mto_coexistence.json` 与全量 MTO `20/20` 双引擎 / `5/5` SFX-3 故障 / `Purity allClean=True` 全部 100% 通过。
- **清场与保留**：5 条 `SCOPE` 下 `_trial/` 与临时残留 100% 清零；封存 `SV_MOTHER_MTO_v01.glb`、`L5@v01`、本版 `L5@v02` 不可变手稿、`checkout*`、`protected-data.json` 与 `workers/` 零触碰。
- **配额实结**：预估 `2.40%` → 实际 `2.10%`（`8,820,000` token；AB 池 `1.82%` + 独立 F 软特效池 `0.28%`，已吸收 `V1/P1/P2` 零叠加计费），详见 `mto-A-L5v02-v01.actual.md` 与 `LEDGER_SETTLEMENT.md`。
- **三端一致交付**：GitHub 完整 PR #60 合入 `main` + Google Drive `sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/` + 对话端可直传 Shopline 主题根增量包 `chat_increment_mto_L3r2_A_L5v02.zip` + R2 桶双前缀上传包 `r2_upload_mto_A_L5v02_sv-model.zip`。
