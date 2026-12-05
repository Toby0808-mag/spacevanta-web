# L5@v02 不可变正式施工与封盘手册（A/B 双方向融合版）· 空间 1 Wave 1B（模型侧 `M-P`：`hero-r3-wave1B`）

- **文档地位（`11 v2.0` & `06`）**：本手册为 Wave 1B V1 跑测全绿通过后正式合入的 **A/B 双方向融合终版唯一不可变基准（`L5@v02`）**；原 `L5@v01`（`sv-models/商品模型/hero-r3-wave1B/X/X/L5@v01/`）永久封存保留不删不改。
- **三端权威路径**：
  - Google Drive / 三端主树：`sv-models/商品模型/hero-r3-wave1B/X/V1/L5@v02/正式交付/L5_hero_r3_wave1B_v02_AB融合手册.md`
  - GitHub 仓库保护区：`design/model-product/hero-r3-wave1B/V1/L5/v02/L5_hero_r3_wave1B_v02_AB融合手册.md`
- **协同软特效手册**：`sv-softfx/sfx3-hero-r3/X/V1/L5@v02/正式交付/L5_sfx3_hero_r3_v02_AB融合手册.md`
- **对象类型与分级**：`KIND: M-P` · `r_tier: "r3"`（四级降级链：`r3 -> r2 -> r1 -> S0 4000K 同源冷图海报`）
- **V1 跑测依据**：`verify/ag/VERIFY_hero_r3_tumbler_V1.md`（已签发 `L4_RESULT: PASS`）

---

## 一、 A/B 双方向融合正式资产冻结表（已验通二进制直接转正，零重烘）

### 1.1 升版模型：`prod_scene_tumbler_v01`（油画保温随行杯 · `P4-01` · A/B 双方向融合正式版）
以下 3 份 `.glb` 已在 `ag/hero-r3-wave1B-tumbler-v1` 通过全部工程闸门（Khronos `0 Err / 0 Warn / 0 Hint`、全水密二流形、`bbox.min.y === 0.000000 m`、双引擎零穿模），直接作为 `L5@v02` 正式资产锁定：

| LOD 档位 | 文件名 | 实测体积 (B) / 预算 | 三角面 | 锁定 `SHA-256` | R2 双前缀覆盖键 |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **`lod0 (r3)`** | `prod_scene_tumbler_v01.glb` | `480,368 B` / `4 MB` | `4,804` | `98acbbbcbb0cc9a01d934e2be7e84fa1a72d9a6588c989ff1cb2b24c447f34d9` | `sv-model/product/p4-01/prod_scene_tumbler_v01.glb`<br>`product/prod_scene_tumbler_v01.glb` |
| **`lod1 (r2)`** | `prod_scene_tumbler_v01_lod1.glb` | `290,460 B` / `2.2 MB` | `2,956` | `dd380a26ce8e933d59ef02b73030efc1dabb6d7c2e1bd3ecf5a60da8c57cb2ce` | `sv-model/product/p4-01/prod_scene_tumbler_v01_lod1.glb`<br>`product/prod_scene_tumbler_v01_lod1.glb` |
| **`lod2 (r1)`** | `prod_scene_tumbler_v01_lod2.glb` | `116,980 B` / `350 KB` | `1,780` | `030395f1978e6a2ae58cf62d25afdf531b7a7c816127919834ce838fabe8bb17` | `sv-model/product/p4-01/prod_scene_tumbler_v01_lod2.glb`<br>`product/prod_scene_tumbler_v01_lod2.glb` |

- **A/B 双方向融合结构锁定规范**：
  1. **Direction A（外壁纯净艺术质感）**：`mesh_tumbler_outer_shell` 保留 `1=A` 浮雕油画法线 + `KHR_materials_clearcoat` 清漆通道，响应 `4800K` 自然窗景掠射高光；**外壁严禁假印刷刻度（`exteriorScaleLinesForbidden: true`）**。
  2. **Direction B（内壁三维光学水位标尺）**：内置水密 `mesh_tumbler_vacuum_gap`（双层真空断热夹层）、`mesh_tumbler_inner_liner`（316L/陶瓷感食品接触内胆）及 4 道实体微雕水位环（距外壁安全厚度 **`6.30 mm`**）：
     - `mesh_tumbler_scale_150`（`HS_TUMBLER_SCALE_01` · `150 ml / 5 oz` · `y=56.0 mm`, 内径 `33.05 mm`）
     - `mesh_tumbler_scale_250`（`HS_TUMBLER_SCALE_02` · `250 ml / 8.5 oz` · `y=80.0 mm`, 内径 `34.17 mm`）
     - `mesh_tumbler_scale_350`（`HS_TUMBLER_SCALE_03` · `350 ml / 12 oz` · `y=104.0 mm`, 内径 `34.95 mm`）
     - `mesh_tumbler_scale_450`（`HS_TUMBLER_SCALE_04` · `450 ml / 15 oz` · `y=128.0 mm`, 内径 `35.49 mm`）
  3. **三态融合交互与安全兜底**：外置 `sv-fx-model.js`（v1.3.0）驱动 `State A`（默认纯净外壁）、`State B`（外壳退让内胆全显）、`State A+B`（`localClippingEnabled` 半剖融合同屏展示油画外壁 + 双层真空层 + 内壁刻度），饮品区蓝光溢出 **`0.0%`**，减动效 `0ms` 直切，5 类故障 100% 静默退回纯 A `r1` 基线；既有 `clip_lid_peek`、`HS_TUMBLER_01..06`、四站全开及 `0ms` 写入 `sv_routine_draft_v1` 全部保留。

### 1.2 零漂移继承项（严禁在本融合单修改）
- **`prod_scene_choco_v01`（巧礼盒 · `P5-02R/P5-02`）**：100% 继承已封板的 `L5@v01` 3 份 `.glb` 与外置 Profile（`0` 字节漂移）。
- **`scene_bundle_hero_r3`（全站第 3 款重度 `r3` 槽位）**：维持 `RESERVED_SLOT_3`（`auto_download: false`），本融合单封盘后即可按排期单独立项启动。

---

## 二、 正式融合合入必做收口项（零重烘，仅元数据升格 + 三端封盘）

1. 将 `MODEL_MANIFEST.json`（仓库与 R2 双目录）中 `prod_scene_tumbler_v01`（`lod0/lod1/lod2`）的 `l5_version` 正式标记为 **`"L5@v02"`**，并确认 3 份 `SHA-256` 与上表完全一致；
2. 保留既有 `S0` 同源冷图海报 `web/public/sv-model/posters/prod_scene_tumbler_v01_s0.webp`（默认 `S0` 与升维初态均为纯净 State A，视角 1:1 零跳变）；
3. 严守零触碰 Checkout（`Z0`）、`protected-data.json` 与 `L5@v01/` 封存目录；执行 `STRICT_HEX=1 check_gates.sh` 与 `delivery_final.py check` 全绿后签发 `FINAL.md`，上传 R2 双前缀并按 `R2_PURGE_URLS.txt` 执行精确 **Custom Purge**。
