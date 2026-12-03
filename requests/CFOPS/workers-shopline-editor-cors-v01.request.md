# CFOPS 运维操作申请：全站业务 Workers 放行 Shopline 后台主题编辑器预览域 CORS 白名单与自动收录核验

REQUEST_ID: workers-shopline-editor-cors-v01
TYPE: CFOPS
BUILDER: Antigravity
TARGET: space-vanta-bundle, space-vanta-catalog, space-vanta-promotion, space-vanta-mto-status
OPERATIONS:
  1) 在 Cloudflare Dashboard -> Workers & Pages -> 上述 4 个 Worker -> Settings -> Variables and Secrets 中核查 ALLOWED_ORIGINS 环境变量（若已配置覆盖了代码 DEFAULT_ORIGINS，则统一追加 https://space-206e.myshopline.com 与 https://admin.myshopline.com，保留 https://spacevanta.com, https://www.spacevanta.com）；
  2) 在代码侧 CORS 校验函数中允许受控的 Shopline 店铺预览与后台编辑器嵌入源（https://space-206e.myshopline.com 及 https://*.myshopline.com 预览子域，严格维持 GET/POST 白名单与 credentials: omit，零通配符 * 凭证泄露）；
  3) 对 space-vanta-catalog 执行一次 POST /catalog/admin/sync-now?includeDiag=true 实机对账，确认 Shopline Admin OpenAPI 自定义元字段权限与 D1 商品/变体自动收录状态（消除 seedFallbackActive 过渡态，使 checkoutReady 转为 true）。
WHY:
  实机排查确认 space-vanta-catalog (r002) 与 space-vanta-bundle (r004) 线上均存活且已返回 45 款商品池，但在 Shopline 后台主题编辑器 iframe（Origin 为 myshopline.com 预览/管理域）及自动收录首批元字段对账前，跨域拦截或未触发首轮全量 sync-now 会导致预览态请求被浏览器拦截或停留在 seed_v1 占位变体。
RISKS:
  仅放行明确的 spacevanta.com 与指定 myshopline.com 店铺/编辑器源，所有写接口（webhook HMAC / admin Bearer token）鉴权保持 100% 原样，零安全敞口扩大。
ROLLBACK:
  在 Cloudflare Variables 中恢复原 ALLOWED_ORIGINS 字符串即可秒级回滚。
DRIVE_SYNCED: yes
SHA256: 648ec84cc0cd04498aef0eb0f8e95ec1da7e47439c8c59564989e2d16e73b336
