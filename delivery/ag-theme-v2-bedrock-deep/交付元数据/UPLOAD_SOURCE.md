NODE: sv-theme/theme-v2-bedrock-deep/A/X/L5@v03/
GENERATED_BY: antigravity
UPLOADED_BY: antigravity
UPLOAD_METHOD: GIT_BRANCH_PUSH
UPLOAD_AT: 2026-12-09T07:50:00Z
UPLOAD_TIMEOUT: FILES
SHA256SUMS: packages/Stage4B_LiveCutover_SHA256SUMS.txt
THREE_END: GITHUB=yes DRIVE=pending CHAT=yes
NOTE: Theme v2.0 唯一统一源地基主线（ag/theme-v2-bedrock-deep 三源融合完成态）：合入 ag/theme-v2-fx-wave1 纯 SFX-2 组件与 8 项 REGISTRY_EXT_v2.json 条目，补齐 4 项闭环联测（CLS=0、lcpDeltaMs=8.2ms、maxLongTaskMs=0ms、SFX-2-FEEDBACK-DRAWER 与 SFX-2-CARD-EMERGENCE 断言全绿、8 项 SFX-2 全开下 Bundle/MTO 3D 拖拽 SVFrameClock 优先让帧 17/15 帧且 500ms 自动停帧、SEO 漂移 0.0%、5/5 截图 0px 纯白、18 项 Stage 1 冻结地基 0 diff）。

## Stage 4-A Batch 1 交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（本地干净提交，未切 `main`，未 `push origin`）
- 交付物: `verify/ag/VERIFY_STAGE4A_BATCH1_VISUAL_COPY_SEO.md`、`verify/ag/stage4a_batch1_report.json`、`verify/ag/screenshots/stage4a-batch1/*.png`（10 张双端 0px `#FFFFFF` 截图）
- 冻结核验: 18 个 Stage 1 `L5@v02` 文件 `0 bytes diff`、`sv-fx-source-core.js` `0 bytes diff`（`10,738 B` gz）、`web/theme.config.json` `0 bytes diff`

## Stage 4-A Batch 2 交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（叠加于 Batch 1 `ffa5a73`，本地干净提交，未切 `main`，未 `push origin`）
- 交付物: `verify/ag/VERIFY_STAGE4A_BATCH2_INTERACTION_3PROP.md`、`verify/ag/stage4a_batch2_report.json`、`verify/ag/screenshots/stage4a-batch2/*.png`（10 张双端 0px `#FFFFFF` 截图）
- 双隔离锁核验: 18 个 Stage 1 `L5@v02` 文件 `0 bytes diff`、`sv-fx-source-core.js` `0 bytes diff`（`10,738 B` gz）、`web/theme.config.json` `0 bytes diff`、现存 Bundle P1/P2 只读靶机文件 `0 bytes diff`

## Stage 4-A PATCH_R1 交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（本地干净提交，未切 `main`，未 `push origin`）
- 交付物: `verify/ag/PATCH_R1_STAGE4A_BEDROCK.md`、更新后的 `stage4a_batch1_report.json` / `stage4a_batch2_report.json`、20 张实机截图压缩包 `delivery/ag-theme-v2-bedrock-deep/Stage4A_Batch1_Batch2_20_Screenshots.zip`
- 隔离锁核验: 18 个 Stage 1 `L5@v02` 冻结文件 `0 bytes diff`、`sv-fx-source-core.js` `0 bytes diff`、`web/theme.config.json` `0 bytes diff`、现存 Bundle P1/P2 只读靶机文件 `0 bytes diff`

## Stage 4-A PATCH_R2 交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（叠加于 Batch 1 + Batch 2 + PATCH_R1，未切 `main`，未 `push origin`）
- 交付物: `verify/ag/PATCH_R2_STAGE4A_VISUAL.md`、同步刷新的 Batch 1/2 报告与 JSON、12 张拆散直传实机 PNG 原图（全量 20/20 实测 `0 px #FFFFFF`）
- 隔离锁核验: 18 个 Stage 1 `L5@v02` 冻结文件 `0 bytes diff`、`sv-fx-source-core.js` `0 bytes diff`、`web/theme.config.json` `0 bytes diff`、现存 Bundle P1/P2 只读靶机核心文件 `0 bytes diff`

## Wave FX-2 v1.1 & PATCH-FX2-R1 交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（叠加于 `35972ad` / `09d0a5c`，代码冻结 SHA `b37dff1304d096610526955af67ed61f2df63ffc`，未切 `main`，未 `push origin`）
- 新增全局插件: `web/public/sv-driver/fx/opening/sv-fx-opening-seam.js`、`web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.css`、`web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.js`（总 JS `9,966 B` gz，CSS `3,894 B` gz，0 额外 WebGL）
- 交付物: `verify/ag/VERIFY_WAVE_FX2_PAGE_3D_FUSION.md`、`verify/ag/wave_fx2_report.json`、`verify/ag/screenshots/wave-fx2/`（11 张双端 `0 px #FFFFFF` 拆散原图 PNG，其中 `08 / 09 / 11` 完成 `PATCH-FX2-R1` 收口刷新）
- 正式地基增量包与跨阶段锚点:
  - 三端归档节点: `sv-theme/theme-v2-bedrock-deep/A/X/L5@v03/正式交付/`
  - 主题根增量包: `delivery/ag-theme-v2-bedrock-deep/packages/Stage4A_WaveFX2_Bedrock_WebIncrement_b37dff1.zip`（`SHA-256: b483547328a63ab0dc1205fddccc467f2812878e162b20acc2a73522597bbd70`，`web/` 相对 `b37dff1304` 保持 `0 bytes diff`）
  - Stage 4-A → Stage 4-B 交接锚点: `delivery/ag-theme-v2-bedrock-deep/ANCHOR.md` & `verify/ag/ANCHOR_STAGE4A_WAVEFX2_TO_4B.md`
- 隔离锁核验: 18 个冻结文件、`sv-fx-source-core.js`、`web/theme.config.json`、`web/sections/sv-page-bundle-v2.html`（NB-02 已还原）与 Bundle 只读资产全部 `0 bytes diff`

## Stage 4-B & PATCH-S4B-R1 正式封账交付登记（FULL_PASS · 0c70156e67）
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（代码冻结 SHA `0c70156e67b3ca77322254b89e073cdbe1d45928`，叠加 `9768d9b` 收口门禁回执；未切 `main`，未 `push origin`）
- 复核与并审状态: Stage 4-B + PATCH-S4B-R1 获 Gemini L4 `FULL_PASS`；Codex §4A.1-3 安全送审单 `verify/ag/REQ_CODEX_STAGE4B_SECURITY_R1.md` 已归档待正式发布前统一执行前后端数据链路安全并审
- 纯前端增量包:
  - 压缩包: `delivery/ag-theme-v2-bedrock-deep/packages/Stage4B_LiveCutover_WebIncrement_0c70156.zip`（区间 `7a4b32ad4d..0c70156e67`，统一地基 `7b25f17`，剥离 `web/` 前缀，新增 `2` / 替换 `9` / 删除 `0`，零 `verify/` / `delivery/` / `code-checklist/` / `.glb` / 密钥）
  - 校验清单: `delivery/ag-theme-v2-bedrock-deep/packages/Stage4B_LiveCutover_SHA256SUMS.txt`（`SHA-256: fb1a5daea04f211e5d532f75a9e8d972b4a5f3cf74a053122d331a003fc82be6`）
- 交付验证物: `verify/ag/VERIFY_STAGE4B_LIVE_CUTOVER.md`、`verify/ag/stage4b_cutover_report.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_STAGE4B.txt`、`verify/ag/screenshots/stage4b/`（8 张双端 `0px #FFFFFF` 截图）
- 跨阶段交接锚点: `delivery/ag-theme-v2-bedrock-deep/ANCHOR.md` & `verify/ag/ANCHOR_STAGE4B_TO_BATCH1.md`
- 零差异锁核验: `git diff 0c70156e67..HEAD -- web/ links/LINKS.md` 为 `0 bytes diff`；18 个 Stage 1 冻结文件、`sv-fx-source-core.js`、`sv-page-bundle-v2.html`、Bundle P1-P2 只读资产、`workers/`、`contracts/`、`protected-data.json`、`design/`、`/checkout*` 全程 `0 bytes diff`

## Batch 1 · Run 1-A & PATCH-RUN1A-FINAL 交付登记（FULL_PASS @ 99e80f55df / 锚点 3086f60）
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`
- 交付验证物: `verify/ag/VERIFY_RUN1A_PERF_4K.md`、`verify/ag/run1a_perf_4k_report.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_RUN1A_PERF_4K.txt`、`verify/ag/screenshots/run1a-perf-4k/*.png`（10 张 `0px #FFFFFF` 截图）
- 核心收口: `sv-tpl-runtime.js` `37,903 B raw / 12,385 B gz`；`4K` 性能系列调度底座；`R1A-FIN-01..03` 全清

## Batch 1 · Run 1-B（Visual Presence / 4K Widescreen / P1 Hotspots）交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（叠加于 Run 1-A 基线 `99e80f55df` / 锚点 `3086f60`，未切受保护主干分支）
- 交付验证物: `verify/ag/VERIFY_RUN1B_VISUAL_P1.md`、`verify/ag/run1b_visual_p1_report.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_RUN1B_VISUAL_P1.txt`、`verify/ag/screenshots/run1b-visual-p1/`（6 张双端 4K / DPR3 `0px #FFFFFF` 截图）
- 跨阶段交接锚点: `delivery/ag-theme-v2-bedrock-deep/ANCHOR.md` & `verify/ag/ANCHOR_RUN1B_TO_RUN1C.md`
- 隔离锁核验: 31 项硬零差异锁（含 18 个冻结文件、`sv-fx-source-core.js`、`web/theme.config.json`、`links/LINKS.md`、`sv-page-bundle-v2.html`、`sv-page-mto-v2.html`、只读 3D 资产、`workers/`、`contracts/`、`/checkout*`）全程 `0 bytes diff`；`sv-tpl-runtime.js` 与 `sv-customer-help.js` 全程 `0 bytes diff`

## Batch 1 · Run 1-C（`R1B-NB-01..03` 归零 + Wave FX-3 Batch 1 `SFX-2-TACTILE-SYSTEM-V3` + `LOCK-Z1 >=16px`）交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（叠加于 Run 1-B 基线 `3086f60` / `d6d6589`，未切受保护主干分支）
- 新增受控分片与注册表扩展: `web/public/sv-driver/fx/component/sv-fx-tactile-v3.js`（`19,782 B raw / 6,195 B gz <= 8 KB gz`）、`web/public/sv-driver/fx/REGISTRY_EXT_v2.json`（新增 `SFX-2-TACTILE-SYSTEM-V3`）
- 交付验证物: `verify/ag/VERIFY_RUN1C_TACTILE_P2.md`、`verify/ag/run1c_tactile_p2_report.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_RUN1C_TACTILE_P2.txt`、`verify/ag/ANCHOR_RUN1C_TO_BATCH2.md`、`verify/ag/screenshots/run1c-tactile-p2/`（5 张触感关键帧 `0px #FFFFFF` 实图）+ `verify/ag/screenshots/run1b-visual-p1/`（6 张复核全 `0px #FFFFFF`）
- 隔离锁核验: 31+1 项硬零差异锁（含 18 个冻结文件含 `REGISTRY.json`、`sv-fx-source-core.js`、`web/theme.config.json`、`links/LINKS.md`、`sv-page-bundle-v2.html`、`sv-page-mto-v2.html`、`sv-tpl-runtime.js`、`sv-customer-help.js` 等）全程 `0 bytes diff`

## Batch 1 合流封账微补丁（PATCH-BATCH1-FUSION-FINAL）交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（代码冻结 SHA `5ead491`，基于 Run 1-C `54b350d` 原地收口，未切受保护主干分支）
- 增量交付包:
  - 压缩包: `delivery/ag-theme-v2-bedrock-deep/packages/Batch1_4K_P1_TactileP2_WebIncrement_5ead491.zip`（区间 `0c70156e67..5ead491`，剥离 `web/` 前缀，**`新增 3 / 替换 33 / 删除 0`**，共 `37` 个条目，`804,716 B`；零冻结文件、零 `verify/`、零 `.glb`）
  - 校验清单: `delivery/ag-theme-v2-bedrock-deep/packages/Batch1_4K_P1_TactileP2_SHA256SUMS.txt`（`SHA-256: 4bd12bafe2d8e5cbf2e55a70f0c9412443c0fda5bbe9c0ff14959587684b8ed3`）
- 更新字节与实测指纹: `sv-fx-tactile-v3.js` `20,414 B raw / 6,323 B gz <= 8 KB gz`；Collection 4× CPU 11× FLIP `p95InpMs = 28.6 ms`（`longTasksOver50ms = 0`, `cls = 0`）；`minDistanceToZ1Px = 63px >= 16px`；`B1-FIX-01..03`（PDP 同品对照与清除 `(M-P)` + 顶部 Tabs 蓝缝、CA `0/6` 纯器物缩略图 + `.is-sv-slot-echo` 脉冲定格、全局顶栏 `Cart N` 同步）全部实证全绿。
- 刷新复验回传物: `04_run1b`、`05_run1b`、`02_run1c`、`03_run1c`、`05_run1c`（5 张受影响实图全 `0px #FFFFFF`）+ `run1c_tactile_p2_report.json` + `VERIFY_RUN1C_TACTILE_P2.md` + `GATE_AND_DIFF_RECEIPT_RUN1C_TACTILE_P2.txt` + `delivery/ag-theme-v2-bedrock-deep/ANCHOR.md`。
- 后置零变动核验: `git diff 5ead491..HEAD -- web/` 保持 `0 bytes diff`。

## Batch 2 · Step 2/3 阶段登记（B2-PRE-01 × NB-PDP-HS01 × Calm Base × SFX-1 v2 × SFX-2-FSP v2）
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（叠加于 Batch 1 封账基线 `5ead491` / 锚点 `b0e7829`；本地阶段提交，未切 `main`，未 `push origin`）
- 本步核心产出: `B2-PRE-01` 多插件冷启动分帧错峰调度（26/26 双端 1×/4× `CLS=0` & `longTasksOver50ms=0`）、`NB-PDP-HS01` PDP 买手热点友好命名（无重叠、`>=44x44px`）、Calm Base 极简静默基底 + `SFX-4-OPTICAL-RIM` `1px` 光学折射门户引信（5 叙事页就位 / 6 禁区隔离 / 4 态 SEO 漂移 `0.0%`）、`SFX-1 v2` 双轨开屏校准缝（Desktop `880ms` / Mobile `720ms` / `0.3ms <= 16ms` 瞬毁）、`SFX-2-FSP v2` Cart Z4 免运双层扫轨（`Y1A 1A1` 实测 `520ms` 单次扫光 + 独立远程附加费双层提示 + 距 Z1 `66px >= 16px`）。
- 零差异锁核验: 全部 33 项硬零差异锁（18 冻结文件含 `REGISTRY.json`、`sv-fx-source-core.js`、`sv-tpl-runtime.js`、`sv-customer-help.js`、`theme.config.json`、`links/LINKS.md`、`sv-page-bundle-v2.html`、`sv-page-mto-v2.html`、只读 3D 资产、`workers/`、`contracts/`、`protected-data.json`、`design/`、`web/templates/`、`tools/TOOL_POLICY.json`、`.gitignore`）全程 `0 bytes diff`

## Batch 2 · Step 3/3 正式送审封包登记（`SFX-4-VISION-JOURNEY-SPACE` & `SFX-4-READING-RAIL` @ `4c9af75`）
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（代码冻结 SHA `4c9af75a0b7b533bf3d757d5d15b0c97b18e7182`，叠加于 Batch 1 `5ead491`；未切 `main`，未 `push origin`）
- 增量交付包:
  - 压缩包: `delivery/ag-theme-v2-bedrock-deep/packages/Batch2_VisionFXSpace_WebIncrement_4c9af75.zip`（区间 `5ead491..4c9af75`，剥离 `web/` 前缀，**`新增 1 / 替换 22 / 删除 0`**，共 `24` 个条目）
  - 校验清单: `delivery/ag-theme-v2-bedrock-deep/packages/Batch2_VisionFXSpace_SHA256SUMS.txt`（`SHA-256: 310f74f554c0f349b00c02f0abc8bf4776df83af2038252d5e2088f0b9de3dde`）
- 交付验证物: `verify/ag/GATE_AND_DIFF_RECEIPT_BATCH2_VISION_FX3.txt`、`verify/ag/VERIFY_BATCH2_VISION_FX3.md`、`verify/ag/batch2_vision_fx3_report.json`、`verify/ag/ANCHOR_BATCH2_VISION_FX3.md`、`verify/ag/screenshots/batch2-vision-fx3/`（7 张实机关键帧全 `0px #FFFFFF`）
- 量化实证摘要: 6 枚专精 Skills 在位；Batch 2 FX gzip 净增量 `12,128 B gz <= 12,288 B gz`；26/26 双端 `CLS=0`；4× CPU `longTasksOver50ms=0`；SEO 4 态 SHA-256 漂移 `0.0%`；后置 `git diff 4c9af75..HEAD -- web/` 保持 `0 bytes diff`。。

## Phase-1 Bedrock Repair · 全栈地基修复与 9-Skill 对齐封包登记（`22e55a1` · v1.2.1 上传热修）
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（代码冻结 SHA `22e55a1`，基于 `5058e28` / `65eb372` / `f54c0d3` 原地执行，未切 `main`，未 `push origin`）
- 本轮核心产出:
  1. 9 枚专精 Skills 齐备：新增 `.agent/skills/sv-web-3d-and-25d-stage/SKILL.md`、`sv-model-3d-perf-kinematics/SKILL.md`、`sv-fx-frame-grinding-pro/SKILL.md`，与既有 6 枚组成 9 枚全栈矩阵，`.git/info/exclude` 隔绝 Git 污染；
  2. `[UNLOCK-A]` OS 3.0 合法模版注册：`page.bundles.json`、`page.scene.json`、`page.mto.json`、`page.privilege.json`、`page.lab-reports.json`、`page.about.json`、`page.contact.json`、`page.trust-policy.json`、`page.json`（全站 18 条内链 100% 对齐店铺后台真实 `/pages/*` 路由，清除 Bundle 首屏双头与静态 `policy-lite` 锁死，支持后台 `page.title` / `page.content` 富文本动态输出与回退）；
  3. 全局壳层与源特效 `0` 404 贯通：新增 `web/components/sv-cdn-asset-map.html` 全量 CDN 指纹映射表（覆盖 `REGISTRY_EXT_v2` / SFX 插件 / 3D 引擎 / 4000K 图版），零 `/public/...` 死链，并于 `22e55a1` 转义 `\x7b\x7b` 修复 Sline 表达式引号报错，同时严格按 Shopline 白名单打包剔除 `README.md`；Vision 触发器避让 FAB（`hClearance=545px`）且 `4× CPU` 下 `60fps` / `P95=17.5ms` / `P99=17.6ms` / `dropClusters=0`，5 切面内联 SVG Logo 零破图，目录网格防拉长护栏与 0 结果 Reset 就位；
  4. Bundle/MTO 3D 引擎与非平面 2.5D 立体工作台升级：双模型分片引擎 + `[UNLOCK-B]` `sv-eco-store.js` 2 行刻字保留，`23` 件 GLB 配置 `https://assets.spacevanta.com/`，State 0 零引擎 JS / `0` GLB / `CLS=0`，2.5D 工作台支持正反 1:1 覆标翻转、跨页刻字饰面回显、3 秒 Undo、MTO Track A/B、`localStorage['sv_view_pref_v2']` 与 Z1 静态 HUD 联动。
- 可上传主题包: `delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.2.1_Phase1Repair_ShoplineTest_22e55a1.zip`（`150` 条目，`3,030,254` B，`SHA-256: b5048e34320acbdab4f3a5e291be80fc3b4623d847d1004e5553a5f8e3adb48d`）
- 交付验证物: `verify/ag/SHOPLINE_ADMIN_BINDING_CHECKLIST.md`、`verify/ag/BEDROCK_PHASE1_LIVE_SIM_REPORT.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_PHASE1.txt`、`verify/ag/screenshots/bedrock-phase1/`（6 张 PNG 全 `0px #FFFFFF`）
- 零差异锁核验: 17 项未解锁 Stage 1 冻结文件 + `sv-fx-source-core.js` + `web/theme.config.json` + `links/LINKS.md` + `protected-data.json` + `tools/TOOL_POLICY.json` + `.gitignore` + `workers/` / `contracts/` / `design/` 保持 `0 bytes diff vs 5058e28`；`sv-eco-store.js` 严格仅 2 行新增。


## Bedrock v1.1 · 正式产出转换（`c62ca7f`）
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（未切 `main`，未 `push origin`）
- 完整主题包: `delivery/ag-theme-v2-bedrock-deep/packages/SpaceVanta_Bedrock_v1.1_ShoplineLiveTest_c62ca7f.zip`（177 条目，3401797 B，`SHA-256: 6a0c377509a1d6d3926eab87198fe3f4f8c43181d93acbb629b936c52fbaa7a9`）
- 增量包: `delivery/ag-theme-v2-bedrock-deep/packages/Bedrock_v1.1_FullFunctional_WebIncrement_c62ca7f.zip`（相对 `f7ab9fc`，新增 53 / 修改 44，`SHA-256: 52344f662524188a927e14604b6c7fa8a14229f9a4b9c7d7ebfdec05bd89b198`）
- 验证物: `verify/ag/VERIFY_BEDROCK_V11_PRODUCTION.md`、`verify/ag/bedrock_v11_shopline_production_report.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_BEDROCK_V11.txt`、`verify/ag/BEDROCK_V11_SHOPLINE_TEST_GUIDE.md`、`verify/ag/screenshots/bedrock-v11/`（11 张）
- 说明: 未达项与未测项已如实写入 VERIFY 文档。

## Bedrock v1.2 HostReady 交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（本地提交 e3709dc 起，未切 `main`，未 push）
- 交付物: `verify/ag/VERIFY_BEDROCK_V12_HOST.md`、`verify/ag/bedrock_v12_host_lightfield_report.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_BEDROCK_V12_HOST.txt`、`verify/ag/screenshots/bedrock-v12/*`（9 张）、`packages/SpaceVanta_Bedrock_v1.2_HostReady_ShoplineLiveTest_e3709dc.zip`
- 诚实声明: 测量来自本地 Sline-lite 模拟器；桌面 CLS、长任务、4x/4K 全 13 模版、INP/空闲帧等项未达标或未测，详见 VERIFY 文件。

## Step 1 Foundation & P0 Fix 交付登记
- 上传人/施工方: Antigravity (FE)
- 目标分支: `ag/theme-v2-bedrock-deep`（基于 9c5e6ad，本地提交，未切 `main`，未 push）
- 交付物: `verify/ag/VERIFY_STEP1_FOUNDATION.md`、`verify/ag/step1_perf_reconciliation_report.json`、`verify/ag/GATE_AND_DIFF_RECEIPT_STEP1.txt`、`verify/ag/screenshots/step1/*`（4 张）
- 诚实声明: 本地 Sline-lite 模拟测量；长任务未清零、桌面 CLS 仍有少量非零，详见 VERIFY 文件。未打最终 Shopline ZIP（按令先验地基）。
