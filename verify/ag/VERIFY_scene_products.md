# VERIFY_scene_products.md（Antigravity 施工验证报告 · `L5@v02` · 协议 `v3.0` · 方案 A · Batch 1：`prod_scene_tumbler_v01` 满 `r3` 正式三端交付）

- **覆盖阶段：** Batch 1 正式交付 — `prod_scene_tumbler_v01`（`sku_oil_coffee_tumbler` · 满 `r3`）
- **唯一施工与交付依据：** Drive `model-product/scene-products/gemini/L5/v02/L5_scene_products_v02_手册.md`（`L5@v02`，同步镜像 `sv-model/scene-products/L5/v02/`；`L5/v01/` 封存不动）+ `SMART_MODEL_REGISTRY_scene_products.md`
- **协议基线：** SpaceVanta 总协议 `v3.0`（00）· 交付协议（三端）`v1.0`（11）· 模型资产与全局驱动层协议 `v1.0`（12）
- **施工方：** Antigravity（分支 `ag/scene-products-L5v02`）
- **验证日期：** 2026-11-29
- **验证环境：** Google Chrome + SwiftShader WebGL2 (Playwright `1280×800` / `1440×900` / `1600×1000`) + `scripts/model_gate.py`（闸 A）+ Khronos `gltf-validator` & `@gltf-transform/core`（闸 B）+ `three.js GLTFLoader` & `react-three-fiber useGLTF` 双框架实测（闸 C）+ `scripts/links_check.py` + `STRICT_HEX=1 scripts/check_gates.sh`

---

## 一、三层技术闸实测报告（协议 12 §2 · `V-GATE`）

### 1.1 技术闸 A（CI · `scripts/model_gate.py`）
- `MODEL_MANIFEST.json` 完整登记 3 级 LOD（`store: "R2"`, `bucket: "sv-models"`, `cdn_base: "https://assets.spacevanta.com"`, `key: "m/scene-products/..."`, `in_repo: true`, 零 `r2.dev`）。
- 校验结果：**PASS**（魔数/版本 2.0/头部长度/无外部 URI/`extensionsRequired` ⊆ 白名单/`sha256` 与 `bytes` 零偏差/全部低于 `l5_budget_bytes` 与 300MB 硬上限）。

### 1.2 技术闸 B（Khronos `gltf-validator` + `@gltf-transform/core`）
- 复核时修复了动画采样器 `interpolation` 由整数 `9729` 改为标准字符串 `"LINEAR"`，3 级 LOD 全部实现 **0 Errors**：

| 文件 | `gltf-validator` Errors | Warnings | Infos | `glTF-Transform` 网格 / 材质 / 贴图 / 动画 | 结论 |
|---|---:|---:|---:|---|:---:|
| `prod_scene_tumbler_v01.glb` | **0** | 2 | 41 | 21 / 16 / 7 / 4 | **PASS** |
| `prod_scene_tumbler_v01_lod1.glb` | **0** | 2 | 41 | 21 / 16 / 7 / 4 | **PASS** |
| `prod_scene_tumbler_v01_lod2.glb` | **0** | 2 | 37 | 19 / 14 / 6 / 4 | **PASS** |

### 1.3 技术闸 C（双框架实机加载：`three.js GLTFLoader` + `react-three-fiber useGLTF`）
- *环境说明*：Headless Chromium + SwiftShader CPU 软光栅（`1280×800`，真实 GPU 设备帧率将显著高于软光栅）；以下数据全部如实记录，零控制台报错（`three: 0 errors`, `r3f: 0 errors`）。

| 框架 | 档位 / 文件 | 实测加载耗时（ms） | 实测软光栅帧率（FPS） | 热点 / 动画数 | 降级链路验证 | 结论 |
|---|---|---:|---:|---:|---|:---:|
| **`three.js GLTFLoader`** | `LOD0` (`r3`) | `620.1 ms` | `6.2 FPS` | `9 / 4` | 满 `r3` 光环与双层金属接缝正常显影 | **PASS** |
| **`three.js GLTFLoader`** | `LOD1` (`r2`) | `202.7 ms` | `2.9 FPS` | `9 / 4` | 关 `r3` 底座光环、留 9 热点与接缝 | **PASS** |
| **`three.js GLTFLoader`** | `LOD2` (`r1`) | `85.2 ms` | `6 FPS` | `9 / 4` | 无 `r3` 光环、真实杯径包围盒 | **PASS** |
| **`three.js GLTFLoader`** | `Cold` (`poster1600.png`) | `0 ms` | `0`（0 WebGL） | — | 直出本地静图 `poster1600.png` | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD0` (`r3`) | `1278.5 ms` | `4.6 FPS` | `9 / 4` | `useGLTF` + Draco 解码与 `r3` 正常渲染 | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD1` (`r2`) | `9149.1 ms` | `18.2 FPS` | `9 / 4` | `r2` 降级切换正常（软光栅重初始化含入耗时） | **PASS** |
| **`react-three-fiber useGLTF`** | `LOD2` (`r1`) | `4072.4 ms` | `26.7 FPS` | `9 / 4` | `r1` 降级与无光环杯体渲染正常 | **PASS** |
| **`react-three-fiber useGLTF`** | `Cold` (`poster1600.png`) | `0 ms` | `0`（`activeWebGL = 0`） | — | 卸载 Canvas 直出 `poster1600.png` | **PASS** |

---

## 二、`L5@v02` 逐项可测验收证据（Batch 1 · `prod_scene_tumbler_v01`）

| 验收项 | 实测数值与证据 | 结论 |
|---|---|---|
| **V-R1 细节与防死黑** | `4000–4200K` 五面柔光箱 IBL + `21.8°` 暖白掠射辅光：`pureBlackPct = 0.00%`；2K 立体油画笔触（`roughness 0.339`, `clearcoat 0.30`）、雕刻刻度槽（`0.754`）、24K 金箔、SUS316 内胆与 `SUS 316` 钢印、硅胶底环与编织绳 100%/200% 全清晰 | **PASS** |
| **V-R2 热点（`hotspot_min = 9`）** | `.glb` 内嵌 `HS_TUMB_01..09` 全部 9 个标准空节点（组 A/B/C），开盖时 `04..06` 随 `tumbler_lid_group` 同步运动 | **PASS** |
| **V-R2M 动效与减动效（4 Clips）** | 4 条内嵌动画轨全部零穿模且支持 `?sv_motion=off` `0ms` 定格；已附 `clip_tumbler_r3_reveal` 4 关键帧分镜 `renders/verify_07_r3_reveal_keyframes.png` | **PASS** |
| **V-R3 满 `r3` 光效实测** | Desktop `1280×800` `r3 − r1` 差分：舞台容器光外溢 **18.22%**（目标 `18%–26%`，≤40%）；全视口 **10.83%**（目标 `8%–12%`，≤20%）；`oilBleedPixels = 0`；文字 0 覆盖 | **PASS** |
| **V-LINK 链接登记** | `links/LINKS.md` 已登记 `scene-products-tumbler`（`LINKED` → `https://assets.spacevanta.com/m/scene-products/prod_scene_tumbler_v01.glb`）与 `theme-scene-caller`（`DEFERRED` → `deferred/theme-scene/PROPOSAL.md`），`scripts/links_check.py` 通过 | **PASS** |
| **V-FINAL 清理与三端同步** | 作用域 `assets/3d/products/sku_oil_coffee_tumbler/` 内 `_trial/` 数量 = `0`；已签发 `delivery/ag-scene-products-L5v02/FINAL.md` 并同步三端 | **PASS（待主干补入 `design/model-product/scene-products/L4/` 镜像）** |

---

## 三、资产台账字节与 SHA-256 精确对账（与 `MODEL_MANIFEST.json` / `manifest.json` 100% 一致）

| 交付文件 | R2 键（`sv-models`） | 精确字节数（Bytes） | `l5_budget_bytes` | SHA-256（前 16 位） | 结论 |
|---|---|---:|---:|---|:---:|
| `prod_scene_tumbler_v01.glb` (`LOD0` · `r3`) | `m/scene-products/prod_scene_tumbler_v01.glb` | `6,094,452 B` | `8,388,608 B` | `063757cc3e83eebd` | **PASS** |
| `prod_scene_tumbler_v01_lod1.glb` (`LOD1` · `r2`) | `m/scene-products/prod_scene_tumbler_v01_lod1.glb` | `941,700 B` | `2,306,867 B` | `afce27b593554ce6` | **PASS** |
| `prod_scene_tumbler_v01_lod2.glb` (`LOD2` · `r1` · 无光环) | `m/scene-products/prod_scene_tumbler_v01_lod2.glb` | `247,188 B` | `358,400 B` | `41bfa640c8f2efb9` | **PASS** |
| `poster1600.png` (`1600×1000` Cold) | 降级静图 | `87,360 B` | `92,160 B` | `cf368d323720eb5a` | **PASS** |
