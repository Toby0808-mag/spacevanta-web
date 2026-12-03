# L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md（MTO 序列 A · P1+P2 专项升级终态 L4 复核报告）

- **ITEM**: `model-ecosystem/mto-L3r2-A`（`L3r2-A · L5@v02.1 -> L5@v03`）
- **REQUEST_CHAIN**:
  - `requests/P1/mto-A-precision-anchors-detail-p1` (`APPROVED` · SHA-256 `27de0beff9fd567ab6014bc118ea1598bb10f7377fdce6cfd1ff7ca04a470bd9` · Cap `1,680,000` · 实耗 `1,468,000 CAP`)
  - `requests/P2/mto-A-spatial-float-multidim-p2` (`APPROVED` · SHA-256 `0d06abe99ae6bae189948d7e8f8fd394da52c181db1ba67fb85c19b01ca1377c` · Cap `2,800,000` · 实耗 `2,557,000 CAP` = 基线 `2,412,000` + L4 路径 A 补件 `145,000`)
  - `requests/V1/mto-A-spatial-float-selector-upgrade-v1` (`SUPERSEDED_BY_P2` · SHA-256 `fbf1d46b917065e7b238c24171b312bdb235a816127d6f35536d1d9f81273d20` · Cap `0` · 实耗 `0 CAP`，非叠加)
- **COMBINED_QUOTA**: 实耗 **`4,025,000 / 4,480,000 CAP`**（约 `0.96%` AB 共享周池 · 核准封顶利用率 `89.8%` · 节余 `+455,000 CAP`）
- **BRANCH_REVIEWED**: `ag-u/mto-A-p1-p2-trial` @ `82bf441`（PR #108，基于 `main@a81aa7e`；首轮提审 `23f9f22` + 路径 A 闭环 `82bf441`）
- **EVIDENCE_PACKS**:
  - 首轮全量提审包：`mto_A_p1_p2_l4_review_pack.zip`（`2,971,902 B` · SHA-256 `a0cb03c4746960cd3bb99d35a1b633e8db8cf6332b6a93dfe962a81fa84190ac` · 79 files）
  - 路径 A 增量闭环包：`mto_A_p1_p2_l4_remediation_increment.zip`（commit `82bf441` · 16 files + `SHA256SUMS_l4_remediation.txt`；29 份受保护资产 0 字节改动）
- **ARCHITECTURE_LOCK**:
  - 严守 **`L3r2-A`**（`r2 -> r1 -> Cold 2D`，**0 项 `r3` 越级**，不侵占全站 2 款商品 `r3` 配额）；
  - 装配母根 `SV_MOTHER_MTO_v01.glb` 逐字节冻结（`648 B` · `0 tris / 0 mats` · SHA-256 `fe38fb07809ce6fdcca297cbc92cc336312f164c61db472aa72d02eade3adf58`）；
  - 废除首页与 `/pages/mto` 四壳割裂，统一收口为 `SVRootPortal` `data-sv-overlay-kind="float-3d"` 空间升维悬浮态 + `authorityMode` 同形异权（`home_preview` vs `studio_full`）；
  - 冻结三锚点（`HS_ENGRAVE_ZONE` / `HS_FOOTPRINT_DIM` / `HS_MATERIAL_PROOF`）零新增热点体系；`SMART_MODEL_SLOT_MTO_G0` 严格确定性只读（`llmCallsCount === 0`）。
- **TARGET_TREE_PATH**: `sv-models/生态业务模型/mto/A/V1/L5@v03/正式交付/`（永久封存既有 `v01` 资产、`L5@v01` 与 `L5@v02` 不动）
- **USER_DECISION**: `APPROVED_BY: user`（2026-12-04 · 批准采用，放行主干晋升、沙箱清场与协议 11 v2.0 三端正式交付）
- **REVIEWER**: Gemini
- **REVIEWED_AT**: 2026-12-04
- **L4_RESULT**: PASS

L4_RESULT: PASS

---

## 一、终审总体裁定与核心资产核定快照（20/20 GLB + 7/7 Cold 2D 四向哈希零错配）

经独立脚本对 `mto_A_p1_p2_l4_review_pack.zip`（79 份文件）与路径 A 补件 `mto_A_p1_p2_l4_remediation_increment.zip`（16 份文件）执行全量源码与机读日志交叉核验，20 份 `.glb` 与 7 份 Cold 2D `.webp` 在 `SHA256SUMS`、双 `MODEL_MANIFEST.json`（40/40 双键）、`mto-stage-v1c.json`、`sv-driver-hub.js` 与 `sv-mto-studio.js` 中 **0 错配**，且全部通过原版三层技术闸 A/B/C：

| 资产文件 (`LOD0` 主档 / 关键档) | 档位 | 面数 (旧 → 新) / 体积 / 材质 | SHA-256 | R2 规范对象键 (`https://assets.spacevanta.com/`) | Gate A / B / C |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `SV_MOTHER_MTO_v01.glb` | `r1` | `0 → 0` / `648 B` / `0 mats`（冻结） | `fe38fb07809ce6fdcca297cbc92cc336312f164c61db472aa72d02eade3adf58` | `sv-model/assets/mto/SV_MOTHER_MTO_v01.glb` | `EXIT=0` / `0E·0W·0H` / `20/20` |
| `SV_MP_MTO_STAGE_V1C_v02.glb` | `r2` | `308 → 1,048` / `70,324 B` / `6 mats` | `f9bab4d773f64398ee2916be2c003989a4ce06e78128f42717146784e81958d6` | `sv-model/assets/mto/SV_MP_MTO_STAGE_V1C_v02.glb` | `EXIT=0` / `0E·0W·0H` / `20/20` |
| `SV_MTO_PROD_P505_v02.glb` (`P5-05`) | `r2` | `1,024 → 2,924` / `57,844 B` / `4 mats` | `8c785ec64c6d79e5c3f47c659e67d702c872af6bd9bf22cf817377d4291b13a7` | `sv-model/product/mto/SV_MTO_PROD_P505_v02.glb` | `EXIT=0` / `0E·0W·0H` / `20/20` |
| `SV_MTO_PROD_P508_v02.glb` (`P5-08`) | `r2` | `640 → 1,892` / `46,960 B` / `5 mats` | `9c154cc87acfcf688d35d3262c2a7389beee6397d084b29d014f2c88e13312b9` | `sv-model/product/mto/SV_MTO_PROD_P508_v02.glb` | `EXIT=0` / `0E·0W·0H` / `20/20` |
| `SV_MTO_PROD_P504_v02.glb` (`P5-04`) | `r2` | `128 → 1,304` / `60,228 B` / `5 mats` | `90883aa65bb79e15e94f538d5a54670ed6ec8ca42549158a04cac686288413c4` | `sv-model/product/mto/SV_MTO_PROD_P504_v02.glb` | `EXIT=0` / `0E·0W·0H` / `20/20` |
| `SV_MTO_PROD_CABINET_v02.glb` (`MTO-CAB/PANT-01`) | `r2` | `216 → 2,352` / `116,856 B` / `6 mats` | `a0cda86517822472c6e08405cd3824cd61445d6811449b23c0afcbfb73dfc3ad` | `sv-model/product/mto/SV_MTO_PROD_CABINET_v02.glb` | `EXIT=0` / `0E·0W·0H` / `20/20` |
| `SV_MTO_PROD_CONSOLE_v02.glb` (`MTO-CON-01`) | `r2` | `152 → 1,840` / `97,656 B` / `6 mats` | `18bc6cc1edc8c4ff0a6408de18ca0d7b02a284e49487cde3a0b2c531cf572ef5` | `sv-model/product/mto/SV_MTO_PROD_CONSOLE_v02.glb` | `EXIT=0` / `0E·0W·0H` / `20/20` |
| `SV_MTO_PROXY_PEDESTAL.glb` (`PROXY`) | `r1` | `64 → 104` / **`9,988 B`** (`<= 10 KB`) / `5 mats` | `1407c850c8de7f05a221af0daee79921d1657c4ab171f9ad1db1a60c2dec5532` | `sv-model/product/mto/SV_MTO_PROXY_PEDESTAL.glb` | `EXIT=0` / `0E·0W·0H` / `20/20` |

*(完整 20 份 `.glb` 含全部 `_lod1` / `_lod2` 及 7 份 Cold 2D `.webp` 哈希见 `MODEL_MANIFEST.json` 与 `mto-stage-v1c.json`；全量 `nonManifoldHalfEdges = 0`、`boundaryHalfEdges = 0`、`bbox.min.y === 0.0000m`、144 帧 `0/0` 穿底悬浮。)*

---

## 二、六大硬门禁 + 路径 A 补件全量核验结果

1. **P1 几何、Cold 2D 与三层闸 A/B/C（PASS）**：`7/7` 4100K RGBA WebP 冷图实测 `borderAlphaMax = 0`、`pureBlackPct = 0.00%`、`W/C = 9.65–33.67 >= 2.51`、`metalAreaPct = 2.20%–8.05% <= 15%`、`seamGlowViewportPct = 0.32%–0.52% <= 2.0%`、`DeltaE2000 = 0.1309–0.3008 <= 2.0`；Gate A `EXIT=0`（`40/40` 双前缀键）、Khronos `glTF-Validator` `20/20 (0/0/0)`、Gate C `THREE.GLTFLoader 20/20` + R3F `useGLTF 20/20` + `4/4` 故障（`404 / 503 / corrupt / 3001ms` 超时静默回退）。
2. **P1 三锚点实景可视化 + 单源配置与预筛归一（PASS）**：`HS_ENGRAVE_ZONE`（`yaw = 0.22`）实现 `512×192` 贴面/弧面动态激光铭文 `CanvasTexture`（支持原位复用）；`HS_FOOTPRINT_DIM`（`yaw = -0.58`）实现 `cm/in` 3D 标尺与贴底比例预览（`minY === 0`）；`HS_MATERIAL_PROOF`（`yaw = 0.88`）联动 CNAS/PONY 检定章与实验室档案链；单源读取 `mto-stage-v1c.json`；`CatalogFeedAdapter.js` v1.2.0 统一收口 Defense #4 `PROHIBITED_RE`、带电/锂电家电阻断、美区 `/en-us/` `MTO-CAB-01 -> MTO-PANT-01` 自动路由与加区软体座椅拦截。
3. **P2 统一 1+4 空间升维容器、四壳收口与四向联动（PASS）**：首页与 `/pages/mto` 均经 `SpaceVanta.models.mto.openSpatialFloat` 共用 `SVRootPortal` `float-3d` 容器与 1+4 引擎；`S0` 严格 `0 WebGL / 0 GLB`、`INP = 149.6ms <= 200ms`、`CLS = 0.000`；桌面 `1440×900` 左右分屏、移动 `375×812` 上下紧凑底舱（`scrollWidth === 375`）；1+4 卫星 `C2` 临界阻尼（`140ms + 220ms`, `zeta = 1.0, omega = 9.2, overshoot_mm = 0.0`）；四向同步峰值 **`maxSyncMs = 9.2ms <= 120ms`**（`forward_engrave` 峰值 `3.5ms`、均值 `0.78ms`）；5 轮 `Esc`/外缘退场归焦与 `dispose()` 实测 `beforeDrift = 1 <= ±2`、`after = 0/0/0`。
4. **P2 同形异权、先审后批风控与 `SFX-3` 双挂点（PASS）**：首页 `home_preview` 实测 `embeddedForms = 0`，7 参 Zero-Reset URL 无损还原 `MTO-CON-01` 与美区 `MTO-PANT-01`；独立页 `studio_full` 开放 Track A `sv_routine_draft_v1`、Track B `$0` 72h 评估提交（`workers/mto-status` 0 改动，Z1 `I0 / 0s` 3 连点仅 `1 POST`）与动态 `hold_hours`（有值显示/缺值 `hidden`）；`SVFX_pedestal_ack + SVFX_seam_spine_out` `420ms`（`?sv_motion=off` `0ms`）+ `5/5` 故障注入静默退 `r1 / cold_2d`、`pageErrors = 0`。
5. **路径 A 补件闭环（2 阻塞 + 3 顺手优化全绿 PASS）**：
   - 阻塞 #1 已闭环：`CatalogFeedAdapter.js`、`sv-driver-hub.js`、`sv-glb-stage.js` 及重编 `sv-glb-stage.bundle.js` 完整恢复 `tasting_sachet`（US/HK `P3-01-TASTE`、CA `null`）与 `buildAspectSafeLabelTexture(img)` 256×256 暖棉纸防拉伸裁剪。
   - 阻塞 #2 已闭环：`sv-mto-float.css` 清零裸 `color: var(--sv-seam)`（`.sv-mto-float__lab-link` 与脊线脉冲标签改为 `var(--sv-ink)` `14.66:1 AAA` 配 `var(--sv-sage-tint)` 胶囊）；激活热点改为 `scale(1.12)` + `var(--sv-seam-aura)` 细环，居中零偏移（`dx = 0, dy = 0`）。
   - 顺手优化 1–3 已闭环：`sv-home-core-showcase.js` 清零 `sets[2] / openMtoShortInfo / /mto/request` 死代码；默认 `hk` 前缀统一为根路径 `""`（`/en-hk = 0`）；`forward_engrave` 峰值由 `118.1ms` 降至 `3.5ms`。
6. **纯净度与 CI 总闸（PASS）**：`STRICT_HEX=1 bash scripts/check_gates.sh origin/main HEAD ag-u/mto-A-p1-p2-trial` 全项绿灯（`OK: gates passed (ag)`），`.innerHTML =` 为 `0`、`Sold by = 0`、`HK$ = 0`、`r2.dev = 0`、`SMART_MODEL_SLOT_MTO_G0 llmCalls = 0`、品牌词锁定 `translate="no" class="notranslate"`。

---

## 三、主干晋升必带 2 项并流微校准（随协议 11 清场同步闭环）

1. **`sv-home-core-showcase.js` `mto-exit` 传参对齐**：将 `buildZeroResetUrl({ baseUrl: rawHref, market: currentMarket() })` 修正为标准双参 `buildZeroResetUrl(svModelsExit.mto.activeSelection, rawHref)`，保证自定义 `route_mto_mother` 完整透传。
2. **与 Bundle 序列 B（`L3r2-B · L5@v03`）共享全局驱动层无损并流**：若 `main` 已合入或即将合入 Bundle B `L5@v03`，晋升 `web/public/sv-driver/{sv-driver-hub.js,sv-glb-stage.js,sv-glb-stage.bundle.js,catalog-adapter/CatalogFeedAdapter.js,fx/REGISTRY.json}` 时必须执行 `git rebase` 无损融合（同时保留 Bundle B 的新版 `trayLodSha256`、`SVBundleUnifiedDriver`、`tasting_sachet`、`buildAspectSafeLabelTexture`、`bundle-tray-b.json` 与 MTO A 的 `openSpatialFloat`、三锚点实时可视化、`mto-stage-v1c.json`、双挂点 `SFX-3` 与 Defense #4），合流后重跑 `esbuild` 编译唯一 `sv-glb-stage.bundle.js` 并快速复验 Bundle 6 格 + 试吃位与 MTO 空间升维双双无损。
