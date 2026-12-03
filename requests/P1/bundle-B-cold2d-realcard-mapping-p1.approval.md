# bundle-B-cold2d-realcard-mapping-p1.approval.md（用户正式签批单 · P1）

REQUEST_ID: bundle-B-cold2d-realcard-mapping-p1
TYPE: P1 (Special Exception Approved: Cold 2D Real-Card Isometric Mapping + Unified Source Model Precision Upgrade)
KIND: M-E
APPROVED_BY: user
APPROVED_AT: 2026-12-03
STATUS: APPROVED
REQUEST_SHA256: fa3299f72f9a0aaac3e80d72f2e8a55f62f074d888264bf24adacdf4d7693607
CAP_APPROVED: 2240000
BUDGET_POOL: AB_SHARED_WEEKLY_POOL (P1+V1+P2 Combined Hard Cap: 8,960,000 non-stacking; each individual request within Standard cap)
TIER_SCOPE_APPROVED: ALL
ARCHITECTURE_LOCK: SINGLE_UNIFIED_SOURCE_MODEL (Child_Tray_B) + 2D_PRECISION_MAPPING (retires Mother/Active-Child/Dormant-Child visual split)

MANDATORY_CONSTRAINTS:
1. 源模型性能扩容：桌面端首页升维与独立页共用 `Child_Tray_B.glb` 高精 `LOD0`（放宽至 `8k–15k tris` / `<= 2.5 MB`，`GLTFLoader` 加载解析 `< 1,500 ms`）；移动端 `LOD1 <= 4k tris / <= 800 KB`；弱网 `LOD2 <= 1.5k tris / <= 300 KB`；`Bundle_MOTHER.glb` 保持 `732 B` 不可见 §0 冻结根不变；共享 PBR 材质槽 `<= 12`。
2. 唯一模型的 2D 映射：落成「4000K 暖白金属 6 格空托盘 WebP 底座 + 6 槽等轴测真实商品 2D 卡片动态映射层」，拉齐首页 `home-core-showcase` 6 槽映射与冷态热区坐标（与 S3 3D 机位同源 `DeltaE2000 <= 2.0`，S0 严守 `0 WebGL / 0 GLB / CLS = 0`）。
3. M-S 锚点与兼容预埋：锁死 `HS_BAY_GRID`、`HS_SV_CREST`、`SVFX_seam_seal` 与 `bay_1..6` `80×86×28.5mm` 净空包络，预留非视觉 `SVFX_ms_dock` 锚点供未来智能模型（M-S）挂载。
4. 沙箱与闸门：仅写入 `u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/`；同步刷新 `MODEL_MANIFEST.json` 与 `bundle-tray-b.json` SHA-256；过原版 Gate A/B/C（`model_gate.py` + Khronos `glTF-Validator` 0 Errors/0 Warnings + `GLTFLoader` & `useGLTF`）及 `STRICT_HEX=1` / 零 `innerHTML` / 品牌词保护检查。
