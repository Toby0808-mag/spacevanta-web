# L4 终审放行评审单 · 3D 商品专项 P1 + P2（Tumbler `P4-01` & Choco `P5-02R`）

L4_RESULT: PASS
ITEM: model-product/hero-r3-wave1B/P2
REVIEW_DATE: 2026-12-03
EVIDENCE_PACK: p1_p2_supplemental_closure_pack.zip
EVIDENCE_PACK_SHA256: a6711f3f4cb8db16f5921f317a28a27aa6a602e5f9556f0f10ad4da2e0d375c3
DRIVE_EVIDENCE_ID: 1S63S_Ih2cFzquYRcmdyC0SvgzF1jFzTc
SUPERSEDED_SNAPSHOT: l4_review_pack_2.zip (ABOLISHED)
QUOTA_CAP_TOKENS: 4480000
QUOTA_ACTUAL_EST_TOKENS: 3170000

## 终审结论
基于 `p1_p2_supplemental_closure_pack.zip` 全部实测证据，上轮 `VP_TRIAL_CONDITIONAL_PASS` 提出的 3 项阻塞补件与 Tumbler `lid_top` / `floral_mid_band` 分区色差已 100% 闭环，六端 8 份资产字节与 SHA-256 零偏差，累计实耗 `~3.17M / 4.48M CAP` 未超封顶，正式签发 **`L4_RESULT: PASS`** 并批准启动「先清后交」三端正式交付。

## 锁定终态资产哈希（废除旧快照）
| 资产文件 | 档位 | 字节数 | 三角面 | SHA-256（锁定唯一终态） |
| :--- | :---: | ---: | ---: | :--- |
| `prod_scene_tumbler_v01.glb` | `lod0` (`r3`) | `6,425,304` | `58,404` | `70f8561b7985f84951e655a5d3946df7f8ac36dca544aafa399cb411dbc2a6ed` |
| `prod_scene_tumbler_v01_lod1.glb` | `lod1` (`r2`) | `738,092` | `26,788` | `45369d2bc2658dc049d53050846dfe493c8f4080b1fd87a73bfdcf5b231c013d` |
| `prod_scene_tumbler_v01_lod2.glb` / `SV_MPROTO_P4_01_lod2.glb` | `lod2` (`r1`) | `154,212` | `13,264` | `d57be8534355cfaeb71f68e82c2e9ac70e175737260c2e8bd476293cddc4918c` |
| `prod_scene_choco_v01.glb` | `lod0` (`r3`) | `4,731,224` | `54,578` | `9a37fb2b5b384c4d7c1b1bf949c96368170358b1d28ada162b8c9436bdfd7c55` |
| `prod_scene_choco_v01_lod1.glb` | `lod1` (`r2`) | `597,916` | `26,294` | `1830c21a4b3ed78dc5da5eff9121708bb656628c9f3a17c02445d51a8ff5aa9d` |
| `prod_scene_choco_v01_lod2.glb` / `SV_MPROTO_P5_02R_lod2.glb` | `lod2` (`r1`) | `111,100` | `4,142` | `f8021131f90030c10c99a26ec415de2c96abc41065fab24e8d904d9d5234ec10` |

## 闭环核验要点
1. **P2 原始证据、补丁源码与 `STRICT_HEX=1`**：`p2_dual_entry_damping_and_robustness.json`、`tumbler_standard_after.png`、5 份 `*.p2.js` 补丁、`strict_hex_p2_audit.json`（5/5 PASS，`0` 裸 hex）与 3 份 SFX-3 Profile 全部校验通过，`lift_off_tiandigai` 净空 `41.0 mm`、`sha256MismatchCount = 0`、`webglContextCreatedCount = 1`、`dispose5Rounds = 0/0`、`vp5Faults4Class = 4/4`。
2. **三路 R2 Bundle 键名对齐**：`sv-model/product/p4-01/SV_MPROTO_P4_01_lod2.glb` 与 `sv-model/product/p5-02r/SV_MPROTO_P5_02R_lod2.glb` 与线上 `catalog-bundle-seed.v1.json` / `sv-driver-hub.js` 100% 一致。
3. **Choco `lod2` Bundle 构型**：剥离 `mesh_choco_plinth` 与 `/materials/5`（`0` 未用材质），回归紧凑闭合天地盖盒 `219.0 × 40.5 × 170.5 mm`（`bboxMinY = 0.000000 m`）、`4,142 tris <= 12,000 tris`。
4. **Tumbler 分区色差与 0% 死黑**：全主体 `subjectDeltaE2000 = 1.190 <= 2.0`（Choco `0.471 <= 2.0`），`lid_cream_clasp = 3.395`、`upper_cream_body = 0.861`、`floral_full_band = 2.305`，`pureBlackPct = 0.00%`，`foodZoneBlueBleedPct = 0.0%`。
5. **转正增量合入约束**：合入共享驱动时必须保留 `sv-driver-hub.js` 与 `sv-glb-stage.js` 中的 `'tasting_sachet'`，并修正 `SVDriver.js` `attachTumblerRaycast` 中的 `SVDriver.dispatchEvent(...)` 为 `SVDriver.dispatch(...)`；散装 2K 源 PNG 仅归档 Google Drive，不入 GitHub 仓库。
