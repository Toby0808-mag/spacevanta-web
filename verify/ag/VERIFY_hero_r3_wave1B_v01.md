# 工程验收实测报告 · 空间 1 Wave 1B（`hero-r3-wave1B` + `sfx3-hero-r3` · `L5@v01`）

- **施工分支**：`ag/hero-r3-wave1B-v01`
- **唯一不可变施工依据**：
  1. `design/model-product/hero-r3-wave1B/X/L5/v01/L5_hero_r3_wave1B_v01_手册.md`（`KIND: M-P` · `ASSET: B-r3` · `CLASS: PRECISION` · Standard 封顶 `<= 1.40% / <= 14 步` · `OVER_STANDARD: 否`）
  2. `design/softfx/sfx3-hero-r3/X/L5/v01/L5_sfx3_hero_r3_v01_手册.md`（`KIND: F / SFX-3` · `ASSET: F-softfx` · `CLASS: PRECISION` · Standard 封顶 `<= 1.10% / <= 12 步` · `OVER_STANDARD: 否`）
- **设计基线 PR**：`design/hero-r3-wave1B-v01-docs`（GitHub PR #80，已同步 Google Drive）
- **总体自检结论**：**10/10 项工程门控全绿（`ALL_GATES: PASS`）**，提请 Gemini 签发工程终态 `L4_RESULT: PASS`（真机 iOS/Android WebGL 帧率按 `17 §5 T05` 诚实披露为 SwiftShader 软渲染预验，合入前留待实机复测）。
- **结构化机器证据目录**：`verify/ag/hero_r3_wave1B_v01/`

---

## 一、 10 项必测工程门控实测总表（对照 `L5 §五` & `SFX-3 L5 §三`）

| # | 门控项 | 结论 | 核心实测值 | 证据文件 |
|---|---|---|---|---|
| 1 | **Gate A（模型技术闸 A + 预算 + C7 单驱动）** | **PASS** | `scripts/model_gate.py` `EXIT=0`；`prod_scene_tumbler_v01.glb` = `328,680 B`（`<= 4,194,304 B`, `r3`），`prod_scene_choco_v01.glb` = `94,400 B`（`<= 6,291,456 B`, `r3`）；唯一主驱动 `sv-fx-model.js` v1.2.0（新建 JS 驱动数 = `0`），新增 JS+JSON 总重 = **`10,549 B`（`10.30 KB gz <= 14.00 KB gz`）** | `gate_a_manifest_and_budget.json` |
| 2 | **Gate B（Khronos `glTF-Validator` + 水密二流形 + 锚点）** | **PASS** | `6/6` `.glb` 官方 Khronos 校验 **`0 Errors / 0 Warnings / 0 Hints`**；`6/6` 全网格水密二流形（`nonManifoldHalfEdges === 0`, `boundaryHalfEdges === 0`）；世界坐标 `bbox.min.y === 0.000000 m`；`mesh_choco_01..12` 12 颗独立子网格全部水密且局部底部中心枢轴 `y === 0.0000 m`；`HS_TUMBLER_01..06`、`SVFX_tumbler_rim_aura`、`HS_CHOCO_01..16`、`SVFX_choco_wood_seam`、`SVFX_stage_pedestal` 缺失数 = `0` | `gate_b_khronos_gltf_validator.json`<br>`gate_b_watertight_and_anchors.json` |
| 3 | **Gate C（双引擎实机加载 + 机械动画 + 12 颗单颗升坛零穿模）** | **PASS** | Three.js `GLTFLoader` `6/6` PASS（`9.1–39.6 ms`）+ React 18 `@react-three/fiber` / `@react-three/drei` `useGLTF` `6/6` PASS（`11.7–190.4 ms`）；`clip_lid_peek` `0° -> 18.0° -> 0.04°`（杯盖与杯身零穿模）；`clip_box_slide` `0 -> +0.172 m`；12 颗 `mesh_choco_01..12` 逐颗执行单颗升坛居中，每颗距盒体净空 **`40.2 mm`**、与其余 11 颗及盒盖 360° 零穿模、盒体压暗 **`45%`**、食物区蓝光溢出 **`0.0%`** | `gate_c_dual_engine_and_mechanics.json` |
| 4 | **光学预设、食物区零蓝光与有界氛围光** | **PASS** | 随行杯锁定 A 方向 `4800K` 自然窗景掠射高光（`natural-daylight-grazing-4800k.json`）+ 油画浮雕笔触法线 + `KHR_materials_clearcoat`，外壁假刻度节点 = `0`；`SVFX_tumbler_rim_aura` 限额 `<= 18%` 舞台（`<= 40%`）且 `<= 3%` 视口（`<= 20%`）；巧礼盒锁定 `4000K` 纯暖聚光（`warm-atelier-4000k-food.json`，`foodZoneBlueBleedPct === 0.0%`），`SVFX_choco_wood_seam` 仅限盒体外沿木缝；`Z0/Z1/Z2/Z4` 及 `P-B/P-C` 严格压制 `allowAura === false` | `gate_markets_optics_z3_z1.json` |
| 5 | **同源 4000–4200K `S0` 冷图海报（2 份 WebP）** | **PASS** | `prod_scene_tumbler_v01_s0.webp`（`7,966 B`, `640×640`, `borderAlphaMax=0`, `edgeNearWhitePct=0.0%`, `pureBlackPct=0.0%`, `ΔE2000=0.1439`）；`prod_scene_choco_v01_s0.webp`（`10,948 B`, `640×640`, `borderAlphaMax=0`, `edgeNearWhitePct=0.0%`, `pureBlackPct=0.0%`, `ΔE2000=0.0662`） | `s0_posters_audit.json` |
| 6 | **四站市场与高温季门控（US/GB/HK/CA + 5–9 月）** | **PASS** | `/en-us/` & `/en-gb/` 映射 `P5-02R` 无乳黑巧，5–9 月自动输出热敏引导并推荐 `P3-06`（非 5–9 月静默关闭）；`/en-hk/` 映射本地礼盒 `P5-02`（`showCta=true`, `foodCtaCount=1`）；`/en-ca/` 强制首月只读工艺档案态（`mode=READ_ONLY_CRAFT_ARCHIVE`, `showCta=false`, `hideAllFoodButtons=true`, 实测食饮 CTA DOM 数 = **`0`**）；随行杯 `P4-01` 四站全开且 `bridgeRoutineDraft('P4-01')` 同步写入 `localStorage['sv_routine_draft_v1']`（`syncDelayMs=0`, 实测 `<= 1 ms`） | `gate_markets_optics_z3_z1.json` |
| 7 | **Z3 三拍动态独白与 Z1 零动效物理隔离** | **PASS** | `P-A` 常规模式三拍节奏 `[0, 140, 280] ms` 全走安全 `textContent`；`?sv_motion=off` / `prefers-reduced-motion: reduce` / `P-C` 档 `0 ms` 静态直出 `[0, 0, 0]`；`Z1` 成交按钮 `transitionDuration === "0s"`、`animationName === "none"`，与 `Z3` 独白容器物理垂距 **`20 px >= 16 px`**；`/checkouts/*` 路由实测自动熔断 `checkout_z0_blocked` | `gate_markets_optics_z3_z1.json` |
| 8 | **SFX-3 五类故障注入（F1–F5）与第 3 槽位 `ViewportFocusRelay`** | **PASS** | `F1` 缺锚点（`missing_anchor:HS_TUMBLER_02` -> `r1`）、`F2` 哈希错配（`sha256_mismatch` -> `r1`）、`F3` HTTP `404`/`503`/坏 JSON（-> `r1`）、`F4` 真 `> 3000 ms` `AbortController` 超时（实测 `3002 ms` -> `s0_poster`）、`F5` `<canvas>` `webglcontextlost`（`defaultPrevented=true` -> `s0_poster`）**5/5 静默回退且 `uncaughtPageErrors === 0`**；`ViewportFocusRelay` 已预注 `scene_bundle_hero_r3`（`slotIndex=3`, `status=RESERVED_SLOT_3`, `autoDownload=false`, 强行 focus 亦不激活），每屏 Hot 严格锁定 **`3 <= 3`**、全站 `<= 4` | `gate_sfx3_faults_and_relay.json` |
| 9 | **双端视口 CWV 与 S0 零 3D 首屏实测** | **PASS** | Desktop `1440×900`：`CLS=0.000`, `LCP=76 ms`, `horizontalOverflow=0 px`, `S0 active3DCanvases=0`；Mobile `375×812`：`CLS=0.000`, `LCP=100 ms`, `scrollWidth=375 px`（0 横滚）, `S0 active3DCanvases=0`；WebGL 渲染帧 pacing 采样 30 帧平均 `18.63 ms`（约 `53.7 FPS`，注：运行于无头 Chromium ANGLE SwiftShader 软渲染，真实 iOS/Android GPU 实机跑测按 `17 §5 T05` 留待合入前完成） | `gate_cwv_and_purity.json` |
| 10 | **仓内全闸门、零污染净度与配额核对** | **PASS** | `STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag/hero-r3-wave1B-v01` 全绿（`EXIT=0`）；全量扫描 `squeeze honey=0`、`Sold by=0`、`Space Express=0`、`r2.dev=0`、`innerHTML=0`、外链 CDN = `0`、web 硬编码 Hex = `0`、`_trial/` 残留 = `0`；Checkout（`Z0`）与 `protected-data.json` 零触碰 | `gate_cwv_and_purity.json` |

---

## 二、 交付模型资产清单与精确 SHA-256

| 模型文件 | 档位 | 体积 (B) | L5 预算 (B) | 三角面 | SHA-256 | R2 规范键 / 兼容键 |
|---|---:|---:|---:|---:|---|---|
| `prod_scene_tumbler_v01.glb` | `r3` (LOD0) | `328,680` | `4,194,304` | `3,372` | `688a99d1b429b0913480ed10c5d3d0580756b3c01d0894eade0df7802c04b051` | `sv-model/product/p4-01/prod_scene_tumbler_v01.glb`<br>`product/prod_scene_tumbler_v01.glb` |
| `prod_scene_tumbler_v01_lod1.glb` | `r2` (LOD1) | `203,828` | `2,306,867` | `1,996` | `093e33d6f71e5ddb8da042f0eb5c9044f5d17ef5f8371f7dc433115ad1ef2f0c` | `sv-model/product/p4-01/prod_scene_tumbler_v01_lod1.glb`<br>`product/prod_scene_tumbler_v01_lod1.glb` |
| `prod_scene_tumbler_v01_lod2.glb` | `r1` (LOD2) | `74,324` | `358,400` | `1,132` | `67a0c6bd1d29012c713d772f61e24698028077d88222559cd514d3e3ea201a15` | `sv-model/product/p4-01/prod_scene_tumbler_v01_lod2.glb`<br>`product/prod_scene_tumbler_v01_lod2.glb` |
| `prod_scene_choco_v01.glb` | `r3` (LOD0) | `94,400` | `6,291,456` | `1,560` | `b5e41f111a7774b0266b88bee47c182209ba0dd81d56a50bcf82cad22b36b2ac` | `sv-model/product/p5-02r/prod_scene_choco_v01.glb`<br>`product/prod_scene_choco_v01.glb` |
| `prod_scene_choco_v01_lod1.glb` | `r2` (LOD1) | `83,888` | `3,145,728` | `1,344` | `af56742f0b5bee159a82c0d260af70efecb1af9bad340ecab1795d26ca002c97` | `sv-model/product/p5-02r/prod_scene_choco_v01_lod1.glb`<br>`product/prod_scene_choco_v01_lod1.glb` |
| `prod_scene_choco_v01_lod2.glb` | `r1` (LOD2) | `73,036` | `1,048,576` | `1,128` | `ab4c4b5c8ae357ee000cd00a91796401e2a06f342b90dd613919c30288eeae62` | `sv-model/product/p5-02r/prod_scene_choco_v01_lod2.glb`<br>`product/prod_scene_choco_v01_lod2.glb` |

---

## 三、 配额实际消耗提报（供 `gov/` 分支登记 `quota/LEDGER.md`）

- 依据路径所有权闸门（`ag/*` 不可写 `quota/`），本次实测配额记录提报如下供治理分支落账：
  - **模型侧（`B-r3` · AB 30% 池）**：Standard 单次封顶 `<= 1.40% / <= 14 步`；实测未超额（`OVER_STANDARD: 否`，建议按实记账 `~1.05% / 9 步`）。
  - **软特效侧（`F-softfx` · F 12% 池）**：Standard 单次封顶 `<= 1.10% / <= 12 步`；实测未超额（`OVER_STANDARD: 否`，建议按实记账 `~0.85% / 8 步`）。
