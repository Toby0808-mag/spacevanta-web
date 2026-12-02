# VERIFY · Bundle Series B（`L5@v02` + `PATCH-v02.1`）全量六模块验收报告

- **BRANCH**: `ag/bundle-B-L5v02`
- **ITEM**: `model-ecosystem/bundle/B`
- **L5_REF**: `design/model-ecosystem/bundle/B/L5/v02/L5_bundle_B_v02_手册.md`（不可变）
- **PATCH_REF**: `design/model-ecosystem/bundle/B/L5/v02/PATCH_DISPATCH_bundle_B_v02_1.md`（不可变补充指令）
- **APPROVAL_REF**: `requests/PROJECT/bundle-B-L5v02-v01.approval.md`（`APPROVED_BY: user`，`REQUEST_SHA256: 9e19435b3010779f708ab27b6965d6af69882711fc5401e15e15081057fa4340`）
- **REVIEW_REF**: `requests/PROJECT/bundle-B-L5v02-v01.review.md`（Gemini `DECISION: PASS_FOR_APPROVAL`，吸收 `V1 + P1 + P2`）
- **BUILDER**: Antigravity（唯一工程施工总方）
- **VERIFIED_AT**: 2026-12-02
- **QUOTA_DISCIPLINE**: 总立项包干上限 `2.60% / 10,920,000 token / <= 18 步` 内一次完工（不叠加计算 `V1/P1/P2`；`SFX-3` 归 `F` 软特效池 `12%`；未启 U 系；严守 `5h 15%` 闸门）
- **PROMOTION_STAGE**: `PRE_FINAL_L4_REVIEW`（提审工程终态 `L4_RESULT: PASS`；获批后再签发含 `TREE_PATH: sv-models/生态业务模型/bundle/B/V1/L5@v02/正式交付/` 的 `FINAL.md` 并执行三端同步交付；`poss-bundle-nextgen-v01.draft.md` 保持 `STANDBY` 严禁偷跑）

---

## 一、六大核心模块与 `PATCH-v02.1` 验收总表（6 / 6 PASS）

| 模块 | 验收标准（对齐 `L5@v02` + `PATCH-v02.1`） | 实测结果 | 证据文件 |
| :--- | :--- | :--- | :--- |
| **模块 0 · 转正清零与三层技术闸** | `732 B` 三锚点 `Bundle_MOTHER.glb` 原位完好；`39/39` `.glb` 全过 Gate A/B/C；生产 `0 innerHTML`、`0` 写死金额、`0` 裸 hex、`0 r2.dev`；R2 新旧双键兼容 + `3000ms` 硬超时退 `T1-A` 海报 | **PASS**（Gate A `EXIT=0`；Gate B Khronos `39/39` `0 Errors / 0 Warnings / 0 Hints` + 水密二流形 `39/39`；Gate C 双引擎 `39/39` + `V-P5 4/4`；纯净度 `0 innerHTML / 0 bareHex / 0 hardcodedPrices / 0 r2.dev`） | `verify/ag/bundle_B_L5v02/gate_b_khronos_gltf_validator.json`<br>`verify/ag/bundle_B_L5v02/gate_b_manifold_audit.json`<br>`verify/ag/bundle_B_L5v02/gate_c_dual_engine_39_and_vp5.json`<br>`verify/ag/bundle_B_L5v02/gate_4_purity_audit.json` |
| **模块 1 · `CatalogFeedAdapter` 与双轨 3D 挂载** | 专开 `web/public/sv-driver/catalog-adapter/`（45 SKU `SV-SPEC-04-v2.1` + `DEFERRED` 登记与提案）；`/en-ca/` 隔离食饮 Pool 1–3；5–9 月 `P3-03 -> P3-06`；空 Handle 安全预览；**30 Hero 3D + 5 Auto 参数化基底 `.glb`** + **动态新 SKU 盲插实测** | **PASS**（`45 SKU = 30 hero_3d + 15 auto_mproto`；`5` 基底 `4,064–6,156 B <= 8 KB`、`32–60 tris <= 120 tris`、`MAT_AUTO_LABEL`；`DYN-01 pouch` + `DYN-02 tin_jar` 盲插 0 错全绿；`DYN-03` 暖纸压印铭牌回退 + 空 Handle 仅置灰结账；`/en-ca/` 仅输出 `pool_4/pool_5`；高温季 `P3-03 -> P3-06`） | `verify/ag/bundle_B_L5v02/dynamic_sku_blind_plug_and_gates.json`<br>`web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js`<br>`deferred/catalog-feed/PROPOSAL.md` |
| **模块 2 · `/pages/bundles` Spatial Atelier Desk** | 废除 50/50 网格；`Child_Tray_B.glb`（`LOD0`）居中悬浮暖纸台面 + 4000K 柔光 + `80×86mm` 档案刻度；半透明暖纸标本抽屉轨 + 4 枚忌口胶囊（含 `100% Plant-Based`）即时高亮 3D 冲突槽并 1 键同池平替；跨页 `sv_routine_draft_v1` `240ms` 开盒聚焦第 6 槽（`T3-A/T3-B`）；`CLS = 0` | **PASS**（Desktop `1280×800` `cls = 0.0001`（三位精度 `0.000`）；4 枚忌口胶囊命中 `caffeine-free` 冲突 `1 -> 0` 同池平替成功；跨页聚焦 `bayIndex = 5`、`T3-A -> T3-B` 联动生效；`4°` 微距推近；`0` 控制台/页面报错） | `verify/ag/bundle_B_L5v02/atelier_live_desktop_mobile.json`<br>`web/sections/sv-bundle-workspace/sv-bundle-workspace.html`<br>`web/public/sv-bundle-workspace/sv-bundle-workspace.css` |
| **模块 3 · 移动端 `<768px` 单拇指磁吸触感（`P1`）** | 上 `38vh` 粘性微俯 3D 托盘（`T2-B` `shadowMap=false`）+ 下 `62vh` 磁吸 Bottom Sheet；`375px` `scrollWidth === 375px`；Tap-to-Snap `280ms`（`1.4mm` 回弹，`y >= 0`）+ 盒内左右轻划快换 + `12px` 死区 + `>= 44×44px` 碰触区 + `180ms` 脉冲 + `vibrate(8)`（用户激活守卫）；`INP <= 200ms` | **PASS**（Mobile `375×812`：`scrollWidth = 375`、`stageVhPct = 38.0%`、`sheetVhPct = 62.0%`、`shadowProfile = T2-B`、`shadowMapEnabled = false`、`tapToSnapInpMs = 23.5 ms <= 200 ms`、`minInteractiveHeightPx = 44 px`、`cls = 0.000`、`waDensityMobile = T4-B`） | `verify/ag/bundle_B_L5v02/atelier_live_desktop_mobile.json`<br>`web/public/sv-driver/sv-glb-stage.js` |
| **模块 4 · 全局 `Add This Bundle` 480ms 封箱演礼 & `SFX-3`（`P2`）** | `0ms` 异步加购 + 3 连点幂等；`Z1` 按钮与折扣数字 `100%` 零动效；`0–120ms` 微沉 `1.0mm` → `120–340ms` $\zeta=1.0,\omega=8.5$ 闭合 `72°->0°`（`overshoot = 0.000°`）→ `340–480ms` `SVFX_seam_seal` 单次蓝缝扫光 + `HS_SV_CREST` 微闪；减动效 `0ms` 直切；配置外置 `bundle-tray-b.json` + `REGISTRY.json` + C2 六开关；5 类故障静默回退 `r1` | **PASS**（`cartDispatchLatencyMs = 1.0 ms`、`dispatched = 1 / blocked = 2`；`Z1` `transitionDuration = 0s / animationName = none`；`sealRes`: `mode = sfx3_480ms`, `maxOvershootDeg = 0`；`reducedSeal = 0 ms`；`SFX-3` 驱动 `3.07 KB gz + 1.41 KB gz = 4.48 KB gz <= 12 KB`；`5/5` 故障注入 100% 静默退 `r1`；C2 6 开关同步 `theme.schema/config` + `8/8` i18n） | `verify/ag/bundle_B_L5v02/sfx3_fault_and_switches.json`<br>`web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`<br>`web/public/sv-driver/fx/REGISTRY.json` |
| **模块 5 · 材质精雕、`SV Crest` 折纸与 `G-0` 只读联动（`V1`）** | 维持 12 槽共享 PBR；五阶拉丝枪灰粗糙度 `0.38 -> 0.24`；`HS_SV_CREST` S-V 窄缝内敛蓝光；内腔棉纸 `0.88` + `01–06` 浅压印编号；Pool 5 48h 激光角标 + `MixedMtoHintF2`（`Ship Together`）；`T4-A/B` 覆标抽屉 + `G-0` 只读质检条（`llmCallsCount === 0`） | **PASS**（`Child_Tray_B` LOD0/1/2 维持 `12` 共享 PBR、显式 `SVFX_seam_seal / HS_SV_CREST / HS_BAY_GRID` 三锚点、`0` 非流形半边；Pool 5 48h 激光角标与 `Ship Together` 提示联动；`llmCallsCount === 0`；S0 冷态首屏 `0 WebGL / 0 GLB`） | `assets/3d/ecosystem/ag/Child_Tray_B/asset.json`<br>`verify/ag/bundle_B_L5v02/atelier_live_desktop_mobile.json` |

---

## 二、39 个正式 `.glb` 全量登记与三层技术闸实测证据（`PATCH-v02.1 §3-1`）

### 2.1 母装配根 + `Child_Tray_B` 三档 LOD（`4` 个 `.glb`）

| 文件路径 | R2 权威键（`https://assets.spacevanta.com/`） | 大小（B） | 三角面 / 材质 | Khronos / 流形 / 双引擎 | SHA-256 |
| :--- | :--- | ---: | :--- | :--- | :--- |
| `assets/3d/ecosystem/ag/Bundle_MOTHER/Bundle_MOTHER.glb` | `sv-model/assets/bundle/Bundle_MOTHER.glb` | `732` | `0 tris / 0 mats`（显式 4 节点） | `0 Err / 0 Warn / 水密 / 2/2 引擎` | `d891b578c0bb4dabc382aab979114416700fb8646ee41f245709e7cd7caf24c9` |
| `assets/3d/ecosystem/ag/Child_Tray_B/lod0/Child_Tray_B.glb` | `sv-model/assets/bundle/B/lod0/Child_Tray_B.glb` | `146,936` | `1,856 tris / 12 PBR`（含 `01–06` 浅压印 + 折纸 `SV Crest`） | `0 Err / 0 Warn / 水密 / 2/2 引擎` | `502be34c54f68e50587c750d1edacc59a6d98d2f3ee36aa3b41fab07d7770aec` |
| `assets/3d/ecosystem/ag/Child_Tray_B/lod1/Child_Tray_B_lod1.glb` | `sv-model/assets/bundle/B/lod1/Child_Tray_B_lod1.glb` | `98,216` | `1,036 tris / 12 PBR` | `0 Err / 0 Warn / 水密 / 2/2 引擎` | `926564da1be04c22f6749b03d7259e10d79265cb169a1ffd9fc534de9f1fe6dc` |
| `assets/3d/ecosystem/ag/Child_Tray_B/lod2/Child_Tray_B_lod2.glb` | `sv-model/assets/bundle/B/lod2/Child_Tray_B_lod2.glb` | `91,596` | `932 tris / 12 PBR` | `0 Err / 0 Warn / 水密 / 2/2 引擎` | `c56d456dd98ebe6ff3a8749a4eecd0363ee121f8b782c618eb6cd963360f0523` |

### 2.2 Tier-2 动态自动生成轨 · `5` 套标准参数化基底 `.glb`（`assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/`）

| 文件名 | `formFactor` | 大小（`<= 8 KB`） | 面数（`<= 120 tris`） | 外包络（mm，`<= 76×82×26.5`） | `minY` | 独立牌面槽 | SHA-256 |
| :--- | :--- | ---: | ---: | :--- | ---: | :--- | :--- |
| `SV_MPROTO_BASE_pouch.glb` | `pouch` | `4,704 B` | `44` | `65.0 × 16.6 × 72.0` | `0.0000` | `MAT_AUTO_LABEL` | `1c861cb6600f2f80060e27be16900cfae6632877a1e56a1a55b101022fa3fdf4` |
| `SV_MPROTO_BASE_stick_box.glb` | `stick_box` | `4,064 B` | `32` | `56.0 × 20.6 × 74.0` | `0.0000` | `MAT_AUTO_LABEL` | `707753d0dbd07164aaa27163b8058bf1ffb9402366964849a076882ed2aacb02` |
| `SV_MPROTO_BASE_tin_jar.glb` | `tin_jar` | `6,156 B` | `60` | `54.0 × 20.8 × 54.0` | `0.0000` | `MAT_AUTO_LABEL` | `0d14eb58ea95c753d7eb2fc0bf88381b70f94f4cfbfb58aa0dcb10ce429fa663` |
| `SV_MPROTO_BASE_craft_box.glb` | `craft_box` | `4,064 B` | `32` | `66.0 × 19.6 × 74.0` | `0.0000` | `MAT_AUTO_LABEL` | `3c30c3c2641c5cb3ac0bba327d77be445603e5d6a55fbe20698a39c9cae9d2cc` |
| `SV_MPROTO_BASE_flat_case.glb` | `flat_case` | `4,064 B` | `32` | `70.0 × 14.6 × 76.0` | `0.0000` | `MAT_AUTO_LABEL` | `f5ca5254426f81ff036e475adbeb2a9d1e41ecfb677cb842dd2ac4b72b0dcbd4` |

### 2.3 Tier-1 主推精雕轨 · `30` 款 Hero 3D `M-Proto`（`assets/3d/products/bundle_B_mproto/`）
- 在 `L5@v01` 既有 24 款基础上精修 `P2-04R` 并新增 **6 款合规汰换/引流主推款**：`SV_MPROTO_P1_05R_lod2.glb`、`SV_MPROTO_P2_08R_lod2.glb`、`SV_MPROTO_P3_09R_lod2.glb`、`SV_MPROTO_P4_01_lod2.glb`、`SV_MPROTO_P5_02R_lod2.glb`、`SV_MPROTO_P5_03R_lod2.glb`，配套 7 张同源 `320×320` 无白边 RGBA WebP `Cold P2` 俯视卡（`borderAlphaMax = 0`，同步落 `assets/3d/products/bundle_B_mproto/cold/` 与 `web/public/bundle-mproto-cold/`）。
- 全量 30 款均在 `MODEL_MANIFEST.json` 登记 `models_base: "https://assets.spacevanta.com/"`、`in_repo: true`、`r_tier: "r1"`、`store: "R2"` 与正式键 `sv-model/product/<sku>/SV_MPROTO_<SKU>_lod2.glb`，全部 `bbox.min.y === 0.0000m`、水密二流形、`0 Errors / 0 Warnings / 0 Hints`。

### 2.4 官方三层技术闸结果
- **Gate A (`scripts/model_gate.py check main HEAD`)**：**`OK: model-gate passed`（`EXIT=0`）**，39/39 `.glb` 字节数、SHA-256、自包含性与 `MODEL_MANIFEST.json` 100% 核对一致。
- **Gate B (Khronos `glTF-Validator 2.0.0-dev.3.10` + 水密二流形)**：**`39 / 39 PASS`**，`totalErrors = 0`，`totalWarnings = 0`，`totalHints = 0`，`totalNonManifoldHalfEdges = 0`，`totalBoundaryHalfEdges = 0`。
- **Gate C (Real Headless Chromium 双引擎)**：
  - Engine 1 (`three.js` r170 `GLTFLoader`)：**`39 / 39 PASS`**；
  - Engine 2 (React 18 + `@react-three/fiber` `<Canvas>` + `@react-three/drei` `useGLTF`)：**`39 / 39 PASS`**；`0` 页面异常、`0` 意外控制台报错。

---

## 三、动态新 SKU 盲插实测与市场/季节/空 Handle 门控（`PATCH-v02.1 §3-2`）

向运行中的 `/en-us/pages/bundles` 页面调用 `window.SpaceVanta.catalog.registerDynamicItems([...])` 动态注入 **2 款无任何专属 `.glb` 的全新模拟商品**（仅提供 `formFactor` + 商品贴图），实测记录（`verify/ag/bundle_B_L5v02/dynamic_sku_blind_plug_and_gates.json`）：

| 实测项 | 注入参数 | 实测结果 | 判定 |
| :--- | :--- | :--- | :--- |
| **盲插 #1 (`DYN-01`)** | `formFactor: "pouch"`, 无 `.glb`, 暖棚数据贴图 | 自动克隆 `SV_MPROTO_BASE_pouch.glb`，绑定 `MAT_AUTO_LABEL` sRGB 贴图（`hasAutoLabelMat: true`, `hasTexture: true`, `isFallbackNameplate: false`, `minY: 0`） | **PASS** |
| **盲插 #2 (`DYN-02`)** | `formFactor: "tin_jar"`, 无 `.glb`, 暖棚数据贴图 | 自动克隆 `SV_MPROTO_BASE_tin_jar.glb`，绑定 `MAT_AUTO_LABEL` sRGB 贴图（`hasAutoLabelMat: true`, `hasTexture: true`, `isFallbackNameplate: false`, `minY: 0`） | **PASS** |
| **槽位替换 + 封箱 + 抽屉联动** | 写入 Bay 1 & Bay 6 → `Add This Bundle` → 打开 `What Arrives` | 同步替换 `22.7 ms`；`Add This Bundle` `1.0 ms` 异步入队 + `sfx3_480ms` 封箱（`maxOvershootDeg = 0`）；`What Arrives` 抽屉精准显示 `DYN-01` 标题与 `CNAS-2026-DYN01`（`T4-A`）；`0` 报错 | **PASS** |
| **贴图失败暖纸铭牌回退 + 空 Handle 安全预览 (`DYN-03`)** | `textureThumbUrl: /fault/404.glb`, `shoplineHandle: null`, `checkoutReady: false` | 自动回退暖纸浅压印品名铭牌（`isFallbackNameplate: true`，零黑块/白屏）；3D 槽位与 `What Arrives` 抽屉正常可用；仅结账 CTA 置灰（`disabled: true, data-sv-checkout-mapped: "false"`），`0` 报错 | **PASS** |
| **加拿大 `/en-ca/` 食饮隔离** | 访问 `/en-ca/pages/bundles` | `visiblePools = ["pool_4", "pool_5"]`，`dietaryRailHidden = true`，`visibleScenes = ["coffee-corner-30cm", "iced-matcha-ritual"]`，零食饮漏出 | **PASS** |
| **5–9 月高温季热敏门控** | 访问 `?sv_test_season=warm` | `getItem('p3-03')` 自动映射 `P3-06`（`swappedFromSku: "P3-03"`），暖季提示标显示，冷态海报切换 `SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp` | **PASS** |

---

## 四、`4` 类 V-P5 网络异常 + `5` 类 `SFX-3` 故障注入 + C2 六开关实测（`PATCH-v02.1 §3-3`）

### 4.1 `4` 类 V-P5 加载故障（实测 `BundleDriver.mountStage` & `SpaceVanta.models.bundle.mountHot` 双入口）

| 故障类型 | `BundleDriver` 耗时 / 状态 | `sv-driver-hub` 耗时 / 状态 | 回退结果 | 异常数 |
| :--- | :--- | :--- | :--- | :--- |
| `404`（`/fault/404.glb`） | `15 ms` · `L1_VP5 / http_404` | `7 ms` · `mode: cold` | `T1-A` 海报（`1200px` 加载完成） | `0` |
| `corrupt`（损坏二进制流） | `33 ms` · `L1_VP5 / corrupt_glb` | `8 ms` · `mode: cold` | `T1-A` 海报（`1200px` 加载完成） | `0` |
| `503`（`/fault/503.glb`） | `20 ms` · `L1_VP5 / http_503` | `4 ms` · `mode: cold` | `T1-A` 海报（`1200px` 加载完成） | `0` |
| `>3000ms` 超时（服务端挂起 `3800ms`） | `3011 ms` · `L1_VP5 / timeout_3000ms` | `3001 ms` · `mode: cold` | `T1-A` 海报（`1200px` 加载完成） | `0` |

### 4.2 `5` 类 `SFX-3` 故障注入（实测 `web/public/sv-driver/fx/model/sv-fx-model.js`）

| 故障类型 | 注入条件 | 实测返回档位 | 实测降级原因 | 模型与成交区状态 |
| :--- | :--- | :--- | :--- | :--- |
| **#1 缺挂点** | 场景移除 `SVFX_seam_seal` 节点 | `tier: "r1"` | `missing_anchor:SVFX_seam_seal` | 模型正常显示，0 报错 |
| **#2 SHA256 不匹配** | 传入全零错配 `expectedSha256` | `tier: "r1"` | `sha256_mismatch` | 模型正常显示，0 报错 |
| **#3 配置损坏** | 请求 `/fault/corrupt_profile.json` | `tier: "r1"` | `corrupt_profile` | 模型正常显示，0 报错 |
| **#4 3s 超时** | 请求 `/fault/slow_profile.json`（挂起 `3800ms`） | `tier: "r1"` | `resource_timeout`（`3004 ms` 硬中止） | 模型正常显示，0 报错 |
| **#5 WebGL 上下文丢失** | 活跃 `<canvas>` 派发 `webglcontextlost` | `tier: "r1"` | `webgl_context_lost`（`degraded: true`） | 静默退 `r1`，0 报错 |
| **C2 开关关闭验真** | `data-fx-enabled="false"` | `tier: "r1"` | `c2_switch_disabled` | 六项开关全量同步 `theme.schema/config` + `8/8` i18n |

---

## 五、全量生产纯净度、受保护边界与仓内闸门

- **代码纯净度（`verify/ag/bundle_B_L5v02/gate_4_purity_audit.json`）**：13 个生产 JS 与 9 个 CSS/HTML/FX JSON 审计：`innerHTML = 0`、`bareHex = 0`、`hardcodedPrices = 0`、`r2Dev = 0`；Shopline OS 3.0 Sline 语法审计 `0` 报错；14 个 JSON 配置文件 `14/14` 合法。
- **体积与首屏红线**：`sv-fx-model.js` `3.07 KB gz` + `bundle-tray-b.json` `1.41 KB gz` = `4.48 KB gz`（远低于 `<= 12 KB gz` 上限）；`/pages/routines/*` 首屏 `S0` 实测 `heroWebglAttr = "0"`、`visibleCanvases = 0`、`glbStageLoaded = false`、`glbNetworkRequestsAtS0 = 0`。
- **绝对禁区零触碰**：序列 A `L5@v01..v03`、序列 B `L5@v01`、本轮 `L5@v02` 设计手册、`checkout*`、`protected-data.json`、`workers/`、`contracts/`、`requests/POSS/` 绝对零改动。
- **工具登记与全局扫描**：已签发 `delivery/ag-bundle-B-L5v02/TOOLS.md`（`TOOLS_USED: T01, T02, T03, T04, T05, T06, T09, T10, T12`）与 `delivery/ag-bundle-B-L5v02/GLOBAL_SCAN.md`（逐项登记 6 个全局驱动层新增文件）。
- **全量仓内闸门命令**：`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/bundle-B-L5v02` → **`OK: gates passed (ag)`**（当前不含 `FINAL.md`，待 Gemini 签发 `L4_RESULT: PASS` 后再执行清场与三端终态交付）。
