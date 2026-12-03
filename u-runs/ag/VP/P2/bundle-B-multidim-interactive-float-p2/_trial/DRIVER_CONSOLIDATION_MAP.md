# 单一 3D 驱动收口映射与 L4 PASS 后主干晋升路径（`DRIVER_CONSOLIDATION_MAP`）

> 目标：终结原有 `sv-glb-stage.js` 与 `BundleDriver.js` / `BundleScene3D.js` 两套独立 WebGL 入口导致的手感分裂与双上下文风险，全站 Bundle 序列 B 收口至唯一持久化引擎 `SVBundleUnifiedDriver`（`Active WebGL <= 1`）。

---

## 1. 旧驱动 → 新单一持久化驱动收口对照

| 旧入口 / 文件 | 原有问题 | P2 收口方案（`sv-bundle-unified-driver.mjs`） | 兼容保障 |
|---|---|---|---|
| `web/public/sv-driver/sv-glb-stage.js` (`mountGlbStage`) | 每次挂载新建 `WebGLRenderer`；模型缩放至 `1.85` 独立坐标系，与 `motherRig` 相机脱节 | 收口为 `SVBundleUnifiedDriver.mountUnifiedStage()` 单例；统一采用 `bundle-tray-b.json` 物理米制坐标与 `tray_view` 机位（`DeltaE2000 <= 2.0`） | 保留 `window.SVGlbStage.mountGlbStage` 兼容桥接（`__unified: true`） |
| `web/public/sv-bundle/BundleDriver.js` & `BundleScene3D.js` | 与首页舞台各自持有独立 `WebGLRenderer` 与交互物理，导致首页与 `/pages/bundles` 手感不一致 | 合并至同一 `ACTIVE` 单例引擎；内置 `bayAutoMountAdapter`（`76×82×26.5 mm`, `minY=0`）、4100K 光棚与四方向物理 | 保留 `window.BundleDriver.{mountStage, unmountStage, getActiveStageCount}` 兼容桥接（`__unified: true`） |
| `web/sections/sv-bundle-workspace/sv-bundle-workspace.html` + `sv-fusion-tray.html` | 左区 `sv-rf-mini-strip` + `sv-rf-bay-grid` 与右区选品抽屉形成重复 `Open Bay` 双重列表 | V1/P2 统一悬浮壳层（默认胜出 `V1-Float-B`，`V1-Float-A` 保留 `layoutVariant` 参数）仅留唯一真源 `[data-sv-slot-ssot="1"]` | `slotTruthListCount === 1`，彻底消灭重复 `Open Bay` |
| `web/sections/home-core-showcase/home-core-showcase.html` | 模板仅绑定 `b1..b4`（4 槽）且冷态为静态单图 | 补丁补齐 6 槽（`b1..b6`、`bundle_product_1..6`）并接入 P1 `SVBundleCold2D` 4000K 空托盘 + 6 槽真卡片映射 | S0 严守 `0 WebGL / 0 GLB / CLS = 0` |

---

## 2. 获 `L4_RESULT: PASS` 与用户批准后的正式主干晋升路径（当前沙箱期严禁改动主干）

| 沙箱试验件路径（当前位置） | L4 PASS 后主干 / R2 / Design 正式目标路径 | 责任分支 |
|---|---|---|
| `P1/_trial/model/lod{0,1,2}/Child_Tray_B*.glb` & `MODEL_MANIFEST.json` | `assets/3d/ecosystem/ag/Child_Tray_B/lod{0,1,2}/`（并同步 R2 `sv-model/assets/bundle/B/lod{0,1,2}/`） | `ag/` |
| `P2/_trial/model/tasting-sachet/SV_MPROTO_BASE_tasting_sachet.glb` | `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/`（合并登记入同目录 `MODEL_MANIFEST.json` + R2） | `ag/` |
| `P1/_trial/cold2d/SV_COLD_B_4000K_empty_tray_6bay_{desktop,mobile}.webp` | `web/public/bundle-child-cold/` | `ag/` |
| `P1/_trial/cold2d/{bay-projection.*.json, sv-bundle-cold2d-map.{js,css}}` | `web/public/sv-bundle-cold2d/` | `ag/` |
| `P1/_trial/showcase/home-core-showcase.html` | `web/sections/home-core-showcase/home-core-showcase.html`（按 `home-core-showcase.patch` 合并） | `ag/` |
| `P2/_trial/profile/bundle-tray-b.json` | `web/public/sv-driver/fx/model/profiles/bundle-tray-b.json`（同步刷新 `sv-driver-hub.js` `trayLodSha256`） | `ag/` |
| `P2/_trial/driver/sv-bundle-unified-driver.bundle.js` + `sv-bundle-p2-app.{js,css}` + `V1/_trial/shell/sv-bundle-float-shell.css` | `web/public/sv-bundle/`（统一替换原分散双舞台入口） | `ag/` |
| `P2/_trial/docs/ms_bus_registry_draft.md` | 合并登记至 `design/` 侧 `SMART_MODEL_REGISTRY.md`（由 Gemini 经 `design/` 分支落盘） | `design/` |
