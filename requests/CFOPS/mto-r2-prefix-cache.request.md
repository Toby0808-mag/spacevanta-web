# CFOPS 申请：MTO R2 V1-C 前缀缓存与 CORS 规则

TARGET: R2 bucket `sv-models` (`https://assets.spacevanta.com/`) 路径 `sv-model/assets/mto/*` 与 `sv-model/product/mto/*`
OPERATIONS:
1. 上传 V1-C 正式 R2 包 `r2_upload_mto_v1c_sv-model.zip` 至 R2 `sv-models` 桶根（落位 `sv-model/assets/mto/MODEL_MANIFEST.json`、`SV_MOTHER_MTO_v01.glb`、`SV_MP_MTO_STAGE_V1C_v01*.glb` 与 `sv-model/product/mto/SV_MTO_PROD_01..04_v01*.glb`）。
2. 为 `assets.spacevanta.com/sv-model/assets/mto/*.glb` 与 `assets.spacevanta.com/sv-model/product/mto/*.glb` 配置 Cloudflare Cache Rule（Edge Cache TTL + `Cache-Control: public, max-age=31536000, immutable`）与 CORS（允许 `https://spacevanta.com` / `https://*.spacevanta.com` GET/HEAD）。
3. `MODEL_MANIFEST.json` 配置 `Cache-Control: public, max-age=300, stale-while-revalidate=60`。
4. 迁移窗口期保留旧 `m/` 前缀只读，待全链路 200 验真后再另行申请下线。
WHY: 按《12_模型资产与全局驱动层协议_v1.0》§3 部署 V1-C 正式 R2 资产路径并启用 Immutable Cache。
RISKS: 若未配置 Cache Rule 或 CORS，浏览器 `GLTFLoader` 加载新路径将回源或跨域失败。
ROLLBACK: 保留旧 `m/` 前缀不删；若新前缀异常可将 `links/LINKS.md` 临时回指或禁用新 Cache Rule。
DRIVE_SYNCED: yes
SHA256: b3f0c8e2e6c0d3b62e1e0f10d8622f5f2e914393b2194f1583b801ec0fd269cf
