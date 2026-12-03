# SMART_MODEL_REGISTRY 正式增量登记件 · `MS-BUNDLE-B-TRAY-01`（Bundle 序列 B · L3r2-B · L5@v03）

- **MERGE_TARGET**: `design/smart-model/SMART_MODEL_REGISTRY.md`（由 `design/` 分支追加合入，严禁 `ag/` 分支直写）
- **APPROVED_BY**: `user`（2026-12-04）｜**L4_REF**: `design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md` (`L4_RESULT: PASS`)

## 登记元数据
| 字段 | 核定值 |
| :--- | :--- |
| `smart_model_slot_id` | `MS-BUNDLE-B-TRAY-01`（向下兼容 `AGENT_SLOT_BUNDLE_B_G0`） |
| `source_model_id` | `Child_Tray_B`（唯一实体源模型 + 2D 精密映射） |
| `source_model_sha256_lod0` | `20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41` |
| `source_model_sha256_lod1` | `8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735` |
| `source_model_sha256_lod2` | `034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c` |
| `tasting_sachet_sha256` | `f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf` |
| `dock_anchor_node` | `SVFX_ms_dock`（非视觉挂点，局部坐标 `[0.160, 0.000, 0.065]` m） |
| `driver_runtime` | `SVBundleUnifiedDriver`（单持久 WebGL 实例，`Active WebGL <= 1`） |
| `sfx3_profile` | `web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`（`schema_version: 2.0.0`, `sha256: 5c7ff1170f4cde31ebcc0529a3e21adb0ae53b6a553f35afb3860e8ba4191ef3`） |
| `authority_modes` | `single_pool` \| `cross_pool_plus_scene` \| `ms_embedded` |
| `inbound_bus` | `sv:bundle:cmd` (`v1.0` · 10 条确定性指令：`focus_bay`, `focus_crest`, `set_lid`, `preview_swap`, `highlight_conflicts`, `set_bay6_mode`, `set_permission_scope`, `trigger_seal`, `promote_float`, `demote_cold`) |
| `outbound_bus` | `sv:bundle:state_snapshot` (`sv-bundle-state/1.0`) |
| `ai_inference_policy` | **G-0 确定性伪智能体只读边界：`llmCallsCount === 0`、零化身、零硬编码价格/运费、零越权修改 Checkout、`?sv_agent=off` 无痕熔断** |
