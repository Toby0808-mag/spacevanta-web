# VERIFY_THEME_V2_BEDROCK_DEEP — 主线深度地基三合一验收报告（v2.5）

- **Branch**: `ag/theme-v2-bedrock-deep`（从已验绿 `R2 v1.1 + SV-FX-Source v1.0` 提交 `59a207e` 切出）
- **Candidate Marker**: `MAINLINE_REPLACEMENT_CANDIDATE`
- **Verification Engine**: Local `127.0.0.1` SSR Mock Harness + Headless Chromium (`1440x900` Desktop / `375x812` Mobile)
- **Generated At**: `2026-12-08T03:47:45Z`

---

## 一、绝对红线与边界零越权核对

| 红线项目 | 核对结果 | 说明 |
| :--- | :--- | :--- |
| 18 个 Stage 1 `L5@v02` 冻结地基文件 | **PASS (`0 bytes diff`)** | `theme.html`, `sv-shell-header.html`, `sv-fx-bedrock-v2.css`, `REGISTRY.json`, `sv-driver-core.js` 等全部 18 份零改动 |
| `web/theme.config.json`、`workers/`、`contracts/`、`design/`、`protected-data.json` | **PASS (`0 bytes diff`)** | 零后端/契约/主题配置触碰 |
| `/checkout*`（`LOCK-Z0`） | **PASS (`fxUndefined: true`, `spatialUndefined: true`, `renderKernelUndefined: true`)** | 物理中止门禁生效 |
| 私有模版（`web/templates/`） | **PASS (`0` 新增)** | 全部视觉去框化与空间内核能力以全局资产 + 既有区块挂载 |
| Wave FX-1 具体组件特效 | **PASS (`0` 抢跑)** | 仅完成共享时钟、禁区显式布尔锁与载体生命周期底座 |
| `STRICT_HEX=1` / `!important` | **PASS (`0` 裸 Hex / `0` `!important`)** | 全量 CSS 与 11 组区块 HTML 零裸 Hex |

---

## 二、三大模块核验汇总

### 1. 模块 A · R2.5 去框化底座 + 遗留 Bug 清零
- **首页 `funnelLinks` 重复挂载清零**：清理 `web/sections/sv-page-home.html` 两处冗余挂载并在 `web/public/sv-templates/sv-tpl-home.js` 补全 `ensureSingleHomeFunnel()` 幂等守护，双端实测 `[data-sv-home-funnel]` 实例数 **1**、`.sv-home-funnel__item` 数量 **4**（原 12 条 → 4 条）。
- **MTO `ratchetCount` 遥测口径统一**：移入 `ascensionState.mtoRatchetCount` 并同步写入 `[data-sv-mto-width-mm]`、`[data-sv-mto-depth-mm]`、`.sv-ascension-layer[data-sv-ratchet-count]`、`getAscensionMetrics().mtoRatchetCount` 与 `getKernelStatus().mtoRatchetCount`（实测 `5 === 5 === 5`）。
- **无界去框表面层（`web/public/sv-templates/sv-surface-debox-v2.css`）**：全部落于 `@layer sv.template`，`0` 裸 Hex、`0` `!important`；`.sv-asc-stage-canvas-box` 实测 `border: 0px`、`padding: 0px`，左右侧栏改为无边框半透毛玻璃浮层。
- **Bundle 底部极简标尺锚点轨 & 纯图卡面 & 快捷 Dock**：旧 `.sv-instanced-slot` 清零（`0` 个），替换为 6 枚 `.sv-rail-anchor`（`01–06` + 微点 + `1.5px` 蓝缝，实测单枚高度 `36px`）；Hero 3D 卡正面为纯正 `4000K` 高清商品特写无文字叠层，点击后在左侧浮窗查看并可触发 `Flip 3D Card` 翻背查看 `English Over-Label`；底部 Dock 支持 `Current Pool` / `Cross-Pool` / `+ Scene` 切换且展示清晰商品标题。

### 2. 模块 B · `SV-FX-Source` v1.1.0 深化
- **产物体积**：`web/public/sv-driver/fx/sv-fx-source-core.js`（v1.1.0，`37,146 B` raw / **`10,738 B` gzip `<= 10,752 B`（10.5 KB）**）；`REGISTRY_EXT_v2.json` 同步升级至 `schema_version: 2.2.0` / `engine_version: 1.1.0`。
- **全站共享 `SVFrameClock`**：实测 3D 交互开启时自动让帧（`duringYieldDelta === 0`，`yieldedAmbientCount: 5`）、空闲 `500ms` 自动停帧（`data-sv-fx-raf-idle="paused"`），单一中位 FPS 探针驱动 `L1 < 36fps`（`THROTTLE_DPR1_NO_MSAA`）与 `L2 < 24fps`（`FALLBACK_2D`）。
- **禁区显式布尔审计对象**：`SVElevationArbiter.auditExclusionZone()` 对 `checkout`、`policyLite`、`cart4b`、`z1` 返回完整 `{ fxLoaded, carriersBound, portalsMounted, arbiterDenied, reason }`，全布尔/非 null（`0` null）。
- **扩展载体完整生命周期**：`elevated-fx-carrier` 与 `standalone-fx-page-carrier` 的 `mount / pause / resume / unmount / dispose` 全链路及 `runCanaryProbeSuite()` 实测全部为 `true`（SEO 漂移 `0.0%`）。

### 3. 模块 C · `SV-Spatial-Kernel` v2.5.0 三核拆分架构
- **渲染核（`sv-spatial-render-kernel.js` v2.5.0）**：`4000K` 暖棚解析光照、Schlick Fresnel 边光、离地高度联动接触软影（前景阴影深度后推避免对背景卡片挖洞）、`SVMeshAssetSource` 预留 `glb-ktx2` 切口、WebGPU 优先回落 WebGL2（Desktop/Mobile `usingWebGL2: true`，`drawCalls: 1`，`trisPerCard: 84`，`anisotropy: 4`）。
- **物理与手势核（`sv-tactile-physics-kernel.js` v2.5.0）**：`SVTactilePhysicsKernel` 解析弹簧阻尼（`ζ ∈ [0.84, 0.96]`）、`10px` 死区（`6px` 拖拽 `deadzoneOrbitYaw === 0`）、低敏限幅轨道（`0.0038 rad/px`，`yaw ∈ [-24°, +24°]`、`pitch ∈ [-8°, +10°]`）、抓卡优先锁轨道（`orbitLocked: true`）、80ms 拾取浮影、1:1 跟手翻背（`slot0FlipRad ≈ π`）、上甩删除 + 3s Undo Toast、50mm 棘轮吸附，及 `.sv-rail-anchor` 指针绑定。
- **预设注册表与编排层（`sv-spatial-preset-registry.js` + `sv-spatial-foundation-v2.js` v2.5.0）**：声明式接入 `bundle-studio-v25`、`mto-studio-v25`、`scene-studio-v25`；在 MTO 3D Bespoke 蓝图板同步渲染实际 `1260 x 520 mm` 工程尺标；Mobile `375x812` `FOV 36°` 主体占宽比 `0.800`（落在 `[0.75, 0.85]` 区间），`Z1 HUD` 高度 `62px`。

---

## 三、双端 Before / After 截图与纯白像素审计

- **控制台错误**：`0`（Desktop & Mobile）
- **未捕获页面异常**：`0`（Desktop & Mobile）
- **纯白像素（`#FFFFFF`）**：新出图全部 **12 张 = `0 px`**（Before 基线 7 张留存于 `verify/ag/screenshots/theme-v2-bedrock-deep/before_r2_*.png` 供对比）
- 报告 JSON：[stage4a_bedrock_deep_report.json](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/bedrock-deep/verify/ag/stage4a_bedrock_deep_report.json) / [stage4a_fx_source_report.json](file:///Users/huzetao/Downloads/spacevanta-web/.worktrees/bedrock-deep/verify/ag/stage4a_fx_source_report.json)

| 对比组 | Before（R2 v1.1） | After（v2.5 主线深度地基） | 纯白像素 |
| :--- | :--- | :--- | :--- |
| Desktop 首页（Funnel 12→4） | `before_r2_01_home_desktop_1440x900.png` | `01_home_debox_desktop_1440x900.png` | `0 px` |
| Desktop Bundle 去框+锚点轨 | `before_r2_06_bundle_desktop_1440x900.png` | `06_bundle_debox_desktop_1440x900.png` | `0 px` |
| Desktop Scene 1+N 舞台 | `before_r2_07_scene_desktop_1440x900.png` | `07_scene_debox_desktop_1440x900.png` | `0 px` |
| Desktop MTO Bespoke 尺标 | `before_r2_08_mto_desktop_1440x900.png` | `08_mto_bespoke_debox_desktop_1440x900.png` | `0 px` |
| Mobile 375px 首页 | `before_r2_09_home_mobile_375x812.png` | `09_home_debox_mobile_375x812.png` | `0 px` |
| Mobile 375px Bundle FOV 36° | `before_r2_11_bundle_mobile_375x812.png` | `11_bundle_debox_mobile_375x812.png` | `0 px` |
| Mobile 375px Scene | `before_r2_12_scene_mobile_375x812.png` | `12_scene_debox_mobile_375x812.png` | `0 px` |
