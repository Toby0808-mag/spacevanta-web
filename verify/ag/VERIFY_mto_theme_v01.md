# VERIFY · `sv-theme/mto` · `L5@v01` (`ag/theme-mto-v01`)

- **分支：** `ag/theme-mto-v01`（基于合入 PR #60 后的 `main@70b916c`）
- **设计基线：** `design/theme/mto/X/X/L5/v01/L5_mto_v01_施工对齐稿.md` + `PATCH_BATCH1_OS3.md`
- **变体策略：** `NO_VARIANT`（依 `PATCH-BATCH1-OS3` §4 特批）
- **Drive 同步：** `DRIVE_SYNCED: yes`（`sv-theme/mto/X/X/` + `SHA256SUMS.txt`）

## 1. OS 3.0 实机落位与四道防线核对
- `web/templates/page.mto.json`：切换指向 `sv-mto-spine-studio`（保留既有 `sv-mto-studio` 与父级 `web/public/sv-model/mto.js` 兼容不动）。
- `web/sections/sv-mto-spine-studio/sv-mto-spine-studio.html`：
  - 唯一无笔误 H1：`Custom Studio. Feasibility-Reviewed Within Verified Tolerances.`；D-01 唯一运营主体声明（零 `Sold by`）；`WebPage` + `BreadcrumbList` + `FAQPage` JSON-LD。
  - 暴露 `T10` 后台覆盖项 `mto_slot_1_sku` .. `mto_slot_4_sku`，串联 PR #60 上游 `CatalogFeedAdapter`、`sv-driver-hub.js`（三级动态槽位 + `SV_MTO_PROXY_PEDESTAL` 兜底）、`sv-sfx3-runtime.js`（`mto-stage-v1c.json`）与 `sv-mto-studio.js` 1-to-2-to-3 响应式主轴。
  - **四道防线（Request ≠ 必做承诺）**：
    1. 按钮锁定 `Request Feasibility Review ($0 Charged Today)`，零 `Order Custom / Buy Custom / Make Mine / Confirm Customization`，紧邻常驻不可折叠 `var(--sv-ink)` 非承诺声明；
    2. 板块 2 前置公差锁与并列 `Approved Feasibility Scope (Eligible for Review)` vs `Declined Boundaries (Cannot Be Produced)`（写明清退带电小家电、美区卧室木柜/床垫、加区软体座椅及第三方商标/违禁刻印）；
    3. 板块 3 回执标题锁定 `Feasibility Request Received — Pending Engineer Review ($0 Charged)`，三向对等裁决轨含 `Declined — Cannot Produce` 且动态读取 `hold_hours`；
    4. Track A `Add to Routine Box` 挂载安全区与违禁词前置门控（捕获阶段拦截超界/侵权输入，引导走下方人工评估）。
- `web/public/sv-model/mto/sv-mto-spine-studio.{css,js}`：落位固定路径 `public/sv-model/mto/`，纯令牌零裸 Hex、零 HTML 字符串拼接、`Z1` 提交按钮 `transitionDuration='0s'`、`<768px` 顶部粘性当前器物条 + `2x2` 卫星方块。
- `web/i18n/en.json` + 8 份 `web/i18n/*.schema.json`：独立挂载 `sv_mto_spine.*` 命名空间。

## 2. 自动化与 Playwright 双端实测
- `node --check web/public/sv-model/mto/sv-mto-spine-studio.js`：PASS；`#schema` JSON 校验 & 零 `{{!--` & 零 `innerHTML` & 第一道防线禁词校验：PASS。
- Playwright 无头 Chromium 实测（全项 `errors=[]`, `404s=[]`, `hasRaw=False`, `hasSoldBy=False`）：
  - `/en-us/pages/mto @1440x900`：`scrollWidth=1440`, H1 与 CTA 精确匹配、`Z1` `transitionDuration='0s'`、`hasNonCommit=True`、`SVMtoStudio` 成功绑定。
  - 1->2->3 跨板块联动与美区合规：点击卫星槽 2（Track B）自动解析美区合规 `MTO-PANT-01`，板块 3 SKU 同步一致且自动隐藏 Track A 加箱区块 PASS。
  - `T10` 动态换槽与无专属 GLB 兜底：覆盖 `mto_slot_2_sku='MTO-UNMODELED-99'` 自动回退挂载 `MTO-UNMODELED-99 · SV_MTO_PROXY_PEDESTAL` PASS。
  - 第四道防线（Track A 安全区门控）：输入 `Nike Logo` 点 `Add to Routine Box` 被拦截（`localStorage['sv_routine_draft_v1'] === null`，弹出 IP/安全红线提示）PASS。
  - 第三道防线（三向裁决 + 动态 `hold_hours`）：`status='list_sent', hold_hours=32` 动态渲染 `Quote Hold Window: 32 hours`；`status='declined'` 渲染 `Declined · $0 Charged` PASS。
  - Mobile `375x812`（US & CA）：`scrollWidth=375`, 顶部粘性当前器物条 `position: sticky; display: flex` 正常显示 `P5-05 · Yongkang Lead-Free Ceramic-Lined Tumbler` PASS。
- 门禁：`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-mto-v01` PASS；`workers/mto-status` 源码零改动；未触碰 `Checkout`、`protected-data.json` 与 `web-paths.json`；未做 Shopline 在线主题合并上传测试。
