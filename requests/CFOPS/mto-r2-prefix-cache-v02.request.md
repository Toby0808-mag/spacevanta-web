# MTO L5@v02 R2 规范键前缀对象部署与 Immutable 缓存规则扩展申请（CFOPS）

TARGET: Cloudflare R2 存储桶 sv-models（自定义域 https://assets.spacevanta.com/）与缓存规则 "SV Models R2 Immutable Cache"
OPERATIONS:
  1) 保留 R2 桶内既有 m/*、assets/mto/*v01*、product/mto/*v01* 全部历史对象不动，确保线上页面与封存 L5@v01 零断链；
  2) 待 L5@v02 模型通过三层技术闸后，上传 SV_MOTHER_MTO_v01.glb、SV_MP_MTO_STAGE_V1C_v02[_lod1|_lod2].glb、SV_MTO_PROD_01..04_v02[_lod1|_lod2].glb 及最新 MODEL_MANIFEST.json 至 R2 规范前缀（sv-model/assets/mto/、sv-model/product/mto/，并同步对齐当前自定义域根映射 assets/mto/、product/mto/）；
  3) 在 Cloudflare 控制台 Caching -> Cache Rules 中更新 "SV Models R2 Immutable Cache" 匹配表达式：在原 https://assets.spacevanta.com/m/* 基础上并入 /assets/*、/product/*、/sv-model/*、/sv-driver/* 下带版本后缀的不可变二进制静态资产（.glb/.webp/.png/.ktx2 启用 Edge Cache + Browser Cache Immutable），并将可变清单 MODEL_MANIFEST.json 排除出超长 Immutable（设为短 TTL 300s 或 revalidate）；
  4) 执行 curl -sI 实测核验新键返回 HTTP/2 200、CORS 放行 https://spacevanta.com 与 *.myshopline.com、且二次请求 cf-cache-status 命中 HIT（消除当前实测 v01 资产 cf-cache-status: DYNAMIC 未命中缓存问题）。
WHY: 严格遵循 L5_mto_A_v02_手册.md §2.1 与协议 12 §3 迁移纪律；本次开工前实测发现 https://assets.spacevanta.com/assets/mto/SV_MP_MTO_STAGE_V1C_v01.glb 的 cf-cache-status 为 DYNAMIC（原缓存规则仅匹配 /m/*），且 SV_MOTHER_MTO_v01.glb 尚未落桶（404），须在切换 v02 前获批并完成缓存规则与对象就位。
RISKS: 若将不带版本号的 MODEL_MANIFEST.json 一并套用长周期 Immutable 缓存，后续模型迭代更新清单时可能产生边缘缓存滞后；通过表达式按扩展名精确仅对 .glb/.webp/.png/.ktx2 施加 Immutable 可完全规避。
ROLLBACK: 1) Cloudflare Cache Rules 一键还原至仅匹配 /m/* 的原表达式并对受影响前缀执行 Purge by Prefix；2) 前台 sv-driver-hub.js 与 MODEL_MANIFEST.json 秒级回指仍在桶内保留的 SV_MP_MTO_STAGE_V1C_v01.glb 与 SV_MTO_PROD_01..04_v01.glb。
DRIVE_SYNCED: yes
SHA256: 478cce4aeae4b48a1d4ecc131b3cd1981d35614989d0a76a101f9ff049635295
