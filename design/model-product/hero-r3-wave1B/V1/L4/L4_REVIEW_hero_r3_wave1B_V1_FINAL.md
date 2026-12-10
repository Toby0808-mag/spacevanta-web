# L4 工程复核报告（V1 跑测通过 · 准予升版融合 `L5@v02`）· 空间 1 Wave 1B（模型侧 `M-P`：`prod_scene_tumbler_v01`）

- **L4_RESULT: PASS**
- **ITEM**: `model-product/hero-r3-wave1B`（`V1` 基础变体：`prod_scene_tumbler_v01` B 方向三维光学内胆刻度跑测 -> 升版 A/B 双方向融合正式模型 `L5@v02`）
- **TARGET_BRANCH**: `ag/hero-r3-wave1B-tumbler-v1`（基于 `ag/hero-r3-wave1B-v01` 堆叠，永久保留 `L5@v01` 不可变封存目录）
- **TREE_PATH**: `sv-models/商品模型/hero-r3-wave1B/X/V1/L5@v02/正式交付/`
- **BASE_L5_REF**: `design/model-product/hero-r3-wave1B/X/L5/v01/L5_hero_r3_wave1B_v01_手册.md`（保持永久封存不可变）
- **V1_SPEC_REF**: `design/model-product/hero-r3-wave1B/V1/V1_SPEC_hero_r3_tumbler_B_optical_scale_and_AB_fusion.md`（GitHub PR #87）
- **VERIFY_REF**: `verify/ag/VERIFY_hero_r3_tumbler_V1.md`（及机器证据目录 `verify/ag/hero_r3_tumbler_V1/`）
- **OBJECT_AND_TIER**: `KIND: M-P` · `r_tier: "r3"`（完整保留 `r3 -> r2 -> r1 -> S0 静态冷图海报` 四级降级链；协同 `sfx3-hero-r3`）
- **QUOTA_AUDIT**: `ASSET: B-r3 (V1)` · `CLASS: PRECISION` · Standard 单次封顶 `<= 1.15% / <= 12 步`；实测未超额（`OVER_STANDARD: 否`，按实提报 `~0.85% / 8 步`，计入 AB 共享周池 `30%`）
- **REVIEWER**: Gemini（V1 工程终审复核与 A/B 融合签发）
- **REVIEWED_AT**: 2026-12-03
- **GEMINI_DRIVE_UPLOAD**: `TIMEOUT_FILES`（按协议 `11 v2.0 §1-2` 输出标准三端同树 `.zip` 交付包）

---

## 一、 V1 跑测五大门控群交叉核验结论

经逐项交叉比对 `verify/ag/VERIFY_hero_r3_tumbler_V1.md` 与对话框增量包 `chat_increment_hero_r3_tumbler_V1.zip`（含 `INCREMENT_MANIFEST.md`、`optical-inner-gauge-ab-fusion.json`、`prod-scene-tumbler-v01.json` 及 `sv-fx-model.js` v1.3.0 源码），全部 5 组工程门控全绿通过，正式签发 **`L4_RESULT: PASS`**：

1. **Gate 01 · Gate A 体积预算、精确哈希对齐与零漂移隔离（PASS）**：
   - `scripts/model_gate.py` 返回 `EXIT=0`；
   - V1 融合版 3 级 LOD 体积全部远优于预算：`prod_scene_tumbler_v01.glb`（`lod0/r3`）= **`480,368 B`**（`469.1 KB <= 480 KB << 4 MB`，`4,804 tris`）、`lod1` = `290,460 B`（`2,956 tris`）、`lod2` = `116,980 B`（`1,780 tris`），三份 `.glb` 的精确 `SHA-256` 与 `prod-scene-tumbler-v01.json` 内 `model_sha256` / `lod_sha256` 逐字符完全吻合；
   - **`prod_scene_choco_v01`（3 份 `.glb` + 清单 + Profile）与 `scene-bundle-hero-r3.slot.json`（`RESERVED_SLOT_3`）实测 `0` 字节漂移**，范围隔离 100% 严密。
2. **Gate 02 · Gate B 官方 Khronos 校验、水密二流形与内壁安全厚度（PASS）**：
   - 官方 Khronos `glTF-Validator` 对全组 `6/6` `.glb`（3 份 V1 随行杯 + 3 份零漂移巧礼盒）返回 **`0 Errors / 0 Warnings / 0 Hints`**；
   - 3 级随行杯 LOD 全网格水密二流形、`bbox.min.y === 0.000000 m`；新增水密子网格 `mesh_tumbler_outer_shell`、`mesh_tumbler_vacuum_gap`、`mesh_tumbler_inner_liner`、`mesh_tumbler_scale_150/250/350/450` 及锚点 `SVFX_tumbler_optical_gauge`、`HS_TUMBLER_SCALE_01..04` 零缺失；
   - 4 道内壁立体微雕水位环（`y = 56.0 / 80.0 / 104.0 / 128.0 mm`，内径 `33.05–35.49 mm`）距外壁保持 **`6.30 mm`** 安全厚度，外壁假印刷刻度 = **`0`**。
3. **Gate 03 · Gate C 双引擎加载、A/B/A+B 三态融合与饮品区零蓝光（PASS）**：
   - Three.js `GLTFLoader`（`3/3 PASS`, `15.9–72.6 ms`）与 React 18 `@react-three/fiber / drei useGLTF`（`3/3 PASS`, `27.6–209.9 ms`）双引擎零异常，`clip_lid_peek`（`0° -> 18.0°`）零穿模；
   - 实测 `State A`（4800K 窗光外壁完整显现）、`State B`（外壳平滑退让揭示陶瓷感内胆与 4 刻度环）、`State A+B`（`localClippingEnabled === true` 垂直半剖同时展现油画外壁 + 双层真空层 + 内壁刻度）三态无缝切换；
   - 4 档冲调液面（`150 ml / 5 oz`、`250 ml / 8.5 oz`、`350 ml / 12 oz`、`450 ml / 15 oz`）像素实测内胆饮品区蓝光溢出 **`0.0%`**；减动效 / `?sv_motion=off` 强制 `transitionMs === 0` 且 `meniscusAuraActive === false`；`Z1` 成交按钮锁死 `0s / none`，与 `Z3` 垂距 **`20 px >= 16 px`**。
4. **Gate 04 · `SFX-3` 五类故障注入回退纯 A 基线（PASS）**：
   - `F1` 缺 `SVFX_tumbler_optical_gauge`、`F2` SHA 错配、`F3` HTTP `404/503`/坏 JSON、`F4` 实测 `3002 ms` 真超时、`F5` `webglcontextlost`（`defaultPrevented=true`）**`5/5` 静默退回 `direction_a_r1` 或 `s0_poster`**，`uncaughtPageErrors === 0`。
5. **Gate 05 · 双视口 CWV 与全仓净度闸门（PASS）**：
   - Desktop `1440×900` & Mobile `375×812`：`CLS === 0.000`、`scrollWidth === 375 px`（零横滚）；`STRICT_HEX=1 check_gates.sh` 返回 `EXIT=0`。

---

## 二、 放行裁决与转正融合微调说明

空间 1 · Wave 1B V1 跑测（`ag/hero-r3-wave1B-tumbler-v1`）**复核无误、正式通过（`L4_RESULT: PASS`）**，立即签发不可变 A/B 双方向融合正式手册 **`L5@v02`**。因 3 份 `.glb` 二进制本身已 100% 达标无需重烘，正式合入 `L5@v02` 时仅须执行 **1 项纯元数据版本号升格**：将 `prod-scene-tumbler-v01.json`、`MODEL_MANIFEST.json` 与 `REGISTRY.json` 中的 `l5_version` 由 `"L5@v01"` 升格为 `"L5@v02"`（保留 3 份 `.glb` `SHA-256` 不变）即可直接封盘上桶！
