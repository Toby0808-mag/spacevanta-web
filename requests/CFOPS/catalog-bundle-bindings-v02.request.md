# CFOPS 基础设施绑定与配置申请：space-vanta-catalog & space-vanta-bundle (v02)

REQUEST_ID: catalog-bundle-bindings-v02
TYPE: CFOPS
TARGET: space-vanta-catalog, space-vanta-bundle, web/theme.schema.json, web/theme.config.json
TARGET_SERVICES: space-vanta-catalog, space-vanta-bundle, web/theme.{schema,config}.json
KV_FIVE_BAN_COMPLIANCE: yes (zero price/stock/shipping/idempotency/order in KV)
OPERATIONS:
  1) D1 Databases：在 Cloudflare 控制台创建/绑定 sv_catalog_db（以 DB 绑定至 space-vanta-catalog），并确认/创建 sv_bundle_db（以 DB 绑定至 space-vanta-bundle，仅在用户部署阶段于生产执行迁移脚本，开发期严格仅使用本地 T07 隔离 D1）；
  2) Cron Triggers（space-vanta-catalog）：配置 "*/15 * * * *"（Shopline 元字段增量同步）与 "0 4 * * *"（每日 04:00 UTC 全量对账）；
  3) Service Bindings（space-vanta-bundle）：新增内部绑定 CATALOG -> space-vanta-catalog、SHIPPING -> space-vanta-shipping-intelligence（只读调用 /quote 与 /markets），预留可选绑定 PROMOTION -> space-vanta-promotion（默认环境变量 PROMOTION_V2_LIVE="false"，Promotion 分支正式上线前不切流）；
  4) Secrets（由用户通过 wrangler secret put 或 Cloudflare 控制台注入，仓库零明文）：SHOPLINE_STORE_DOMAIN、SHOPLINE_ADMIN_ACCESS_TOKEN、SHOPLINE_WEBHOOK_SECRET、ADMIN_SYNC_TOKEN、PRIV_TOKEN_SIGNING_SECRET；
  5) Storefront Theme Endpoint Setting：在 web/theme.schema.json、web/theme.config.json、web/components/sv-dna-body.html 及全语种 schema 词表中新增 sv_endpoint_catalog（生产未切流前保持空串默认值，零影响现网）。
WHY:
  支撑 L5_worker_catalog_v01.md 与 L5_worker_bundle_v02.md 的零固定池双 Worker 联动架构，通过 Cloudflare 内部 Service Binding 实现毫秒级安全通信（外部公网访问 /internal/* 一律返回 403），并严格落实 KV 五禁与只读查询 shipping-intelligence 纪律。
RISKS:
  1) Service Binding 名称（CATALOG / SHIPPING / PROMOTION）若与 wrangler.toml 不一致会导致运行时降级或 503；DEPLOY.md 将列出逐项精确绑定名与 /health 自检步骤；
  2) 若在 sv_catalog_db 种子/迁移完成前提前填入非空 sv_endpoint_catalog 可能导致前台读取空池——严格遵循「先建库迁移与 /health 验通，最后切主题配置」的发布顺序。
ROLLBACK:
  1) 将主题设置 sv_endpoint_catalog 恢复为空串（立即回退 CatalogFeedAdapter 本地种子）；
  2) 移除 space-vanta-bundle 新增的 CATALOG/PROMOTION 绑定并回退至上一线上 Worker 版本；
  3) 停用 space-vanta-catalog 的两条 Cron Triggers，保留 D1 数据只读不删库以便复盘。
DRIVE_SYNCED: yes
SHA256: 20b02ca3b179efd539bf6bb5eb88573fd52ec74663f52d568991100fbcb30429
