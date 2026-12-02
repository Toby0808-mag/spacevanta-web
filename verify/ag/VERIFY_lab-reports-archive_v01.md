# VERIFY · `sv-theme/lab-reports-archive` · `L5@v01` (`ag/theme-lab-reports-v01`)

- **分支：** `ag/theme-lab-reports-v01`（基于 `main@3c6c934`）
- **设计基线：** `design/theme/lab-reports-archive/X/X/L5/v01/L5_lab-reports-archive_v01_施工对齐稿.md`
- **变体策略：** `NO_VARIANT` ｜ **Drive 同步：** `DRIVE_SYNCED: yes`（`sv-theme/lab-reports-archive/X/X/` + `SHA256SUMS.txt`）

## 1. 合规口径与 OS 3.0 落位
- 落位 `web/templates/page.quality-lab-reports.json`、`web/sections/sv-lab-archive-{hero,ledger}/`、`web/public/sv-lab-archive/sv-lab-archive.{css,js}` 与 `web/i18n/`（`sv_lab_archive.*`）。
- 严格执行最新 L4/L5 双修正口径：**源头合作厂商提供第三方资质报告归档核验**（`Supplier Accredited Report on File: #<report_id>`，零“我方送检/自测”、零提送检场合）+ **分支付方式收款主体**（Stripe 卡支付当前由香港非运营实体结算，后续其他支付方式直归广东空间跨境电商物流有限公司，零 `Sold by`）。
- 全页 `0 WebGL · 0 GLB`、零裸 Hex、零 `innerHTML`、低档高信任档案标尺。

## 2. Playwright 双端实测与门禁
- `US 1440x900 #P5-05` 深链：`scrollWidth=1440`, 唯一 H1 精确匹配、`P5-05` 自动高亮并原地展开、`hasSupplierWording=True`、`hasDualPayee=True`、`hasForbidden=False`、`canvasCnt=0`、胶囊最小高度 `44px` PASS。
- `CA 375x812 ?sv_empty_handle=1&sv_missing_worker=1`：`scrollWidth=375`, `caNotice=True`, 首卡自动置顶 `P4-01`, 空 Handle 商品链接隐藏（`prodLinksVis=0`）, `passportHidden=True` PASS。
- `STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-lab-reports-v01`：**PASS**（`OK: gates passed (ag)`）；未做 Shopline 主题合并上传测试。
