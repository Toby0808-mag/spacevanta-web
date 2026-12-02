# VERIFY · `sv-theme/bundle-workspace` · `L5@v01` (`ag/theme-bundle-workspace-v01`)

- **分支：** `ag/theme-bundle-workspace-v01`（基于 `main@f42e910`）
- **设计基线：** `design/theme/bundle-workspace/X/X/L5/v01/L5_bundle-workspace_v01_施工对齐稿.md` + `PATCH_BATCH1_OS3.md`
- **变体策略：** `NO_VARIANT`（依 `PATCH-BATCH1-OS3` §4 特批）
- **Drive 同步：** `DRIVE_SYNCED: yes`（`sv-theme/bundle-workspace/X/X/` + `SHA256SUMS.txt`）

## 1. OS 3.0 实机落位与红线核对
- `web/templates/page.bundles.json`：切换指向 `sv-bundle-atelier-desk`（保留既有 `sv-bundle-workspace` 目录不删）。
- `web/sections/sv-bundle-atelier-desk/sv-bundle-atelier-desk.html`：彻底剥离原首屏五步集团生态图、修正唯一无笔误 H1 `Build Your Everyday Box in Under Two Minutes.`、常驻 `EcosystemSlot`、只读 `Edge DDP Passport`、4 枚忌口快筛胶囊 + 冲突横幅与一键同池平替、全幅暖纸 `Spatial Atelier Desk`（复用 `sv-routine-fusion/sv-fusion-tray`）、原地 `T4-A/B` 覆标与 `G-0` 检定舱（`llmCallsCount === 0`）、五池标本抽屉轨（含 Pool 5 轻定制安全区边界提示与 `/pages/mto` 72h 可行性评估导流）、右侧 `Z1` 结算坞、D-01 唯一运营主体声明（零 `Sold by`）与 `WebPage` + `BreadcrumbList` JSON-LD。
- `web/public/sv-bundle-desk/sv-bundle-workspace.css`：纯令牌（`var(--sv-*) / var(--svd-*)`），零裸 Hex，普通文字链接强制 `var(--sv-ink)` + 下划线，`Z1` 按钮与数字零动效（`transitionDuration: 0s`），`<768px` 上屏 `38vh` 粘性托盘 + 下屏 `62vh` 标本轨，`?sv_motion=off` / `prefers-reduced-motion` `0ms` 直切。
- `web/public/sv-bundle-desk/sv-bundle-workspace.js`：零 HTML 字符串拼接（仅 `<template>` 克隆 + `textContent`），复用 `SpaceVanta.catalog` + `SVRoutineDraft`，支持 `5%/8%/10%` 阶梯与 `crossPoolLimit <= 2`、`PATCH-v02.1` 未建模新 SKU 盲插（`auto_mproto`）、`Tap-to-Snap` `180ms` 脉冲、`Add This Bundle` `0ms` 异步派发 + `>=250ms` 三连点幂等锁 + 并行 `<=480ms` 蓝缝封箱光扫。
- `web/i18n/en.json` + 8 份 `web/i18n/*.schema.json`：独立挂载 `sv_bundle_desk.*` 命名空间。

## 2. 自动化与 Playwright 双端实测
- `node --check web/public/sv-bundle-desk/sv-bundle-workspace.js`：PASS；`#schema` JSON 校验 & 零 `{{!--` & 零 `innerHTML`：PASS。
- Playwright 无头 Chromium 实测（全项 `errors=[]`, `404s=[]`, `hasRaw=False`, `hasSoldBy=False`）：
  - `/en-us/pages/bundles @1440x900`：`scrollWidth=1440`, `H1` 精确匹配、`Z1` 按钮 `transitionDuration='0s'`、默认 3 件显示 `5% Routine Saving`。
  - 忌口冲突与一键平替：点击 `Nut-Free` 命中 `P3-05` 冲突横幅；点击 `1-Click Swap` 自动平替为 `p3-09r` 且清空冲突横幅 PASS。
  - `PATCH-v02.1` 动态盲插：注入未建模 `P4-DYN-99` 自动匹配 `SV_MPROTO_BASE_craft_box.glb` 入槽并刷新检定舱，`llmCallsCount === 0` PASS。
  - Pool 5 边界与三连点幂等：切换 Pool 5 展示安全区提示并链接 `/en-us/pages/mto`；`Add This Bundle` 三连点仅派发 `1` 次 PASS。
  - `/en-us/pages/bundles @375x812`：`scrollWidth=375`, 托盘 `position: sticky`, `+ Snap to Bay` 热区高度 `44px` PASS。
  - `/en-ca/pages/bundles @1440x900` & `@375x812`：`scrollWidth=1440/375`, `caBanner=True`, `edibleTabsVisible=0`, `CAD C$ · DDP` PASS。
  - `?sv_motion=off&sv_missing_worker=1`：`data-sv-motion="off"`, `passportHidden=True` PASS。
- 门禁：`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-bundle-workspace-v01` PASS；未触碰 `Checkout`、`protected-data.json` 与 `web-paths.json`；未做 Shopline 在线主题合并上传测试。
