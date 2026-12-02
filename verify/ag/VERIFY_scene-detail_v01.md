# VERIFY · `sv-theme/scene-detail` · `L5@v01` (`ag/theme-scene-detail-v01`)

- **分支：** `ag/theme-scene-detail-v01`（基于合入 PR #60 后的 `main@70b916c`）
- **设计基线：** `design/theme/scene-detail/X/X/L5/v01/L5_scene-detail_v01_施工对齐稿.md` + `PATCH_BATCH1_OS3.md`
- **变体策略：** `NO_VARIANT`（依 `PATCH-BATCH1-OS3` §4 特批）
- **Drive 同步：** `DRIVE_SYNCED: yes`（`sv-theme/scene-detail/X/X/` + `SHA256SUMS.txt`）

## 1. OS 3.0 实机落位与红线核对
- `web/templates/page.routine-detail.json`：新增参数化场景详情母模版（串联 `sv-scene-hybrid-stage` + `sv-scene-single-pieces` + `sv-scene-corner-mto`；保留 `page.scene.json` 与 `sv-scene-routine` 不删）。
- `web/sections/sv-scene-hybrid-stage/sv-scene-hybrid-stage.html`：C-03 左 7 列 `S0/S3` 舞台（首屏 `0 WebGL · 0 GLB` 直出 `T1-A` WebP `fetchpriority="high"`、`aspect-ratio: 4/3`；升维 `S3` 挂载 `Child_Tray_B_lod1`，`3000ms` 超时/异常静默回退 `S0`）+ 原地 `CLS = 0` `T4-A/B` 覆标与 `G-0` 只读抽屉（`llmCallsCount === 0`）+ 第 6 格 `T3-A/T3-B` 切换 + 右 5 列粘性 `Z1` 决策舱（`Take This Set` 零动效 + 3 连点幂等、`Customize This Routine` 写 `sv_routine_draft_v1`、`Shop Individual Pieces` 锚点跳转、`Edge DDP Passport`、D-01 唯一运营主体声明、真实 `Product` + `FAQPage` JSON-LD）。
- `web/sections/sv-scene-single-pieces/sv-scene-single-pieces.html`：M3 30 秒冲调微步骤 + 单品独立拆买 6 卡矩阵。
- `web/sections/sv-scene-corner-mto/sv-scene-corner-mto.html`：M4 实调 PR #60 上游 `SpaceVanta.models.mto.mountCornerCard`（`S0` Cold 2D `0 WebGL`）并锁定 `Request 72h Feasibility Review ($0 Today)` 按钮与非无条件承诺免责声明。
- `web/public/sv-scene-detail/sv-scene-detail.{css,js}`：纯令牌零裸 Hex、零 HTML 拼接、普通文字链接 `var(--sv-ink)` + 下划线。
- `web/i18n/en.json` + 8 份 `web/i18n/*.schema.json`：独立挂载 `sv_scene_detail.*` 命名空间。

## 2. 自动化与 Playwright 双端实测
- `node --check web/public/sv-scene-detail/sv-scene-detail.js`：PASS；3 区块 `#schema` JSON 校验 & 零 `{{!--` & 零 `innerHTML`：PASS。
- Playwright 无头 Chromium 实测（全项 `errors=[]`, `404s=[]`, `hasRaw=False`, `hasSoldBy=False`）：
  - `/en-us/pages/routines/30cm-compact-coffee-corner @1440x900`：`scrollWidth=1440`, `stageTier='S0'`, `canvasCnt=0`, `Z1` 按钮 `transitionDuration='0s'`, `pieces=6`, `mountCornerCard` 实挂 `MTO-CON-01` 且 CTA 锁定 `Request 72h Feasibility Review ($0 Today)`（href `/en-us/pages/mto?slot=MTO-CON-01&scene=30cm-compact-coffee-corner&dim_d=30`）PASS。
  - `BAY 04`（Pool 5 `P5-04`）点选：原地抽屉刷新 `P5-04` 并露出 48h 轻定制安全区拒批边界提示，`G-0 LLM Calls: 0 · CLS = 0.000` PASS。
  - `BAY 06` 悬停：切换 `T3-B` `10% Routine Saving + US Air Co-Pay Waived`；`Take This Set` 三连点仅派发 `1` 次 PASS。
  - 超时回退与空 Handle 沙盒（`?sv_force_timeout=1&sv_empty_handle=1`）：升维点击后静默回退 `S0 · T1-A Static Fallback`、`Take This Set` 自动 `disabled` PASS。
  - Mobile `375x812`（US & CA）：`scrollWidth=375`, 槽位热区 `44px`, `/en-ca/` 自动切 `CAD C$ · DDP` 与 `CFIA` 英法双语覆标说明 PASS。
- 门禁：`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-scene-detail-v01` PASS；未触碰 `Checkout`、`protected-data.json` 与 `web-paths.json`；未做 Shopline 在线主题合并上传测试。
