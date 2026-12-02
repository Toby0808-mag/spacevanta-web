# VERIFY · MTO Series A (`L5@v02.1`) 全量验收与九维门禁实测报告

- **BRANCH**: `ag/mto-A-L5v02`
- **ITEM**: `model-ecosystem/mto/A`
- **L5_REF**:
  - `design/model-ecosystem/mto/A/L5/v02/L5_mto_A_v02_手册.md`（SHA-256 `f02ef1874a03...`）
  - `design/model-ecosystem/mto/A/L5/v02/PATCH_DISPATCH_mto_A_v02_1.md`（SHA-256 `8d0c8ba8d74c...`）
- **APPROVALS_ON_MAIN**: `mto-A-L5v02-v01`（PROJECT）、`mto-A-L5v02-v1`（V1）、`mto-A-L5v02-p1`（P1）、`mto-A-L5v02-p2`（P2 M-E）、`mto-A-L5v02-sfx3-p2`（P2 F / SFX-3）、`mto-r2-prefix-cache-v02`（CFOPS）全部已合入 `main@4e12481`（`APPROVED_BY: user`）。
- **BUILDER**: Antigravity（唯一工程施工总方）
- **VERIFIED_AT**: 2026-12-02
- **QUOTA_DISCIPLINE**: `PROJECT` 总包干上限 `2.40%` / `10,080,000` tokens / `<= 18` 步（不叠加 V1/P1/P2；SFX-3 独立入 F 池 `12%`；未启 U 系，`mto-cold-child-u1-rerun-v01` 保持搁置；严守 5h 15% 闸门）。
- **PROMOTION_STAGE**: `PRE_FINAL_L4_REVIEW`（提请 Gemini 复核并签发 `design/model-ecosystem/mto/A/L4/*.md` 的 `L4_RESULT: PASS`；获批后再执行最终清理并签发含 `TREE_PATH: sv-models/生态业务模型/mto/A/V1/L5@v02/正式交付/` 的 `FINAL.md` 与三端最终交付）。

---

## 一、九维门禁（D-01 ~ D-09）与核心交付总表

| 门禁维度 | 验收标准（对齐 `L5@v02` + `PATCH-v02.1`） | 实测结果 | 证据文件 |
| :--- | :--- | :--- | :--- |
| **D-01 信任与主体（一票否决）** | 首屏 3s 可见 `$0 Charged on Submission`、`72h Feasibility Review & DDP Quote`、DDP 口径与真人支持；页脚唯一运营方为 `广东空间跨境电商物流有限公司`，香港实体仅限 `solely for Stripe payment processing`；全局 `Sold by = 0`、MTO/Footer `HK$ = 0`、裸 `{{ = 0`；空字段 `hidden` | **PASS**（桌面/移动首屏全显；页脚 `Operated by 广东空间跨境电商物流有限公司` + `CHINA SHIPPING GROUPS LIMITED (Hong Kong SAR) acts solely for Stripe payment processing.`；全仓 `web/` `Sold by = 0`、MTO/Footer `HK$ = 0`、裸 `{{ = 0`） | `verify/ag/mto_A_L5v02/gate_e2e_spine_and_dynamic_slots.json`<br>`verify/ag/mto_A_L5v02/gate_purity_audit.json` |
| **D-02 货盘与动态槽位（3 级解析器）** | `SpaceVanta.models.mto.resolveStageSlots(market)` 支持 Level 1 后台 `mto_slot_1..4_sku` -> Level 2 `CatalogFeedAdapter` 权重与市场合规 -> Level 3 空 Handle 演示态 + `SV_MTO_PROXY_PEDESTAL.glb`；100% 清退带电小家电；美区自动拦截反倾销木柜 | **PASS**（5/5 动态换槽全部通过，`0.9–1.6ms` 同步；`MTO-NEW-TEST-99` 自动挂 `SV_MTO_PROXY_PEDESTAL.glb`；`/en-us/` 下 `MTO-CAB-01` 自动路由 `MTO-PANT-01`；`dishwasher` 前置拦截 `0 POST`） | `verify/ag/mto_A_L5v02/gate_e2e_spine_and_dynamic_slots.json` |
| **D-03 三板块同源强关联（`1 -> 2 -> 3`）** | 连续切换 4 枚卫星方块，板块 1 -> 2 -> 3 同步 `<= 120ms`、`CLS = 0.000`、`INP <= 200ms`；双向锚点联动（3D 热点 <-> 板块 2 卡片 + `cm/inch` 切换）；板块 3 Track A 写 `sv_routine_draft_v1` / Track B `$0` 提单 + 3 向状态轨 | **PASS**（4 次卫星切换实测 **`0.5–0.9 ms`**；`Desktop CLS = 0.000`、`Mobile CLS = 0.000`；3D 热点点击反向点亮板块 2 卡片；`cm/inch` 实时刷新板块 3；`sv_routine_draft_v1` 无损落盘） | `verify/ag/mto_A_L5v02/gate_e2e_spine_and_dynamic_slots.json` |
| **D-04 模型技术三闸 A/B/C** | Gate A `model_gate.py` `EXIT=0`；Gate B 官方 Khronos `glTF-Validator` `20/20` `0 Errors / 0 Warnings` + 水密闭合 `bbox.min.y === 0.0000m`；Gate C 真实 `GLTFLoader` + 真实 R3F `useGLTF` `20/20` + 4 类网络/损坏/3000ms 超时静默回退 | **PASS**（Gate A `EXIT=0`；Gate B `20/20` `0 Errors / 0 Warnings / 0 Hints`，`0` 非流形半边，`0` 边界半边，`maxAbsBboxMinY = 0.0000m`；Gate C 双引擎 `20/20` + 故障回退 `4/4`、`0` 异常） | `verify/ag/mto_A_L5v02/gate_b_khronos_gltf_validator.json`<br>`verify/ag/mto_A_L5v02/gate_b_manifold_audit.json`<br>`verify/ag/mto_A_L5v02/gate_c_dual_engine.json` |
| **D-05 360° 零穿模与热点无障碍（P1）** | 144 帧 360° 环绕采样 `0` 穿底、`0` 悬浮；全量商品 `.glb` 含 3 组空节点锚点；屏幕投影热区 `>= 44×44px`；支持 `Tab / Enter / Esc` 与 `12px` 拖拽死区 | **PASS**（`7 × 144 = 1,008` 帧 `0 clipFrames / 0 floatFrames`；全量 16 个商品/代理 GLB 均内置 3 锚点；实机 3 枚热点实测均为 `44 × 44 px`） | `verify/ag/mto_A_L5v02/gate_cold_and_orbit_audit.json`<br>`verify/ag/mto_A_L5v02/gate_e2e_spine_and_dynamic_slots.json` |
| **D-06 冷态同源 4000–4200K 配色与 DNA（`RES-01`）** | 7 张 RGBA WebP `borderAlphaMax = 0`、纯黑 `0.00%`、$W/C \ge 2.51$、$\alpha \le 15\%$、光晕 $\le 2.0\%$、$\Delta E_{2000} \le 2.0$；`STRICT_HEX=1` 零裸 Hex | **PASS**（`7/7` `borderAlphaMax = 0`、`pureBlack = 0.0%`、$W/C = 21.65\text{–}37.95$、$\alpha = 2.03\%\text{–}4.54\%$、光晕 `0.21%–0.34%`、$\Delta E_{2000} = 0.0713\text{–}0.1299$；`bareHex = 0`） | `verify/ag/mto_A_L5v02/gate_cold_and_orbit_audit.json`<br>`verify/ag/mto_A_L5v02/gate_purity_audit.json` |
| **D-07 P2 曲线与 `SFX-3` 物理分离（`RES-08`）** | Z1 提单区 `0ms` 零阻断 + 3 次连点幂等；C2 `140ms/220ms`（$\zeta=1.0$）；落印微光 `<= 420ms`（减动效 `0ms`）；配置外置 `fx/model/profiles/mto-stage-v1c.json` 绑定 `model_sha256`；5 类故障静默回退 | **PASS**（Z1 响应 `2.0ms`，3 连点仅发 `1 POST`；减动效实测 `durationMs = 0`；5 类故障注入 `5/5` 静默回退 `r1 / cold_2d`，`0` 未捕获异常） | `verify/ag/mto_A_L5v02/gate_sfx3_5faults.json`<br>`verify/ag/mto_A_L5v02/gate_e2e_spine_and_dynamic_slots.json` |
| **D-08 响应、场景联动与后端零改动** | 首屏 `S0` `0 WebGL · 0 GLB`；移动 `375×812` `scrollWidth === 375px`；`Scene 01` 页底 `mountCornerCard` 冷态嵌入并带参跳转；`workers/mto-status` 零源码改动；`hold_hours` 100% 动态渲染（缺值 `hidden`） | **PASS**（`S0 active3DCanvases = 0`；移动 `scrollWidth = 375`；`Scene 01` 冷态卡片 `active3DCanvases = 0` 跳转 `/pages/mto?slot=MTO-CON-01&scene=coffee-corner-30cm&dim_d=30` 自动锁 `MTO-CON-01` + `dCm=30`；`hold_hours = 32` 显式渲染、无 `hold_hours` 时 `hidden = true`；`workers/` diff = 0） | `verify/ag/mto_A_L5v02/gate_e2e_spine_and_dynamic_slots.json` |
| **D-09 纯净度、品牌词与红线护栏** | 零 `innerHTML`、零硬编码价格、零 `r2.dev`、零 Sline 语法违例；品牌词 100% 包裹 `translate="no" class="notranslate"`；`checkout*`、`protected-data.json`、`design/*/L5/*`、封存 `v01` 资产零触碰；`STRICT_HEX=1 check_gates.sh` 全绿 | **PASS**（`innerHTML = 0`、`bareHex = 0`、`r2.dev = 0`、`hardcodedPrice = 0`、`slineErrors = 0`；全闸门 `OK: gates passed (ag)`） | `verify/ag/mto_A_L5v02/gate_purity_audit.json` |

---

## 二、20 个 `.glb` 资产与 7 张同源 Cold 2D 海报清单

### 2.1 核心母根、主舞台与子模型池（`20 / 20` Khronos `0 Errors / 0 Warnings / 0 Hints`）

全部新增 19 个 `.glb`（`v02` 与通用代理基底）连同冻结装配母根 `SV_MOTHER_MTO_v01.glb` 均已登记入 `assets/3d/ecosystem/mto/MODEL_MANIFEST.json` 与 `assets/3d/products/mto/MODEL_MANIFEST.json`（主规范键 `sv-model/{assets,product}/mto/*` + 兼容根键 `{assets,product}/mto/*`），既有封存 `v01` `.glb` 字节级零改动：

| 资产文件 | 精度档 (`r_tier`) | 体积 (Bytes) | 三角面 / 材质 | `bbox.min.y` | 非流形 / 边界半边 | SHA-256 (前 16 位) |
| :--- | :--- | ---: | :--- | ---: | :--- | :--- |
| `SV_MOTHER_MTO_v01.glb` *(冻结母根)* | `r2` | `648` | `0 / 0` | `n/a` | `0 / 0` | `fe38fb07809ce6fd` |
| `SV_MP_MTO_STAGE_V1C_v02.glb` | `r3` | `17,704` | `460 / 5` | `0.0000m` | `0 / 0` | `f05f554b7c61c211` |
| `SV_MP_MTO_STAGE_V1C_v02_lod1.glb` | `r2` | `14,748` | `284 / 5` | `0.0000m` | `0 / 0` | `ef543b3aa52d260a` |
| `SV_MP_MTO_STAGE_V1C_v02_lod2.glb` | `r1` | `11,624` | `240 / 4` | `0.0000m` | `0 / 0` | `d9af386fbc50a233` |
| `SV_MTO_PROD_P505_v02.glb` (`_lod1/_lod2`) | `r3 / r2 / r1` | `64,968 / 41,948 / 30,428` | `1024 / 640 / 448` (`4` mats) | `0.0000m` | `0 / 0` | `485add8e173c41e1` |
| `SV_MTO_PROD_P508_v02.glb` (`_lod1/_lod2`) | `r3 / r2 / r1` | `46,752 / 31,360 / 22,788` | `744 / 480 / 332` (`4` mats) | `0.0000m` | `0 / 0` | `2930fad0258eab73` |
| `SV_MTO_PROD_P504_v02.glb` (`_lod1/_lod2`) | `r3 / r2 / r1` | `10,420 / 8,276 / 6,112` | `128 / 88 / 48` (`4` mats) | `0.0000m` | `0 / 0` | `1d42c49cb2bce02f` |
| `SV_MTO_PROD_CABINET_v02.glb` (`_lod1/_lod2`) | `r3 / r2 / r1` | `16,648 / 15,800 / 14,068` | `216 / 200 / 168` (`6` mats) | `0.0000m` | `0 / 0` | `849a0fab8a4de143` |
| `SV_MTO_PROD_CONSOLE_v02.glb` (`_lod1/_lod2`) | `r3 / r2 / r1` | `13,204 / 12,360 / 11,492` | `152 / 136 / 120` (`6` mats) | `0.0000m` | `0 / 0` | `7e06c695e81191a8` |
| `SV_MTO_PROXY_PEDESTAL.glb` *(通用兜底 <=10KB)* | `r1` | `7,456` | `48 / 4` (`MAT_MTO_SPECIMEN`) | `0.0000m` | `0 / 0` | `4e351cb0a38715f3` |

### 2.2 7 张 4000–4200K 同源冷态 RGBA WebP 与 144 帧环绕实测（`web/public/sv-model/mto/cold/`）

| 文件名 | 大小 (Bytes) | `borderAlphaMax` | 纯黑占比 | 暖冷比 ($W/C$) | 金属面积 ($\alpha$) | 光晕面积 | $\Delta E_{2000}$ | 144 帧穿底/悬浮 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `SV_MTO_COLD_STAGE_v02.webp` | `18,822` | `0` | `0.00%` | `21.65` | `3.62%` | `0.34%` | `0.1299` | `0 / 0` |
| `SV_MTO_COLD_P505_v02.webp` | `10,376` | `0` | `0.00%` | `31.26` | `2.31%` | `0.24%` | `0.0713` | `0 / 0` |
| `SV_MTO_COLD_P508_v02.webp` | `9,586` | `0` | `0.00%` | `37.28` | `2.07%` | `0.24%` | `0.0806` | `0 / 0` |
| `SV_MTO_COLD_P504_v02.webp` | `10,342` | `0` | `0.00%` | `37.95` | `2.03%` | `0.21%` | `0.0820` | `0 / 0` |
| `SV_MTO_COLD_CABINET_v02.webp` | `13,888` | `0` | `0.00%` | `24.69` | `4.54%` | `0.26%` | `0.1129` | `0 / 0` |
| `SV_MTO_COLD_CONSOLE_v02.webp` | `13,650` | `0` | `0.00%` | `24.35` | `3.21%` | `0.26%` | `0.0955` | `0 / 0` |
| `SV_MTO_COLD_PROXY_v02.webp` | `11,098` | `0` | `0.00%` | `27.72` | `2.49%` | `0.23%` | `0.0751` | `0 / 0` |

---

## 三、后台动态换槽与跨板块强关联实测（`PATCH-v02.1 §3` 必交项）

在 Playwright Chromium 真实渲染环境中对槽位 2 依次注入后台 `T10` 覆盖值及美区市场切换，实测全部 `1 -> 2 -> 3` 三板块同步耗时、解析层级与 `CLS`：

| 用例编号 | 后台覆盖输入 / 市场 | 最终解析 SKU | 解析来源层级 | 通用代理基底 | 跨板块同步耗时 | 板块 1=2=3 一致 |
| :--- | :--- | :--- | :--- | :--- | ---: | :--- |
| `slot2_P508` | `mto_slot_2_sku="P5-08"` (`hk`) | `P5-08` | `level1_admin_override` | `false` | `1.3 ms` | **PASS** |
| `slot2_P504` | `mto_slot_2_sku="P5-04"` (`hk`) | `P5-04` | `level1_admin_override` | `false` | `1.6 ms` | **PASS** |
| `slot2_empty_default` | `mto_slot_2_sku=""` (`hk`) | `P5-08` | `level2_catalog_default` | `false` | `1.2 ms` | **PASS** |
| `slot2_custom_proxy` | `mto_slot_2_sku="MTO-NEW-TEST-99"` (`hk`) | `MTO-NEW-TEST-99` | `level3_proxy_pedestal` | `true` (`SV_MTO_PROXY_PEDESTAL.glb`) | `1.2 ms` | **PASS** |
| `market_us_anti_dumping_reroute` | `mto_slot_3_sku="MTO-CAB-01"` (`/en-us/`) | `MTO-PANT-01` | `level1_admin_market_reroute` (`from MTO-CAB-01`) | `false` | `0.9 ms` | **PASS** |

- **4 枚卫星连续切换实测**：`slot 1 (P5-08): 0.9ms`、`slot 2 (MTO-CAB-01): 0.6ms`、`slot 3 (MTO-CON-01): 0.6ms`、`slot 0 (P5-05): 0.5ms`，全程 `CLS = 0.000`。
- **3D 热点与 `sv-glb-stage.js` 实测修复记录**：首轮实机浏览器测试捕获 `loadMtoProductGlb` 在初始 3D 挂载时的并发 `GLTFLoader.parse` 竞态（导致首槽位 0 锚点丢失）；修复为 in-flight Promise 去重 + 独立 `GLTFLoader` 解析器并重编 `sv-glb-stage.bundle.js` 后，首槽位 0 即刻投射全部 3 枚 `44 × 44 px` 热区（`HS_ENGRAVE_ZONE` / `HS_FOOTPRINT_DIM` / `HS_MATERIAL_PROOF`），点击 3D 热区 02 反向高亮板块 2 尺寸卡片 `100%` 通过。

---

## 四、Gate C 双引擎与 `SFX-3` 五类故障注入实测

### 4.1 Gate C 双引擎（`THREE.GLTFLoader` + React 18 `@react-three/fiber@8.17.10` / `@react-three/drei@9.117.3` `useGLTF`）
- **实机加载**：`20 / 20` `.glb` 在双引擎均 `PASS`，`0` 未捕获页面异常、`0` ErrorBoundary 触发。
- **4 类网络/损坏/超时静默回退**：
  - `http_404`：`3.6 ms` -> 静默回退 `cold_2d`
  - `http_503`：`2.6 ms` -> 静默回退 `cold_2d`
  - `corrupt_glb`：`4.5 ms` -> 静默回退 `cold_2d`
  - `timeout_3000ms`（服务端挂起 `3600 ms`）：`3000.8 ms` 精准中止 -> 静默回退 `cold_2d`

### 4.2 `SFX-3` 五类故障注入（`web/public/sv-driver/fx/model/sv-sfx3-runtime.js` + `profiles/mto-stage-v1c.json`）

| 故障注入类型 | 实测耗时 / 行为 | 回退目标 | 未捕获异常 | 结果 |
| :--- | :--- | :--- | ---: | :--- |
| `missing_mount`（缺 `SVFX_pedestal_ack`） | 立即检出缺挂点 | `r1`（静态回执） | `0` | **PASS** |
| `sha256_mismatch`（`model_sha256` 校验不匹配） | 立即拒绝并熔断 | `r1`（静态回执） | `0` | **PASS** |
| `corrupt_profile`（注入非法 JSON） | 静默吞并解析异常 | `r1`（静态回执） | `0` | **PASS** |
| `timeout_3000ms`（配置请求挂起 `3500ms`） | `3001.0 ms` AbortController 精准中止 | `r1`（静态回执） | `0` | **PASS** |
| `webgl_context_lost`（WebGL 上下文丢失） | 立即卸载特效层并通知宿主恢复静态海报 | `cold_2d` | `0` | **PASS** |

- **减动效门禁（`?sv_motion=off` + `prefers-reduced-motion: reduce`）**：实测 `triggerBlueprintAck()` 返回 `durationMs: 0, mode: "static_receipt_badge"`，零动效阻塞。

---

## 五、L4 终审后归正与 `L3r2-B` / `L3r2-A` 共享层并流复验（`FINAL_DELIVERY_CLEARANCE` Step 2–3）

1. **Step 2 · `L3r2-A` 清单与特效档位归正（零改 `.glb` 二进制）**：
   - `assets/3d/ecosystem/mto/MODEL_MANIFEST.json`、`assets/3d/products/mto/MODEL_MANIFEST.json` 全部 `v02` 主模型及 `_lod1` 标定 `r_tier: "r2"`，`_lod2`、`SV_MOTHER_MTO_v01.glb` 与 `SV_MTO_PROXY_PEDESTAL.glb` 标定 `"r1"`，写入 `baselineDesignation: "L3r2-A"`；20 个 `.glb` 字节与 `SHA-256` 零变动，`python3 scripts/model_gate.py` 返回 `EXIT=0`。
   - `web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json` 归正为 `tier: "r2"`、`baseline_designation: "L3r2-A"`、`compat_lod_sha256`（`lod0/lod1/lod2`）；`web/public/sv-driver/fx/REGISTRY.json` 同时托管 `svfx-bundle-tray-b` 与 `svfx-mto-stage-v1c`（均 `r2`）。
2. **Step 3 · 与 `ag/bundle-B-L5v02`（PR #61）共享全局层四项无损并流（实测证据见 `verify/ag/mto_A_L5v02/gate_fusion_bundle_mto_coexistence.json`）**：
   - **单一 `CatalogFeedAdapter` (`v1.1.0`)**：同时通过 Bundle 45-SKU 池（`/en-ca/` 仅非食、高温季 `P3-03 -> P3-06`、动态盲插 `auto_mproto` `tin_jar`）与 MTO 三级换槽 / 美区反倾销改路由。
   - **单一 `SFX-3` 主驱动 (`sv-fx-model.js` `v1.1.0`)**：`sv-sfx3-runtime.js` 收缩为零重复逻辑导出转发壳；`SV.fx.model.attach` (`Bundle r2 P-A`) 与 `SV.sfx3.bindStage` (`MTO r2`) 同页双活、`0` 异常。
   - **合一版 `sv-glb-stage.bundle.js` (`esbuild` 重编)**：同页同时挂载 Bundle 6 格托盘动态贴图入槽（`getBayCount === 1`）与 MTO 主舞台 3 枚 `44×44px` 热点投射，全量回归 `20/20` 双引擎、`5/5` SFX-3 故障、`5/5` 动态换槽、`CLS=0`、`Purity allClean=True` 100% 通过。
   - **并集 `links/LINKS.md` 与 `8` 份 `web/i18n/*.schema.json`**：同时保留 PR #63 C2 软特效开关、PR #61 `L3r2-B` 与 `L3r2-A` 全部键位。

---

## 六、上线后用户侧衔接项
1. **R2 双前缀上传与缓存规则（`CFOPS` 已批准）**：配套包 `r2_upload_mto_A_L5v02_sv-model.zip`（已按归正后 `r2/r1` 清单重打，同时含 `sv-model/{assets,product}/mto/*` 与兼容根键 `{assets,product}/mto/*`）已上传 Drive 正式交付目录，请解压直传 `sv-models` 桶并确认 `"SV Models R2 Immutable Cache"` 双前缀命中 `CF-Cache-Status: HIT`。
2. **手机真机复核（`T05` / `23 §3`）**：桌面 `1440×900` 与移动 `375×812` 已通过 Playwright Chromium 实测；iOS Safari 与 Android Chrome 真机触控与 3D 交互交由用户手机端抽检。

