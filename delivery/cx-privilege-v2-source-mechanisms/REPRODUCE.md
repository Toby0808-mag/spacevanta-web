# 本地复现

- Privilege：从工作树执行 `node --test --test-reporter=tap verify/cx/privilege-v2/sandbox.test.mjs`。需要 Node 22 的 SQLite 模块，所有测试表均为合成夹具。
- Stage 4-B：将本地 Git 对象 `55e61112174efb39cc8d9a1c59d37b4f1d2c3634` 下的 `workers/catalog`、`workers/bundle`、`workers/shipping-intelligence`、`workers/verify/cx/stage4-b` 归档到临时目录。挂载已安装的 Miniflare 依赖。用候选的两个 Bundle 模块覆盖临时 Bundle，并在归档测试的 Bundle 模块列表登记 `privilege-claim.js`，保留原断言。执行 `node --test --test-reporter=tap workers/verify/cx/stage4-b/sandbox.test.mjs`。
- Shipping 补测：在上述临时测试副本的 Shipping 绑定中加合成金额门槛 `BUNDLE_SEA_PROMO_MIN_USD_MINOR: "100"`，末尾附加 `verify/cx/privilege-v2/shipping-fixture.inc`。以测试名称筛选 `Catalog authorizes|counts companion weight` 执行。正价对照包括三件、三件加礼遇与四件付费。测试运行只使用合成数据。
