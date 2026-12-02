# VERIFY · `sv-theme/contact-support` · `L5@v01` (`ag/theme-contact-support-v01`)

- **分支：** `ag/theme-contact-support-v01`（基于 `main@3c6c934`）
- **设计基线：** `design/theme/contact-support/X/X/L5/v01/L5_contact-support_v01_施工对齐稿.md`
- **变体策略：** `NO_VARIANT` ｜ **Drive 同步：** `DRIVE_SYNCED: yes`（`sv-theme/contact-support/X/X/` + `SHA256SUMS.txt`）

## 1. 真人直联、两项修正口径与 OS 3.0 落位
- 落位 `web/templates/page.contact.json`、`web/sections/sv-contact-{human-desk,selfservice-faq}/`、`web/public/sv-contact/sv-contact.{css,js}` 与 `web/i18n/`（`sv_contact_support.*`）；保留原 `web/sections/contact-form/` 与既有信任页资产未删。
- 首屏零遮挡直露 `support@spacevanta.com`、WhatsApp 坐席、24h SLA 鼠尾草绿徽章、唯一运营主体（广东空间跨境电商物流有限公司 · USCC `91441900MAD1567G0A`）及分通道收款说明（Stripe 卡支付香港非运营实体结算，后续其他支付方式直归空间跨境；零 `Sold by`）。
- 表单提交按钮 `I0` 零动效（`transitionDuration='0s'`）+ `0ms` 派发 + 防连点幂等；M2 只读对接 `GET /mto/status` 呈现三向真实裁决 + 动态 `hold_hours`（缺值 `[hidden]`）+ 常驻 MTO 非自动承诺提示；M3 6 问 FAQ 完整锁死 Q3 源头商提供报告归档口径（零自测/送检场合）与 Q4 分通道账单收款方说明；`llmCallsCount === 0`；内置 `ContactPage` + `FAQPage` JSON-LD。

## 2. Playwright 双端实测与门禁
- `US 1440x900`：`scrollWidth=1440`、唯一 H1 精确匹配、`submitDur='0s'`、`hasEmail=True`、`hasUscc=True`、`hasDualPayee=True`、`hasSupplierFaq=True`、`hasMtoNotice=True`、`hasSoldBy=False`、`faqCount=6`、`llmCalls=0`；表单三连点仅派发 `1` 次；MTO 状态查询动态渲染 `hold_hours=24` 与 `Declined — Cannot Produce ($0 Charged)` PASS。
- `CA 375x812 ?sv_missing_worker=1`：`scrollWidth=375`、`holdHidden=True`、WhatsApp 按钮 `48px`、FAQ 按钮 `58px` PASS。
- `STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-contact-support-v01`：**PASS**（`OK: gates passed (ag)`）；未做 Shopline 主题合并上传测试。
