# DEFERRED Proposal: def-hcs-models-sim-01（`home-core-showcase` 3D 驱动与占位模型模拟轮）

> **关联手稿：** `L5_home-core-showcase_v01_手册.md`（`L5@v01` §5.2 / §6）
> **状态：** 待用户签发 `deferred/def-hcs-models-sim-01/DEFERRED_APPROVAL.md`（含 `APPROVED_BY: user`）后在专项区域开跑；批准前本文件仅作提案登记。

## 1. 目的与范围
- 在不改动既有 `public/sv-bundle/` 与固定路径（`public/sv-dna/`、`public/sv-vendor/`）的前提下，为 `home-core-showcase` 搭建并验证**模拟轮 3D 驱动适配与轻量化占位模型**（`SV_CHILD_HOT_ASSIGNED_v01`、`SV_MP_MTO_BLOCK_v01`、`SV_MP_MTO_PRISM_v01`、`SV_HCS_SCENE_MOMENTS_v01` 白模）。
- 重点验证：
  1. 首页唯一 `Hot #1 / 4` 单持久 WebGL 舞台在 Bundle（S3 72° 掀盖）⇄ MTO（Mode A1 碎块方体 / Mode A2 三层拆解）之间的互斥移交与 ΔE≤2 同底快照；
  2. 暖纸背景兜底（`--svd-paper` → `--sv-paper` → `#FBF7F0`，绝不回退纯黑）；
  3. **V-P5**（模拟 LOD 失败 → 停本地 2D 映射 + 唤起 `window.SVRootPortal.create()` 海报弹层）；
  4. **V-P6**（连续 5 轮 `S0→S3→S4→S5 dispose()` 后显存/几何体计数回落基线 ±2）。

## 2. 约束与退出条件
- 试验期中间产物隔离于 `deferred/def-hcs-models-sim-01/_trial/`，过闸后清理。
- 正式生产 `.glb` 到位并完成首页全模版后，按协议 `12` 过技术闸 A/B/C，并将 `links/LINKS.md` 中 `hcs-drv-global` 与 `hcs-mdl-*` 状态切换为 `LINKED`。
