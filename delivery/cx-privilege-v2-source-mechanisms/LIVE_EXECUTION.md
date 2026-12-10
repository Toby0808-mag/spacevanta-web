# Option A 受控执行回执 · 2026-12-10

## 授权与执行

- GitHub `main` 基线 `5254a454ff41a162966c2314a280ceb7058b0263` 已签署 BACKEND 和 CFOPS 批准。CFOPS 文件实际路径为 `requests/BACKEND/approvals/CF-stage4-b-privilege-v2-live.approval.md`，允许向 `space-vanta-privilege` 执行 0001 和经核验种子，并交付经验证的两个 Worker。
- 通过 Cloudflare D1 Query 向批准单的数据库 ID 提交 0001。Cloudflare 拒绝，HTTP 400 / 7500，消息 `You do not have permission to perform this operation.`。只读核对发现 7 个目标 v2 表均未建立，故没有继续执行依赖 0001 的 0002。
- 现网回读的 Promotion 活跃版本是 `bcd6f5d0-733e-4122-99b1-21bb8e874044`，与批准单所列回滚版本 `23edc12f-a770-4495-9e80-7e44bde29ad7` 不同。Bundle 活跃版本仍为 `1275e7c1-7aca-4f6e-abcf-317cf508255d`，`PROMOTION_V2_LIVE` 已开启。本轮没有切换任何 Worker 版本，live HTTP 验收待经核验的 Worker 上线后执行。
- Promotion 连接名称与生产 TOML 一致。三个 D1 是 `PRIVILEGE_DB`、`CATALOG_DB`、`BUNDLE_DB`，两个服务是 `CATALOG`、`SHIPPING`。保留现网 Secret 与 Bundle Cron。历史码通道仍需单独批准和配置限流绑定，通道缺少限流时关闭。

## SKU 只读核对

- Bundle D1 的活跃 `pool_items` 共 105 条、39 个不同商品。按商品 ID 取排除集合，按商品与变体组合核对补仓池。
- Catalog 商品身份和变体映射来自 `catalog_products`、`catalog_items`、`catalog_market_offers`。候选逐市场核对正克重、真实变体、价格、市场币种与食品门控。US、GB 各仅两款同时通过现有市场库存、结账及活动商品校验。两款均为食品，CA 没有可用非食品组合。
- 两种普通商品被用于替换专用轻样暂缺的情况。S1 S2 均选择明确不在活跃付费池内的真实候选。部分非池内食品在 Catalog 的旧食品字段为 0，种子依据已核验的商品身份按食品处理，限定 US、GB。CA 仅纳入明确是非食品且两项标记均为 0 的器物。
- 0002 含四档权益、四个 S1 候选、三个 S2 候选、US/GB 共用的 3/4/6 套与 CA 的 3/4/6 套。共 33 个槽位起始停用，用于分阶段导入。补偿库存、结账标记和 Shopline 自动礼遇映射齐备后，再按完整蓝图启用。种子重跑保留已启用、已核销和已绑定满赠规则的行。

## 用户执行顺序

在 `space-vanta-privilege` D1 控制台依次执行 ZIP 根目录的 0001、0002。核对 4 档权益、33 个候选槽位及 6 套蓝图后，核对 Catalog 活动状态、库存和结账标记，并确认 Shopline 满赠可以叠加商品折扣。待数据与回滚目标都满足后，按 ZIP 中的 Worker 目录直贴相应 ES 模块，再复验三站 Hub、两个 CORS 预检与抽奖退役回执。
