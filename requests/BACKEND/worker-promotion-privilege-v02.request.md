# BACKEND 施工申请：workers/promotion (Privilege v02) 三源机制与双阶货运引擎及与 workers/bundle 联调对齐

REQUEST_ID: worker-promotion-privilege-v02
TYPE: BACKEND
KIND: MECHANISM
BUILDER: Antigravity
TARGET: workers/promotion (v02 three source primitives + 2-level freight perks), workers/bundle (PROMOTION_V2_LIVE binding alignment), contracts/ENDPOINTS.md, workers/REGISTRY.md
TARGET_WORKERS: workers/promotion (v02 three source primitives + 2-level freight perks), workers/bundle (flip PROMOTION_V2_LIVE binding integration test)
CONTRACTS_TOUCHED: contracts/ENDPOINTS.md, workers/REGISTRY.md, links/LINKS.md
PROTECTED_DATA_TOUCHED: no (workers/shipping-intelligence/src/ & protected-data.json 100% read-only)
CHECKOUT_TOUCHED: no
SANDBOX_TOOL: T07 (wrangler dev --local + isolated local D1 sv_promotion_db, zero prod D1 write)
REASON:
  严格对齐 L5_worker_promotion_v02.md（SHA256: 0feda43edab33750ebf82981b0af6c9c86e963575fd8a477bde0f67ad66289f7）与 ENDPOINTS_PATCH_promotion_privilege_v02.md：
  1) 现网基线 workers/promotion（2026-10-30.5）经核验缺失 CORS 放行（预检 405）、/api/promotion/proxy/earn/checkin 强制要求 App Proxy 签名阻塞首页访客留资，且为已退役的转盘抽奖模型；
  2) 升级为三大底层源机制原语 + 参数化裂变引擎：建立 D1 sv_promotion_db 四表（privilege_programs / privilege_member_wallets / privilege_redemption_ledger / privilege_email_leads），落地 PM-01（未注册 Only Preview + 注册 3 席 5+1 试吃升享 10%）、PM-02 双阶货运（Level 1 分 Sea/Air 降低免运折前门槛；Level 2 如有快线自动排入快线排序且差价 SV 全额承担 $0）、PM-03（实付 3 章自动续发新一季席位 + 微缓冲现货锁席）；
  3) 实现 Shopline 顾客登录 HMAC 验签、首页 home-privilege-faq 留资同邮箱自动归并、orders/paid 原子扣次与快线打标、orders/cancelled 全额退单回滚，并打通 workers/bundle v02 的 PromotionEntitlementPort（三 Worker 联调实机沙盒验通后再批量审批合入）。
BENEFITS:
  1) 彻底淘汰旧转盘模型并修复首页留资 CORS/鉴权阻塞，统一全站 Privilege 权益唯一真源；
  2) 所有机制参数存 D1 privilege_programs，后续裂变与市场调参零改代码热生效；
  3) 严守四大红线：零制造承诺、KV 五禁、shipping-intelligence 只读零修改、Checkout 零触碰。
RISKS:
  1) 与 workers/bundle 跨 Worker 契约需同步对齐（/internal/privilege/seat?customer_id=...&market=... 与 /internal/privilege/validate-bundle），本轮先在 T07 本地四 Worker 沙盒（catalog + bundle + promotion + 只读 shipping-intelligence）跑通 V-PR-01..12 与 V-WK-01..12 全量联调后再统一提审合入；
  2) 线上发布前须由用户按 CFOPS 与 DEPLOY.md 注入全部 HMAC/Webhook 密钥并先在 US 试单核验。
ROLLBACK:
  1) workers/bundle 保持 PROMOTION_V2_LIVE="false" 开关，一行配置即可随时隔离外部 Promotion 绑定退回本地安全降级态；
  2) space-vanta-promotion 可在 Cloudflare Deployments 一键回滚至上一版本，D1 新建四表与历史表互不破坏。
DRIVE_SYNCED: yes
SHA256: 0feda43edab33750ebf82981b0af6c9c86e963575fd8a477bde0f67ad66289f7
