# VERIFY · `sv-theme/legal-entity-disclosure` · `L5@v01` (`ag/theme-legal-disclosure-v01`)

- **分支：** `ag/theme-legal-disclosure-v01`（基于 `main@3c6c934`）
- **设计基线：** `design/theme/legal-entity-disclosure/X/X/L5/v01/L5_legal-entity-disclosure_v01_施工对齐稿.md`
- **变体策略：** `NO_VARIANT` ｜ **Drive 同步：** `DRIVE_SYNCED: yes`（`sv-theme/legal-entity-disclosure/X/X/` + `SHA256SUMS.txt`）

## 1. 纯 `r1` 法律披露与双通道收款核对
- 落位 `web/templates/page.legal-entity-disclosure.json`、`web/sections/sv-legal-entity-dossier/sv-legal-entity-dossier.html`、`web/public/sv-legal-entity/sv-legal-entity.{css,js}` 与 `web/i18n/`（`sv_legal_entity.*`）。
- 首屏零折叠双栏精准切割：**唯一直接运营主体**（`Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.` / USCC `91441900MAD1567G0A` / 东莞南城实址，核验源头商检测单证）vs **分通道收款主体**（当前 Credit/Debit Card via Stripe 经香港非运营实体 `CHINA SHIPPING GROUPS LIMITED` BRN `71506605` 结算，后续新增支付方式直归广东空间跨境电商物流有限公司；零 `Sold by`）。
- 暴露 `operator_address_en`、`additional_direct_payments_enabled`、`manual_legal_clauses`（`10 §4` 锁 `translate="no" class="notranslate"`）与可选 `license_doc_url`；内置 `Organization` + `AboutPage` JSON-LD。

## 2. Playwright 双端实测与门禁
- `1440x900` & `375x812`：`scrollWidth=1440/375`、唯一 H1 精确匹配、`hasUscc=True`、`hasBrn=True`、`hasDualPayee=True`、`hasSupplierLab=True`、`hasSoldBy=False`、`hasRaw=False`、`canvasCnt=0`、`Copy Code` 按钮高度 `44px`、零 JS 报错 PASS。
- `STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-legal-disclosure-v01`：**PASS**（`OK: gates passed (ag)`）；未做 Shopline 主题合并上传测试。
