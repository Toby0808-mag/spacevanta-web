# MTO 序列 A（`L3r2-A · L5@v03`）主干晋升与两项并流微校准终验报告

- **分支**：`ag/mto-A-L5v03`
- **基准定型**：`L3r2-A` · `L5@v03`（生态业务模型 `KIND: M-E` · `r2 -> r1 -> Cold 2D`，`r3 = 0`；`SV_MOTHER_MTO_v01.glb` 逐字节冻结）
- **前置合入**：PR #114（`design/mto-A-L3r2-L5v03-l4-pass` 原字落盘 `L4_REVIEW_mto_L3r2_A_P1P2_FINAL.md` 与 `FINAL_DELIVERY_CLEARANCE_mto_L3r2_A_P1P2.md`）、PR #115（`gov/mto-A-L3r2-L5v03-settlement` 采纳批复 + `.actual.md` + `quota/LEDGER.md`）、PR #112（Tumbler & Choco `P1+P2`）、PR #113（Bundle B `L3r2-B · L5@v03`）
- **核验日期**：2026-12-04

## 一、核心 3D 与 Cold 2D 资产终检（20/20 GLB + 7/7 Cold 2D · Gate A/B/C 全绿）
| 资产（`LOD0` / 关键档） | 路径 | 档位 | 三角面 | 体积 | 材质 | SHA-256 | Gate A/B/C |
|---|---|---|---:|---:|---:|---|---|
| `SV_MOTHER_MTO_v01.glb` | `assets/3d/ecosystem/mto/SV_MOTHER_MTO_v01.glb` | `r1`（冻结） | 0 | 648 B | 0 | `fe38fb07809ce6fdcca297cbc92cc336312f164c61db472aa72d02eade3adf58` | PASS (0E/0W/0H) |
| `SV_MP_MTO_STAGE_V1C_v02.glb` | `assets/3d/ecosystem/mto/SV_MP_MTO_STAGE_V1C_v02.glb` | `r2` | 1,048 | 70,324 B | 6 | `f9bab4d773f64398ee2916be2c003989a4ce06e78128f42717146784e81958d6` | PASS (0E/0W/0H, minY=0) |
| `SV_MTO_PROD_P505_v02.glb` | `assets/3d/products/mto/SV_MTO_PROD_P505_v02.glb` | `r2` | 2,924 | 57,844 B | 4 | `8c785ec64c6d79e5c3f47c659e67d702c872af6bd9bf22cf817377d4291b13a7` | PASS (0E/0W/0H, minY=0) |
| `SV_MTO_PROD_P508_v02.glb` | `assets/3d/products/mto/SV_MTO_PROD_P508_v02.glb` | `r2` | 1,892 | 46,960 B | 5 | `9c154cc87acfcf688d35d3262c2a7389beee6397d084b29d014f2c88e13312b9` | PASS (0E/0W/0H, minY=0) |
| `SV_MTO_PROD_P504_v02.glb` | `assets/3d/products/mto/SV_MTO_PROD_P504_v02.glb` | `r2` | 1,304 | 60,228 B | 5 | `90883aa65bb79e15e94f538d5a54670ed6ec8ca42549158a04cac686288413c4` | PASS (0E/0W/0H, minY=0) |
| `SV_MTO_PROD_CABINET_v02.glb` | `assets/3d/products/mto/SV_MTO_PROD_CABINET_v02.glb` | `r2` | 2,352 | 116,856 B | 6 | `a0cda86517822472c6e08405cd3824cd61445d6811449b23c0afcbfb73dfc3ad` | PASS (0E/0W/0H, minY=0) |
| `SV_MTO_PROD_CONSOLE_v02.glb` | `assets/3d/products/mto/SV_MTO_PROD_CONSOLE_v02.glb` | `r2` | 1,840 | 97,656 B | 6 | `18bc6cc1edc8c4ff0a6408de18ca0d7b02a284e49487cde3a0b2c531cf572ef5` | PASS (0E/0W/0H, minY=0) |
| `SV_MTO_PROXY_PEDESTAL.glb` | `assets/3d/products/mto/SV_MTO_PROXY_PEDESTAL.glb` | `r1` | 104 | 9,988 B | 5 | `1407c850c8de7f05a221af0daee79921d1657c4ab171f9ad1db1a60c2dec5532` | PASS (<= 10 KB, 0E/0W/0H) |

- 全部 `7/7` 4100K Cold 2D RGBA WebP (`web/public/sv-model/mto/cold/SV_MTO_COLD_*_v02.webp`)：`borderAlphaMax = 0`、`pureBlackPct = 0.00%`、`DeltaE2000 = 0.1309–0.3008 <= 2.0`、`144` 帧转盘 `0/0` 穿底悬浮。

## 二、2 项 L4 主干晋升微校准 + 三业务共存实机 Playwright 核验
1. **微校准 #1（`sv-home-core-showcase.js` `mto-exit` 传参）**：
   - 将 `buildZeroResetUrl({ baseUrl: rawHref, market: currentMarket() })` 修正为 `buildZeroResetUrl(svModelsExit.mto.activeSelection, rawHref)`。
   - Playwright 实机验证自定义 `route_mto_mother="/en-gb/custom-mto-hub"` 完整透传：生成 `/en-gb/custom-mto-hub?slot=P5-05&engrave=L5V03+PROD&dim_w=8.2&dim_d=8.2&dim_h=15.6&unit=cm&zero_reset=1`。
2. **微校准 #2（与 Bundle B `L3r2-B · L5@v03` & Tumbler/Choco `PR #112` 共享全局驱动层无损合流）**：
   - `web/public/sv-driver/sv-driver-hub.js`：同时完整保留 Bundle B `L5@v03` 新版 `trayLodSha256` (`20a3ad11…/8bbc601e…/034c3cf5…`)、`tastingSachetSha256` (`f08a311b…`)、`autoBaseUrl('tasting_sachet')`、PR #112 `scene.mountProduct` 4100K 参数，以及 MTO A `L5@v03` `openSpatialFloat`、三锚点、`engInput` 局部快路径与 `hk` 根路径统一。
   - `web/public/sv-driver/sv-glb-stage.js` + `esbuild` 重编唯一 `web/public/sv-driver/sv-glb-stage.bundle.js` (`709,950 B`)：同时完整保留 `tasting_sachet`、`buildAspectSafeLabelTexture`、PR #112 非 MTO 6 面暖光软箱 PMREM IBL & `envRT.dispose()`，以及 MTO A 4100K 5 面软箱、三锚点实时可视化、`cachedMaxAnisotropy` 与原位 `CanvasTexture` 复用。
   - `web/public/sv-driver/fx/model/sv-fx-model.js` 与 `web/public/sv-driver/fx/REGISTRY.json`：保留 PR #112 SFX-3 v1.3.1 与 Bundle B `svfx-bundle-tray-b` 全量条目，并登记 `svfx-mto-stage-v1c` 新版 `model_sha256` (`f9bab4d773f64398ee2916be2c003989a4ce06e78128f42717146784e81958d6`) 与双挂点 `["SVFX_pedestal_ack", "SVFX_seam_spine_out"]`。
   - `web/sections/home-core-showcase/home-core-showcase.html`：保留 Bundle B `L5@v03` (`V1-Float-B` + 6 格 Cold 2D 映射) 完整代码，仅替换 MTO 区域为 S0 Cold 2D 升维触发器。
   - 生产主干 Playwright 实机共存结果：`mtoL5Version="L5@v03"`、`maxEngraveMs=2.1ms`、`maxSyncMs=3.4ms`、`ackMounts=["SVFX_pedestal_ack","SVFX_seam_spine_out"] (420ms)`、`bundleL5="L5@v03"`、`bundleLiveMountMode="hot"`（`Child_Tray_B` LOD0 + `tasting_sachet` 实机挂载通过）、`registryHasAll5=true`、`pageErrors=[]`、`overallPass=true`。

## 三、清场与红线零触碰核验
- 10 条 `SCOPE` 下 `_trial/` 与 `*.bak / *.old / *~ / .DS_Store` 100% 清零。
- `L5@v01`、`L5@v02`、既往 `v01` 资产、`SV_MOTHER_MTO_v01.glb`、`checkout*`、`protected-data.json`、线上 `workers/mto-status` 全部零改动、零删除。
