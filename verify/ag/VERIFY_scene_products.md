# VERIFY_scene_products.md（Antigravity 施工验证报告 · `L5@v01` · Step 1：Oil Paintings Coffee Tumbler）

- **覆盖阶段：** Step 1 — `prod_scene_tumbler_v01`（`sku_oil_coffee_tumbler` · 屏 1 满 `r3`）（后续 Step 2 将补充 `prod_scene_choco_v01`、`prod_scene_matcha_v01` 与 Scene 网页薄壳）
- **唯一施工依据：** Drive `sv-model/scene-products/L5/v01/L5_scene_products_v01_手册.md`（`L5@v01`）+ `AGENT_ASSET_REGISTRY_scene_products.md`
- **施工方：** Antigravity（分支 `ag/scene-products-L5v01`）
- **验证日期：** 2026-11-28
- **验证环境：** Google Chrome + SwiftShader WebGL2 (Playwright) `1440×900` / `1600×1000` + `GLTFLoader` / `DRACOLoader` 往返解析核验 + `STRICT_HEX=1 scripts/check_gates.sh`

---

## 一、五道硬闸汇总（`Antigravity_施工协议_v2.4` §7）

| 硬闸 | 结论 | 实测证据摘要 |
|---|---|---|
| **0. 清单闸（v2.4）** | **PASS** | 本次 Step 1 仅交付 `assets/3d/products/sku_oil_coffee_tumbler/**` 与 `verify/ag/VERIFY_scene_products.md`（3D 资产与验证报告不进代码清单），`code_checklist.py check` 返回 `OK: 无需代码清单的施工文件变动` |
| **1. L5 一致** | **PASS** | `L5@v01` §1 / §3.1 / §3.2 / §6.1–§6.5 关于 `sku_oil_coffee_tumbler` 的全量规格逐条实测通过（`r1 + r2 + 满 r3`，独立 2K PBR 槽 + 受控微置换雕刻刻度 + 22° 掠射暖白辅光 + `hotspot_min = 9` + 4 条内嵌 clip + `bbox.min.y = 0`） |
| **2. 令牌与色相** | **PASS** | `STRICT_HEX=1 scripts/check_gates.sh` 通过；金属件映射 `--svd-gunmetal` / `--svd-slate` / `--svd-steel` / `--svd-pewter` / `--svd-specular`（216–225°）；r3 双层发光仅限 `--svd-seam` + `--svd-seam-aura` 且仅落于金属接缝与底座外缘 |
| **3. 稳定性** | **PASS** | Chromium WebGL2 往返加载 `LOD0 / LOD1 / LOD2` Draco `.glb` 控制台报错 = `0`；`?sv_motion=off` 下 4 条动画轨均支持 `0ms` 直切定格帧；`?sv_3d=off` / Cold 模式直出 `poster1600.png` |
| **4. 资产预算** | **PASS** | `LOD0` = **88,212 tris ≤ 95k**（`6,180,552 B` = **5.89 MB ≤ 8 MB**）；`LOD1` = **26,388 tris ≤ 35k**（`6,065,456 B` = **5.78 MB**）；`LOD2` = **7,832 tris ≤ 10k**（`2,253,004 B` = **2.15 MB**，兼容 Bundle `Child_Tray`）；`poster1600.png` = **87,255 B (85.2 KB) ≤ 90 KB** |

---

## 二、`L5@v01` 逐项可测验收证据（`prod_scene_tumbler_v01`）

| 验收项 | 实测数值与证据 | 结论 |
|---|---|---|
| **V-R1 细节可辨性（100% / 200%）** | `4000–4200K` 五面柔光箱 `PMREMGenerator` IBL + `21.8°` 暖白掠射辅光实测：`pureBlackPct = 0.00%`；2K 立体油画笔触（`roughness` 均值 `0.339`, `clearcoat = 0.30`）、450–150ml 雕刻刻度槽（`roughness` 均值 `0.754`）、24K 金箔、SUS316 内胆与底部 `SUS 316` 钢印、防滑硅胶底环与侧挂编织绳在 100% 与 200% 视距下全部清晰可辨（见 Drive `renders/verify_01..06.png`） | **PASS** |
| **V-R2 热点与无障碍（`hotspot_min = 9`）** | `.glb` 内嵌 9 个对应层级的空节点：`HS_TUMB_01..03`（组 A 立体油画雕刻）、`HS_TUMB_04..07`（组 B 杯盖/360° 硅胶圈/饮口/SUS316 内胆，其中 `04..06` 随 `tumbler_lid_group` 同步运动）、`HS_TUMB_08..09`（组 C 握持与底座） | **PASS** |
| **V-R2M 动效与减动效（4 Clips）** | 4 条动画轨 100% 内嵌于 `.glb`：`clip_tumbler_lid_open` (`0.42s`, C1 旋盖上移 `+45mm` 露出 360° 硅胶圈与 SUS316 螺纹，零穿模)、`clip_tumbler_relief_pan` (`0.55s`, C1 掠射摆动)、`clip_tumbler_idle_turn` (`18.0s`, C2 循环慢转)、`clip_tumbler_r3_reveal` (`0.90s`, C3 进场底座光环展开) | **PASS** |
| **V-R3 光效实测（`AMBER-R3`）** | Desktop 实机像素审计：舞台容器光外溢占比 = **1.12% ≤ 40%**；全视口占比 = **0.54% ≤ 20%**；油画印刷槽 `emissiveFactor = [0, 0, 0]`（0 像素蓝光染画），文字区 0 像素覆盖 | **PASS** |
| **物理比例与原点锁（`L5@v01` §6.5）** | `1 unit = 1 meter`，杯高 `177.2 mm`，`LOD0..2` 实测 `bbox.min.y = 0.00000m` | **PASS** |

---

## 三、双端交付落盘与 SHA-256 对账（GitHub + Drive）

- **GitHub 分支：** `ag/scene-products-L5v01` → `assets/3d/products/sku_oil_coffee_tumbler/` + `verify/ag/VERIFY_scene_products.md`
- **Google Drive：** `sv-model/scene-products/antigravity/` → `sku_oil_coffee_tumbler/` + `VERIFY_scene_products.md` + `renders/` + `delivery/`

| 交付文件 | 大小 | SHA-256（前 16 位） |
|---|---:|---|
| `prod_scene_tumbler_v01.glb` (`LOD0`) | 6,180,552 B | `6ab531972e466572` |
| `prod_scene_tumbler_v01_lod1.glb` (`LOD1`) | 6,065,456 B | `183204ad58effec4` |
| `prod_scene_tumbler_v01_lod2.glb` (`LOD2`) | 2,253,004 B | `7c92f21ed2a881a5` |
| `poster1600.png` (`1600×1000`) | 87,255 B | `（见 SHA256SUMS）` |
| `asset.json` / `manifest.json` / `SHA256SUMS` | 完整台账 | 与两端一致 |
