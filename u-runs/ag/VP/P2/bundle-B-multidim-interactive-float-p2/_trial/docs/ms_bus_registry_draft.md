# SMART_MODEL_REGISTRY.md 增量登记草案（Bundle 序列 B · L3r2-B · P2 确定性指令总线）

> **说明**：依 `scripts/check_gates.sh` 路径所有权规则，设计侧受保护文件 `SMART_MODEL_REGISTRY*` 由 Gemini 维护；本草案存放于 P2 `_trial/docs/ms_bus_registry_draft.md`，待 `L4_RESULT: PASS` 后供 Gemini 合并登记至 `design/` 正式台账。

---

## 1. 登记条目元数据

| 字段 | 值 |
|---|---|
| `smart_model_slot_id` | `MS-BUNDLE-B-TRAY-01` |
| `source_model_id` | `Child_Tray_B`（唯一实体源模型；废除母/活跃子/沉睡子三分化） |
| `source_model_sha256_lod0` | `20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41` |
| `source_model_sha256_lod1` | `8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735` |
| `source_model_sha256_lod2` | `034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c` |
| `tasting_sachet_sha256` | `f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf` |
| `dock_anchor_node` | `SVFX_ms_dock`（非视觉挂点，位置 `[0.160, 0.000, 0.065]` m） |
| `driver_runtime` | `SVBundleUnifiedDriver`（单持久 WebGL 实例，`Active WebGL <= 1`） |
| `sfx3_profile` | `web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`（`schema_version: 2.0.0`） |
| `authority_modes` | `single_pool` \| `cross_pool_plus_scene` \| `ms_embedded` |
| `ai_inference_policy` | **G-0 严控确定性伪智能体接口：`llmCallsCount === 0`（零外部大模型调用、零写死价格/运费、零越权修改 Checkout）** |

---

## 2. 版本化入站指令协议（`sv:bundle:cmd` · `v1.0`）

派发方式：`window.dispatchEvent(new CustomEvent('sv:bundle:cmd', { detail: { version: '1.0', requestId, cmd, payload } }))`

| 指令 `cmd` | `payload` 参数 | 确定性行为 |
|---|---|---|
| `focus_bay` | `{ bayIndex: 0..5 }` | 若闭盖自动临界阻尼开盖 72° -> 380ms 推近聚焦 + 微抬 7.5mm + 联动 CLS=0 `What Arrives` 与 G-0 质检号 |
| `focus_crest` | `{}` | 若开盖自动合盖 0° -> 切 70° 折纸 `SV Crest` 蓝缝微距特写 |
| `set_lid` | `{ deg: 0..105 }` | 临界阻尼调整盒盖角度（`motionOff` 0ms 直切） |
| `preview_swap` | `{ bayIndex: 0..5, skuId: string }` | 遵循当前 `permissionScope` 与跨池上限，280ms 落槽 + 1.4mm 微回弹（`minY>=0`），越界触发阻尼拒收微震 |
| `highlight_conflicts` | `{ bayIndices: number[] }` | 在冲突槽位周界亮起低饱和警示环（零食品区蓝染） |
| `set_bay6_mode` | `{ mode: 'T3-A' \| 'T3-B', skuId?: string }` | 第 6 格动态切换 `SV_MPROTO_BASE_tasting_sachet.glb`（T3-A 试吃袋）↔ 满箱 10% 实体单品（T3-B） |
| `set_permission_scope` | `{ scope: 'single_pool' \| 'cross_pool_plus_scene' \| 'ms_embedded' }` | 运行时切换同形异权边界（零重挂 WebGL） |
| `trigger_seal` | `{}` | 触发 480ms 三段封箱演礼（1.0mm 落锁 -> `zeta=1.0, omega=8.5` 零过冲合盖 -> `SVFX_seam_seal` 单次扫光 + Crest 微闪） |
| `promote_float` | `{ bayIndex?: 0..5 }` | 执行 `S0 -> S1 -> S2 -> S3` 空间升维悬浮展开 |
| `demote_cold` | `{}` | 执行 `S3 -> S4 -> S0` 归位归焦并释放 WebGL 上下文 |

---

## 3. 版本化出站状态快照（`sv:bundle:state_snapshot` · `sv-bundle-state/1.0`）

每次指令完成或状态变更自动派发：

```json
{
  "schema": "sv-bundle-state/1.0",
  "requestId": "req-001",
  "lastCmd": "focus_bay",
  "llmCallsCount": 0,
  "stage": "s3",
  "elevated": true,
  "degradedTier": "r2",
  "degradeReason": null,
  "permissionScope": "cross_pool_plus_scene",
  "layoutVariant": "float_b",
  "market": "hk",
  "season": "cool",
  "lidDeg": 72,
  "cameraPreset": "bay_1",
  "activeBay": 0,
  "bay6Mode": "T3-A",
  "slots": [{ "skuId": "P1-01", "pool": "pool_1" }],
  "conflicts": [],
  "engrave": { "text": "A. CHEN", "plain": false },
  "waOpen": true,
  "activeWebGL": 1,
  "cartDispatchCount": 0
}
```
