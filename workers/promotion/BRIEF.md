# promotion（对外名 Privilege）任务单
来源：你 2026-11-29 的说明 + 基线源码（构建 `2026-10-30.5`）。我没有真实运行过它。

## 你给的定位
Privilege 做 **promotion campaign** 与 **抽奖机制**：注册用户免费抽一次，**必定中奖**，概率取决于中奖商品（奖品权重）；collection 可链接，并能**识别注册用户**。
**阻塞点：无法 open 点击抽奖**（原因你还没查清）。

## 基线源码里已有的（我读到的，未运行）
- 前台走 Shopline App Proxy：`/apps/privilege/*` → `/api/promotion/proxy/*`（member、draw、earn、rewards、reward/claim、reward/carted、earn/checkin、campaign/<id>、ping）。
- 抽奖按 `privilege_prizes.probability_weight` 做加权随机，奖品有库存字段（`stock_total` / `stock_awarded`）；机会账本 `privilege_chance_ledger`；幂等表 `privilege_idempotency`；识别顾客来自代理请求里的顾客 id。
- 管理与测试：`/api/promotion/admin/*`（sync-collection、campaign、collections、prizes、grant-chance、overview、reward-selftest）和 `/api/promotion/test/*`，用 `PROMOTION_TEST_KEY` 保护；`/api/promotion/console` 是管理页。
- 奖励可生成折扣码（含绑定顾客）；有"按价格给权重的建议"，只是提案，不覆盖已配置的概率。

## 任务（每项一个 BACKEND 申请；先排查阻塞）
1. **排查"无法 open 点击抽奖"**：先分层查——① App Proxy 是否在 Shopline 后台配置并签名通过（`ping` → `member` → `draw` 逐步试）；② 顾客是否识别到（登录态与 `logged_in_customer_id`）；③ 是前台点击事件没触发，还是请求被拒；④ 平台是否限制（需要你与 Shopline 核对）。把每一层的结果如实写进验证报告。
2. **前台**：抽奖页的设计由 Gemini 出稿（L1–L5），施工用固定路径规则（模版私有，路径自定；全局资源调用走 `sv-driver`）。
3. **规则核对**：必中 + 权重 + 库存耗尽时的行为（奖品库存为 0 时是否仍"必中"，要不要保底奖）。
4. **安全**：测试/管理路由只用请求头密钥，不放 URL；上线前确认 `PROMOTION_TEST_KEY` 不在前台出现。
5. 品牌词：对外名 Privilege 是否加入不翻译清单，请你确认（见协议 10 §5）。

## 验收
真实账号走通"登录 → 看到机会 → 点击抽奖 → 得奖 → 领奖"；失败时前台静默回退，不影响下单。影响折扣码的改动先小范围实测。
