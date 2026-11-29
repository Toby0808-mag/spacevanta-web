# VERIFY_scene_products.md（Antigravity 施工验证报告 · `L5@v01` · 协议 `v3.0` · Step 1：Oil Paintings Coffee Tumbler 满 `r3` 终版）

- **覆盖阶段：** Step 1 终版 — `prod_scene_tumbler_v01`（`sku_oil_coffee_tumbler` · 屏 1 满 `r3`）（完成后顺接 Step 2：巧克力弱 `r3` + Matcha 弱 `r2` + Scene 网页薄壳）
- **唯一施工依据：** Drive `sv-model/scene-products/L5/v01/L5_scene_products_v01_手册.md`（`L5@v01`）+ `AGENT_ASSET_REGISTRY_scene_products.md`
- **协议基线：** SpaceVanta 工程协议 `v3.0`
- **施工方：** Antigravity（分支 `ag/scene-products-L5v01`）
- **验证日期：** 2026-11-28
- **验证环境：** Google Chrome + SwiftShader WebGL2 (Playwright) `1280×800` / `1440×900` / `1600×1000` + `GLTFLoader` / `DRACOLoader` 往返解析核验 + `STRICT_HEX=1 scripts/check_gates.sh`

---

## 一、五道硬闸汇总（工程协议 `v3.0`）

| 硬闸 | 结论 | 实测证据摘要 |
|---|---|---|
| **0. 清单闸（v3.0）** | **PASS** | Step 1 交付 `assets/3d/products/sku_oil_coffee_tumbler/**` 与 `verify/ag/VERIFY_scene_products.md`（3D 资产与验证报告不进代码清单），`code_checklist.py check` 返回 `OK: 无需代码清单的施工文件变动` |
| **1. L5 一致** | **PASS** | `L5@v01` §1 / §3.1 / §3.2 / §6.1–§6.5 全量规格逐条通过（满 `r3` 舞台光效、独立 2K PBR 槽 + 受控微置换雕刻刻度 + 22° 掠射暖白辅光 + `hotspot_min = 9` + 4 条内嵌 clip + `bbox.min.y = 0`） |
| **2. 令牌与色相** | **PASS** | `STRICT_HEX=1 scripts/check_gates.sh` 通过；金属件映射 `--svd-gunmetal` / `--svd-slate` / `--svd-steel` / `--svd-pewter` / `--svd-specular`（216–225°）；`r3` 双层发光与径向底盘衰减层仅限 `--svd-seam` + `--svd-seam-aura`，油画区 `oilBleedPixels = 0` |
| **3. 稳定性** | **PASS** | Chromium WebGL2 往返加载 `LOD0 / LOD1 / LOD2` Draco `.glb` 控制台报错 = `0`；`?sv_motion=off` 下 4 条动画轨均支持 `0ms` 直切定格帧；`?sv_3d=off` / Cold 模式直出 `poster1600.png` |
| **4. 资产预算** | **PASS** | `LOD0` = **88,480 tris ≤ 95k**（`6,094,424 B` = **5.81 MB ≤ 8 MB**，2K）；`LOD1` = **26,548 tris ≤ 35k**（`941,672 B` = **0.90 MB ≤ 2.2 MB**，1K）；`LOD2` = **7,676 tris ≤ 10k**（`247,164 B` = **241.4 KB ≤ 350 KB**，512px 且已剥离 `r3` 舞台光环）；`poster1600.png` = **87,360 B (85.3 KB) ≤ 90 KB** |

---

## 二、`L5@v01` 逐项可测验收证据（含 3 项复评整改闭环）

| 验收项 | 实测数值与证据 | 结论 |
|---|---|---|
| **V-R1 细节可辨性（100% / 200%）** | `4000–4200K` 五面柔光箱 `PMREMGenerator` IBL + `21.8°` 暖白掠射辅光实测：`pureBlackPct = 0.00%`；2K 立体油画笔触（`roughness` 均值 `0.339`, `clearcoat = 0.30`）、450–150ml 雕刻刻度槽（`roughness` 均值 `0.754`）、24K 金箔、SUS316 内胆与底部 `SUS 316` 钢印、防滑硅胶底环与侧挂编织绳在 100% 与 200% 视距下全部清晰可辨（`renders/verify_02..06.png`） | **PASS** |
| **V-R2 热点与无障碍（`hotspot_min = 9`）** | `.glb` 内嵌 9 个对应层级的空节点：`HS_TUMB_01..03`（组 A）、`HS_TUMB_04..07`（组 B，开盖时 `04..06` 随 `tumbler_lid_group` 同步上移 `+45mm`）、`HS_TUMB_08..09`（组 C） | **PASS** |
| **V-R2M 动效与减动效（4 Clips）** | 4 条动画轨 100% 内嵌于 `.glb`：`clip_tumbler_lid_open` (`0.42s`)、`clip_tumbler_relief_pan` (`0.55s`)、`clip_tumbler_idle_turn` (`18.0s`)、`clip_tumbler_r3_reveal` (`0.90s`，补交 4 关键帧分镜 `renders/verify_07_r3_reveal_keyframes.png`：`t = 0.00s / 0.30s / 0.60s / 0.90s`)，全部零穿模且支持 `?sv_motion=off` `0ms` 定格 | **PASS** |
| **V-R3 满 `r3` 舞台光效实测（`AMBER-R3`）** | Desktop `1280×800` 实机 `r3 − r1` 逐像素差分审计：常规静息舞台光外溢 = **18.22%**（目标区间 `18%–26%`，硬上限 `≤ 40%`）；全视口光外溢 = **10.83%**（目标区间 `8%–12%`，硬上限 `≤ 20%`）；油画表面蓝光污染 `oilBleedPixels = 0`；文字区 0 像素覆盖（见 `renders/verify_01_r3_hero.png` 与 `renders/verify_07_r3_reveal_keyframes.png`） | **PASS** |
| **LOD1 / LOD2 复用与减重（`L5@v01` §6.5）** | `LOD1` 降 1K 贴图至 `0.90 MB ≤ 2.2 MB`；`LOD2` 已彻底剥离 `r3_stage_aura_group`（`r3StageAuraPresent = false`），包围盒回归真实杯径 `[-0.0455, 0.00000, -0.0458] .. [0.0598, 0.17721, 0.0472] m`，贴图降 512px 至 `241.4 KB ≤ 350 KB`，零穿模直挂 Bundle `Child_Tray`（`bay_1..bay_6`） | **PASS** |

---

## 三、双端交付落盘与字节 / SHA-256 精确对账（与 `manifest.json` 100% 一致）

- **GitHub 分支：** `origin/ag/scene-products-L5v01` → `assets/3d/products/sku_oil_coffee_tumbler/` + `verify/ag/VERIFY_scene_products.md`
- **Google Drive：** `sv-model/scene-products/antigravity/` → `sku_oil_coffee_tumbler/` + `VERIFY_scene_products.md` + `renders/` + `delivery/`

| 交付文件（对齐 `manifest.json`） | 贴图分辨率 | 精确字节数（Bytes） | SHA-256（完整前 16 位） | 预算判定 |
|---|---:|---:|---|:---:|
| `prod_scene_tumbler_v01.glb` (`LOD0`) | `2048×2048` | `6,094,424 B` | `b0e93f3dae677f4e` | **PASS (≤ 8 MB)** |
| `prod_scene_tumbler_v01_lod1.glb` (`LOD1`) | `1024×1024` | `941,672 B` | `d09fbfba73a0cac3` | **PASS (≤ 2.2 MB)** |
| `prod_scene_tumbler_v01_lod2.glb` (`LOD2`) | `512×512` | `247,164 B` | `ea3e8ec663640ce4` | **PASS (≤ 350 KB)** |
| `poster1600.png` (`1600×1000`) | `1600×1000` | `87,360 B` | `cf368d323720eb5a` | **PASS (≤ 90 KB)** |
