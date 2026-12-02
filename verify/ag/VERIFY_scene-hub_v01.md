# VERIFY · `sv-theme/scene-hub` · `L5@v01` (`ag/theme-scene-hub-v01`)

- **分支：** `ag/theme-scene-hub-v01`（基于 `main@f42e910`）
- **设计基线：** `design/theme/scene-hub/X/X/L5/v01/L5_scene-hub_v01_施工对齐稿.md` + `PATCH_BATCH1_OS3.md`
- **变体策略：** `NO_VARIANT`（依 `PATCH-BATCH1-OS3` §4 特批）
- **Drive 同步：** `DRIVE_SYNCED: yes`（`sv-theme/scene-hub/X/X/` + `SHA256SUMS.txt`）

## 1. OS 3.0 实机落位与红线核对
- `web/templates/page.routines.json`：切换指向 `sv-routine-hub-hero` + `sv-routine-hub-grid`（保留既有 `sv-scene-routine` 与 `page.scene.json` 不删）。
- `web/sections/sv-routine-hub-hero/sv-routine-hub-hero.html`：首屏五要素信任眉栏、唯一无笔误 H1 `Shop by Routine. Picked Once, Ready for Real Life.`、只读 `Edge DDP Passport`、D-01 唯一运营主体声明（零 `Sold by`）及 `CollectionPage` + `BreadcrumbList` JSON-LD。
- `web/sections/sv-routine-hub-grid/sv-routine-hub-grid.html`：M2 粘性 6 枚快筛胶囊（`>=44px`）、M3 双旗舰卡（`fetchpriority="high"`、禁 `loading="lazy"`、`aspect-ratio: 16/10`）、M4 双轨分流（右轨锁死 72h 可行性评估请求非承诺口径与 `Request Feasibility Review ($0) →`）。
- `web/public/sv-scene-hub/sv-scene-hub.css`：纯令牌（`var(--sv-*) / var(--svd-*)`），零裸 Hex，普通链接强制 `var(--sv-ink)` + 下划线，`?sv_motion=off` / `prefers-reduced-motion` `0ms` 直切。
- `web/public/sv-scene-hub/sv-scene-hub.js`：`0 WebGL · 0 GLB`、`0` HTML 拼接（仅 `<template>` 克隆 + `textContent`）、`/en-ca/` 非食品隔离、`P3-03 -> P3-06` 高温换品与 `localStorage['sv_routine_draft_v1']` 跨页写入。
- `web/i18n/en.json` + 8 份 `web/i18n/*.schema.json`：独立挂载 `sv_scene_hub.*` 命名空间。

## 2. 自动化与 Playwright 双端实测
- `node --check web/public/sv-scene-hub/sv-scene-hub.js`：PASS；`#schema` JSON 校验 & 零 `{{!--` & 零 `innerHTML`：PASS。
- Playwright 无头 Chromium 实测（全项 `errors=[]`, `404s=[]`, `canvasCount=0`, `minPillH=44`, `firstTwoHigh=True`, `hasRawBraces=False`, `hasSoldBy=False`, `hasMtoGuard=True`）：
  - `/en-us/pages/routines @1440x900` & `@375x812`：`scrollWidth=1440/375`, `USD $`, `visibleCards=4`；点击 `compact` 过滤为 `2` 卡；点击 `Customize in Box` 写入 `sv_routine_draft_v1`（`coffee-corner-30cm`, 6 bays）PASS。
  - `/en-gb/pages/routines @1440x900`：`GBP £`, `visibleCards=4` PASS。
  - `/en-ca/pages/routines @1440x900` & `@375x812`：`scrollWidth=1440/375`, `CAD C$`, `caNotice=True`, `visibleCards=2`（仅 Pool 4 + Pool 5）PASS。
  - `/en-us/pages/routines?sv_test_season=warm @1440x900`：`seasonNotice=True`, `P3-06` 映射与高温海报切换 PASS。
  - `/en-us/pages/routines?sv_motion=off&sv_missing_worker=1&sv_empty_handle=1 @1440x900`：`data-sv-motion="off"`, `passportHidden=True`, 零报错、零 404 PASS。
- 门禁：`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-scene-hub-v01` PASS；未触碰 `Checkout`、`protected-data.json` 与 `web-paths.json`；未做 Shopline 在线主题合并上传测试。
