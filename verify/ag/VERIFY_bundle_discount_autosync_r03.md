# T07 本地隔离沙盒实测报告：`catalog-r002` 增量元字段/滚动游标 & `bundle-r003` D1 驱动自动建码与购买事件智能判档

- **施工分支**：`ag/bundle-discount-autosync-v01`（基线分支：`ag/workers-catalog-bundle-v02`）
- **日期**：2026-12-03
- **关联申请单（PR #84）**：
  - `requests/BACKEND/bundle-discount-autosync-v01.request.md`
  - `requests/BACKEND/catalog-metafield-autosync-v02.request.md`
  - `requests/CFOPS/bundle-discount-autosync-v01.request.md`
- **沙盒工具与环境（T07）**：
  - `wrangler 4.170.0`（`d1 execute --local` 隔离持久化目录 + `wrangler dev --local` 真实 `workerd` 运行时）
  - 三 Worker 本地真实 Service Binding：`space-vanta-catalog` (`catalog-r002`, Schema `0003`)、`space-vanta-bundle` (`bundle-r003`, Schema `0003`)、只读 `space-vanta-shipping-intelligence`（零改动）
  - 本地 Mock Shopline Admin OpenAPI `v20260901` 服务器（模拟 40 款商品 + 35 手动分类 + 3 智能分类、正/负折扣值校验、`422` 半程故障注入与后台误删规则漂移）
  - **零连接生产 D1、零写入生产 Shopline 店铺、零 KV 绑定、零触碰 `protected-data.json` 与 `Checkout`**
- **最终结论**：**20/20 PASS**（`V-WK-01 .. V-WK-12` 回归 12/12 PASS + `V-AD-01 .. V-AD-08` 新增 8/8 PASS + `catalog_unit.mjs` PASS）

---

## 一、 首轮发现项与如实修复记录

1. **沙盒跨阶段 Service Binding 注册表清理**：
   - 现象：同一脚本连续执行 Phase 1 与 Phase 2 时，`SIGKILL` 终止上一轮 `wrangler dev` 后 `~/.config/.wrangler/registry/space-vanta-catalog` 残留旧 `debugPortAddress`，导致下一轮 `space-vanta-bundle` 启动时 `catalogReady: false`。
   - 修复：沙盒编排器改用 CLI `--var KEY:VALUE` 注入隔离密钥（不在仓库目录落 `.dev.vars`），并在阶段切换时清理 `~/.config/.wrangler/registry/` 与 `.wrangler/`。
2. **首轮 `V-AD-05` 测试断言字段名校准（首跑 7/8 PASS，1 FAIL）**：
   - 现象：`V-AD-01..04` 与 `V-AD-06..08` 一次通过，`V-AD-05` 报 `c6.json.shippingContext.freeShippingUnlocked` 为 `undefined`。
   - 根因：`workers/bundle/src/ports/shippingPort.js` 严格遵循 `L5_worker_bundle_v02.md` §4 输出权威字段 `seaFreeQualified: true`，测试脚本误写别名 `freeShippingUnlocked`。
   - 修复：Worker 源码零改动，将 `sandbox_discount_autosync_r03.mjs` 对齐为 `c6.json.shippingContext.seaFreeQualified === true`；复跑全量 20 项用例一次全绿。

---

## 二、 新增自动建码与购买事件判档 8 项实测矩阵（`V-AD-01 .. V-AD-08`）

| 用例编号 | 测试场景 | 结果 | 耗时 | 实测关键证据 |
| :--- | :--- | :---: | ---: | :--- |
| **V-AD-01** | 增量元字段字典、滚动游标分批拉取与智能分类并集诊断 | **PASS** | 4771 ms | `POST /catalog/admin/ensure-metafield-definitions` (`dryRun:true`) 完整返回 21 项定义且 `access.admin === "NONE"`；跨 40 款商品 + 38 个手动/智能分类分批拉取，单轮元字段子请求严格 `<= 32`，第 38 号智能分类 `scene-smart-tea-bar` 成功入库（`discountMode: "scene_standalone_only"`），`P4-LTD-01` 准确识别 `discountEligible: false`。 |
| **V-AD-02** | `dryRun` 只读预演与非参折单品自动剔除白名单 | **PASS** | 45 ms | `POST /bundle/admin/sync-discounts {"dryRun":true}` 对 Shopline 产生 **0 次写入**；精确选出 5 款 `discountEligible=true` 商品，自动将 `P4-LTD-01` (`id: 9006`) 排除在 4 档 `PriceRule.entitled_product_ids` 之外。 |
| **V-AD-03** | Shopline 后台自动建码、负号百分比自适应重试与半程失败回滚 | **PASS** | 230 ms | 开启 `requireNegativeValue: true` + 注入 `SV-ROUTINE-8` 首次建码 `422` 故障：Worker 自动从 `"5"` 重试切换为 `"-5/-8/-10"`（`valueStyle: "negative"`），且在 `SV-ROUTINE-8` 折扣码失败时立即 `DELETE` 孤儿 `PriceRule`（Mock 规则数严格为 `3` 零残留）；再次重跑幂等收敛至 `unchanged: 3, created: 1`（4 档全 `live`）。 |
| **V-AD-04** | 后台误删规则与新商品入池哈希漂移自动自愈 | **PASS** | 367 ms | 模拟后台误删 `SV-ROUTINE-10` 并同步第 6 款新合格商品 `P3-02` (`id: 9007`)：`entitledHash` 变化触发 4 档规则全量重建自愈（`entitledProductCount: 6, healed: 4`）；紧接二次调用返回 `unchanged: 4` 严格幂等。 |
| **V-AD-05** | 用户购物车事件实时判档（2/3/4/6 件阶梯与非参折隔离） | **PASS** | 152 ms | `POST /bundle/match-cart`：2 件返回 `clearDiscountCode: true`；2 件合格 + 1 件 `P4-LTD-01` 仍判 `eligiblePaidUnits: 2` 不触发折扣；3 件命中 `SV-ROUTINE-5` (`5%`, `/discount/SV-ROUTINE-5?redirect=%2Fcheckout`)；4 件命中 `SV-ROUTINE-8` (`8%`)；6 件命中 `SV-ROUTINE-10` (`10%`) 且折前 `$82` 解锁美区免邮 `seaFreeQualified: true`。 |
| **V-AD-06** | 会员 5+1 试吃直享 `10%` 与删减件数自动剥离试吃防套利 | **PASS** | 112 ms | 持有效会员凭证 `5 付费 + 1 试吃` 命中 `SV-ROUTINE-10-PRIV` (`10%`)；车内删减至 `4 付费 + 1 试吃` 立即返回 `cartMutations.stripTastingRequired: true`（定位 `["line_priv_6"]`）并降回 `SV-ROUTINE-8` (`8%`)；未登录访客传 `5 付费 + 1 试吃` 同样强制剥离试吃并维持 `8%`。 |
| **V-AD-07** | 同款限购 `maxPerSku<=2` 拦截、场景独立拆买模式与 `/bundle/evaluate` 闭环 | **PASS** | 144 ms | 同款 `3` 件触发 `guardrailBlocked: true` 与清码；`scene-smart-tea-bar` (`scene_standalone_only`) 在独立场景态保持 `0%` 不叠码；`/bundle/evaluate` 3 件实单就绪槽位直接返回 `cartPlan.autoApplyDiscountCode: "SV-ROUTINE-5"`。 |
| **V-AD-08** | 一键撤回回滚 `retireAll` 清理 Shopline 规则与安全退化 | **PASS** | 121 ms | `POST /bundle/admin/sync-discounts {"retireAll":true,"dryRun":false}` 一次性删除 Shopline 全部 4 条规则（`retiredCount: 4`，Mock 剩余 `0` 条）；撤回后调 `/bundle/match-cart` 平滑退化为 `shoplineRuleLive: false, checkoutRedirectPath: "/checkout"` 零报错。 |

---

## 三、 原 L5 全量 12 项回归矩阵（`V-WK-01 .. V-WK-12`）

在同一轮单命令执行中，`V-WK-01 .. V-WK-12` 全部 **12/12 PASS**（总耗时 ~2.04s）：
- `V-WK-01` (260ms) / `V-WK-02` (204ms) / `V-WK-03` (135ms) / `V-WK-04` (388ms) / `V-WK-05` (76ms) / `V-WK-06` (37ms) / `V-WK-07` (137ms) / `V-WK-08` (42ms) / `V-WK-09` (107ms) / `V-WK-10` (214ms) / `V-WK-11` (244ms) / `V-WK-12` (200ms)。
- 静态红线复查：`protected-data.json`、`workers/shipping-intelligence/*`、`checkout*` 改动均为 `0`；KV 命名空间绑定为 `0`。
