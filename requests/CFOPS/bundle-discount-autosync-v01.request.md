# CFOPS 配置与定时任务申请：space-vanta-bundle 自动折扣同步开关与每日对账 Cron

REQUEST_ID: bundle-discount-autosync-v01
TYPE: CFOPS
TARGET: space-vanta-bundle (Cloudflare Worker Triggers, Variables & D1 additive migration 0003)
KV_FIVE_BAN_COMPLIANCE: yes (0 KV namespaces; all discount rule mappings stored in D1)
OPERATIONS:
  1) 复用现有加密 Secrets（无需在仓库写入任何明文）：确认 space-vanta-bundle 已绑定 Space Vanta Bundle 私有应用的 SHOPLINE_ACCESS_TOKEN（具备查询商品、查询/编辑价格规则、编辑折扣权限）及 ADMIN_KEY；
  2) 新增明文控制变量（space-vanta-bundle -> 设置 -> 变量和密钥）：AUTO_DISCOUNT_SYNC_ENABLED="false"（初次上线先保持 false 跑 dryRun 预演，确认无误后翻转为 "true"）、SHOPLINE_STORE_DOMAIN="space-206e.myshopline.com"、SHOPLINE_API_VERSION="v20260901"；
  3) 新增每日自动对账 Cron Trigger（space-vanta-bundle -> 设置 -> 触发事件）：配置 "15 4 * * *"（每日 UTC 04:15，在 space-vanta-catalog 04:00 UTC 全量商品对账完成后 15 分钟自动巡检并自愈 Shopline 四档套组折扣）；
  4) 生产 D1 只增迁移（获批并完成 T07 沙盒验收后由用户执行）：在 space-vanta-bundle-db 执行单行版 0003_bundle_discount_autosync.console.sql（仅新增 bundle_shopline_discounts 与对账日志列，零删改现有表）。
WHY:
  配合 BACKEND 申请 bundle-discount-autosync-v01，使 space-vanta-bundle 能在每日商品池全量同步后自动校准 Shopline 后台折扣规则，并提供 AUTO_DISCOUNT_SYNC_ENABLED 独立灰度/熔断开关。
RISKS:
  1) 若在未验证 SHOPLINE_ACCESS_TOKEN 权限前直接开启 Cron 写入，可能产生失败告警日志——通过默认 AUTO_DISCOUNT_SYNC_ENABLED="false" 先执行 POST /bundle/admin/sync-discounts {"dryRun":true} 验证通过后再翻转开关完全规避；
  2) Cron 时间若早于 catalog 全量同步可能读到昨日池——定于 04:15 UTC 严格错峰在 catalog 04:00 UTC 之后执行。
ROLLBACK:
  1) 将 AUTO_DISCOUNT_SYNC_ENABLED 设为 "false" 并删除 "15 4 * * *" Cron Trigger，1 秒恢复纯只读算价模式；
  2) Cloudflare Deployments 一键回退至 bundle-r002，D1 新增表保留只读不删库。
DRIVE_SYNCED: yes
SHA256: 83605b2c78edd2fa8735a66958b77f5383214bbd40b6e6a79436bf3ee86ac2d9
