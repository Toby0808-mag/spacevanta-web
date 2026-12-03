# BACKEND 施工申请：workers/bundle (v02 -> r003) D1 驱动自动建码与购买事件智能判档机制

REQUEST_ID: bundle-discount-autosync-v01
TYPE: BACKEND
KIND: MECHANISM
BUILDER: Antigravity
TARGET: workers/bundle (bundle-r003: D1-driven Shopline PriceRule/DiscountCode auto-provisioning & purchase event tier matching), contracts/ENDPOINTS.md, workers/REGISTRY.md
PROTECTED_DATA_TOUCHED: no (workers/shipping-intelligence/* & protected-data.json 100% untouched)
CHECKOUT_TOUCHED: no (Shopline native PriceRule/DiscountCode executor only; Checkout code/layout/DOM 0 edits)
KV_FIVE_BAN_COMPLIANCE: yes (0 KV bindings; 100% D1 transactional SSOT)
SANDBOX_TOOL: T07 (wrangler dev --local + isolated local D1 + mock Shopline PriceRule/DiscountCode API server, zero prod D1/Shopline write during dev)
REASON:
  基于现网 catalog-r001 与 bundle-r002 实机跑测通过，补齐 Bundle 折扣体系的「D1 规则驱动 -> Shopline 后台自动创建/自愈折扣规则 -> 用户凑箱/加购事件实时自动判档核销」全闭环自动化机制（无需人工在 Shopline 后台逐条手建和维护折扣码）：
  1) D1 折扣体系账本（0003_bundle_discount_autosync.sql，只增不改）：新建 bundle_shopline_discounts 表，与 bundle_tier_rules（Plan 1-A 四档：3件 5% SV-ROUTINE-5、4-5件 8% SV-ROUTINE-8、6件 10% SV-ROUTINE-10、会员 5件付费+1试吃 10% SV-ROUTINE-10-PRIV）1:1 映射，持久化记录 shopline_price_rule_id、discount_code_id、适用商品池哈希 entitled_hash、状态（live/pending/failed/retired）与对账流水。
  2) Shopline 后台自动建码与漂移自愈引擎：复用已授权编辑价格规则与折扣权限的 Space Vanta Bundle 私有应用凭证（SHOPLINE_ACCESS_TOKEN），从 env.CATALOG 拉取活跃 checkoutReady 商品 ID 集，调用 Shopline Admin OpenAPI v20260901（POST/GET/DELETE /sales/price_rules.json 与 /discount_codes.json，沿用基线 010K 已实测验证的正负号自适应与半程失败自动回滚）幂等创建及巡检修复四档折扣规则；提供请求头鉴权路由 POST /bundle/admin/sync-discounts（支持 dryRun 预演与 force 重建）及只读状态路由 GET /bundle/admin/discounts-status，并支持每日 Cron 自动对账。
  3) 用户购买事件实时判档与自动带码核销：在 POST /bundle/evaluate 及轻量车态判档路由 POST /bundle/match-cart 中，实时校验购物车内有效池商品件数、跨池上限、忌口与第 6 格试吃资格，自动判定唯一命中的 live 折扣档位（付费件数 <3 自动清空折扣码；付费件数 <5 自动剥离 $0 试吃行并降回对应档位防套利），在 cartPlan 返回已确认在线的 autoApplyDiscountCode 与原生免改码应用路径（/discount/{code}?redirect=/checkout），由 Shopline 原生结算引擎完成减价。
BENEFITS:
  1) 彻底消除人工在 Shopline 后台手动建码导致的门槛/比例配错、漏挂新入池商品或误删失效风险，D1 改规则或 Catalog 上新后后台折扣自动对齐；
  2) 避免「每次用户点击结账临时现建一次性码」引发的结账延迟、Shopline 429 限流与后台垃圾折扣码堆积，兼顾毫秒级前台判档响应与原生结算防篡改；
  3) 严守 Checkout 零侵入、KV 五禁与受保护数据只读红线，支持 dryRun 只读预演与一键开关降级。
RISKS:
  1) Shopline OpenAPI 不同店铺版本对 percentage value 正负号（"5" vs "-5"）及同名 code 冲突校验存在差异——沿用基线已实机验证的正负号双试与半程自动 DELETE 回滚机制，并在 T07 沙盒覆盖 200/409/422/500 全分支测试；
  2) 当过渡期 Catalog 仍含尚未关联真实 shopline_product_id 的种子商品时，若强行限定空 entitled_product_ids 会导致建码报错——引擎将在 checkoutReady 真实商品集非空时精确绑定 entitled_product_ids，为空且处于过渡预演时仅允许 dryRun 或按开关策略安全跳过并告警；
  3) 涉及优惠金额路径，按协议 14 §4-4 上线开启前先跑 dryRun:true，再在 US 真实试单 1 单核验减价与折前免邮无误后全量放开。
ROLLBACK:
  1) 秒级开关回退：将 space-vanta-bundle 环境变量 AUTO_DISCOUNT_SYNC_ENABLED 设为 "false"，立即停止一切向 Shopline 写 PriceRule/DiscountCode 的同步动作，前台评估退回纯静态码名输出；
  2) 规则级清理回退：调用 POST /bundle/admin/sync-discounts {"retireAll": true} 可按 D1 记录的 price_rule_id 精确撤回自动创建的规则而不触碰人工自建折扣；
  3) 版本级一键回退：在 Cloudflare Deployments 一键回滚至 bundle-r002（新增表 bundle_shopline_discounts 与既有表完全隔离，零数据破坏）。
DRIVE_SYNCED: yes
SHA256: 0b7148f4fa633c77ed94d5ae6d5ad05d98b62d665ccf76cea31d8590c3ac26a3
