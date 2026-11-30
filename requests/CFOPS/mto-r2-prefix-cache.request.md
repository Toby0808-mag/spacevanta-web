# CFOPS 申请：MTO / Bundle / 商品模型 R2 前缀统一与 Immutable Cache 规则

TARGET: R2 bucket `sv-models` (`https://assets.spacevanta.com/`) 路径 `sv-model/assets/mto/*`、`sv-model/assets/bundle/*` 与 `sv-model/product/*/*`
OPERATIONS:
1. 上传 MTO 新路径包 `r2_upload_mto_sv-model.zip` 至 R2 `sv-models` 根目录（落位 `sv-model/assets/mto/` 与 `sv-model/product/mto-sku-01..05/`）。
2. 上传 Bundle 与商品模型迁移包 `r2_upload_bundle_and_products_sv-model.zip` 至 R2 `sv-models` 根目录（落位 `sv-model/assets/bundle/` 与 `sv-model/product/sv-mp-sku-01..09/`）。
3. 为 `assets.spacevanta.com/sv-model/assets/*/*.glb` 与 `assets.spacevanta.com/sv-model/product/*/*.glb` 配置 Cloudflare Cache Rule（Edge Cache TTL + `Cache-Control: public, max-age=31536000, immutable`）与 CORS（允许 `https://spacevanta.com` / `https://*.spacevanta.com` GET/HEAD）。
4. `MODEL_MANIFEST.json` 配置 `Cache-Control: public, max-age=300, stale-while-revalidate=60`。
5. 迁移窗口期保留旧 `m/` 前缀只读，待全链路 200 验真后再另行申请下线旧 `m/`。
WHY: 按《12_模型资产与全局驱动层协议_v1.0》§3 消除旧 `m/` 前缀分裂，统一 MTO、Bundle 与商品模型 R2 路径并保持 Immutable Cache。
RISKS: 若未配置新前缀 Cache Rule 或 CORS，浏览器 `GLTFLoader` 加载新路径将回源或跨域失败；迁移未完成前若删除旧 `m/` 会影响现役页面。
ROLLBACK: 保留旧 `m/` 前缀不删；若新前缀异常可将 `links/LINKS.md` 临时回指旧前缀或禁用新 Cache Rule。
DRIVE_SYNCED: yes
SHA256: cfcd2e8a6b957a8413405743a4fa15641c92489d08b7c334d95bc5236728b8f5
