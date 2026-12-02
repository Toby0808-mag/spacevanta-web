# VERIFY · `sv-theme/ddp-shipping-guarantee` · `L5@v01` (`ag/theme-ddp-guarantee-v01`)

- **分支：** `ag/theme-ddp-guarantee-v01`（基于 `main@3c6c934`）
- **设计基线：** `design/theme/ddp-shipping-guarantee/X/X/L5/v01/L5_ddp-shipping-guarantee_v01_施工对齐稿.md`
- **变体策略：** `NO_VARIANT` ｜ **Drive 同步：** `DRIVE_SYNCED: yes`（`sv-theme/ddp-shipping-guarantee/X/X/` + `SHA256SUMS.txt`）

## 1. 受保护只读纪律与修正口径核对
- 落位 `web/templates/page.shipping-ddp-guarantee.json`、`web/sections/sv-ddp-policy-matrix/`、`web/sections/sv-hasslefree-guarantee/`、`web/public/sv-ddp-guarantee/sv-ddp-guarantee.{css,js}` 与 `web/i18n/`（`sv_ddp_guarantee.*`）。
- 零硬编码运费/门槛金额，只读消费 `workers/shipping-intelligence`（缺字段整行 `[hidden]`，零裸 `{{`）；US / UK / CA 按 URL 路由自动锚定对应 Tab；折前原价小计判定免邮；M3 第三栏锁死 MTO `$0` 72h 可行性评估非自动承诺红线；M4 Step 02 对齐东莞仓装箱留底与归档源头批次单证、Step 03 对齐分通道原路退款口径；`10 §4` 手工法律条款富文本槽锁 `translate="no" class="notranslate"`；内置 `FAQPage` JSON-LD。

## 2. Playwright 双端实测与门禁
- US/GB `1440x900`、CA `375x812` 及 `?sv_missing_worker=1&sv_motion=off`：`scrollWidth=1440/375`、唯一 H1 精确匹配、三站自动锚定对应 Tab（`us`/`gb`/`ca`）、`hasStep2=True`、`hasStep3Dual=True`、`hasMtoNonCommit=True`、`hasRaw=False`、`hasSoldBy=False`、Tab 高度 `44px`、缺失字段 `dynRowsVis=0` PASS。
- `STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/theme-ddp-guarantee-v01`：**PASS**（`OK: gates passed (ag)`）；零触碰 `protected-data.json` 与 `Checkout`；未做 Shopline 主题合并上传测试。
