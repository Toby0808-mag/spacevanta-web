# CFOPS 基础设施绑定与配置申请：space-vanta-promotion (Privilege v02) & space-vanta-bundle 联调激活

REQUEST_ID: promotion-d1-and-bindings-v02
TYPE: CFOPS
TARGET: space-vanta-promotion, space-vanta-bundle
TARGET_SERVICES: space-vanta-promotion, space-vanta-bundle
KV_FIVE_BAN_COMPLIANCE: yes
OPERATIONS:
  1) D1 Database：在 Cloudflare 控制台创建/绑定 sv_promotion_db（以 DB 绑定至 space-vanta-promotion，开发沙盒期严禁触碰生产库）；
  2) Service Bindings（space-vanta-promotion）：配置内部绑定 CATALOG -> space-vanta-catalog、SHIPPING -> space-vanta-shipping-intelligence（只读）；
  3) Service Binding 激活（space-vanta-bundle）：绑定 PROMOTION -> space-vanta-promotion（默认维持 PROMOTION_V2_LIVE="false"，待三 Worker 沙盒与预发验通后再切换为 "true"）；
  4) Secrets（由用户通过 wrangler secret put 或控制台注入，仓库零明文）：SHOPLINE_CUSTOMER_HMAC_SECRET、SHOPLINE_WEBHOOK_SECRET、PRIV_TOKEN_SIGNING_SECRET；
  5) Shopline Webhooks：登记 orders/paid -> /privilege/webhook/orders-paid、orders/cancelled -> /privilege/webhook/orders-cancelled、customers/create -> /privilege/webhook/customers-create。
WHY:
  支撑 L5_worker_promotion_v02.md 三大源机制与双阶跨境货运特权，并通过 Cloudflare 内部 Service Binding 将 catalog / bundle / promotion / shipping-intelligence 安全串接（公网 /internal/* 一律返回 403，零 KV 交易数据）。
RISKS:
  1) 若 PRIV_TOKEN_SIGNING_SECRET 在 space-vanta-bundle 与 space-vanta-promotion 两端不一致，将导致跨 Worker 会员令牌验签退化为 PREVIEW_GUEST——DEPLOY.md 已明确两处须注入相同密钥并在 /health 及预发实测核对。
ROLLBACK:
  1) 将 space-vanta-bundle 环境变量 PROMOTION_V2_LIVE 恢复为 "false" 立即切断外部调用；
  2) 移除 space-vanta-promotion 新增绑定并回滚至原线上版本，保留 sv_promotion_db 只读不删库。
DRIVE_SYNCED: yes
SHA256: 6da584fde3e14c4cd10839fce75e4de122249429730261a68ee903a5f7937ea2
