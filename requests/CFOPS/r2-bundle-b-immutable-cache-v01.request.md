# Cloudflare R2 sv-models 新键前缀 Immutable 缓存规则与基址切换申请（模块 0 · 协议 12 §3）

TARGET: Cloudflare R2 存储桶 `sv-models`（自定义域 `https://assets.spacevanta.com/`）缓存规则与 Shopline 主题设置 `sv_models_base`
OPERATIONS:
  1) 资产双写就位（保留旧 `/m/*` 完全不动）：将序列 B 正式资产包（`Bundle_MOTHER.glb`、`Child_Tray_B` 三级 LOD、45 款 `SV_MPROTO_*_lod2.glb`、5 张 `T1-A` Cold WebP、45 张俯视 `Cold P2` WebP、各层 `MODEL_MANIFEST.json`）及 `sv-driver/` 环境预设按 `sv-model/assets/bundle/*`、`sv-model/product/*`、`sv-driver/*` 键前缀上传至 R2 桶 `sv-models`（绝不删除或覆盖现有 `/m/*` 对象）
  2) 新增/扩展 Cloudflare Cache Rule：在 `spacevanta.com` 域名的 Cloudflare 控制台 -> Caching -> Cache Rules 中，参照现有 `"SV Models R2 Immutable Cache"`（当前仅匹配 `https://assets.spacevanta.com/m/*`）新建或扩展匹配表达式 `(http.host eq "assets.spacevanta.com" and (starts_with(http.request.uri.path, "/sv-model/") or starts_with(http.request.uri.path, "/sv-driver/") or starts_with(http.request.uri.path, "/assets/") or starts_with(http.request.uri.path, "/product/")))`，设置 Cache eligibility = Eligible for cache、Edge TTL = 1 year（31536000s）、Browser TTL = Respect origin / 1 year immutable，并保持现有 CORS 白名单（`https://spacevanta.com`、`https://www.spacevanta.com`、`https://space-206e.myshopline.com`，GET/HEAD）不变
  3) 边缘连通与命中核验：用 `curl -I` 分别请求 `https://assets.spacevanta.com/sv-model/assets/bundle/Bundle_MOTHER.glb` 与 `.../Child_Tray_B.glb`，确认连续两次请求返回 `HTTP/2 200`、`CF-Cache-Status: HIT`、`Access-Control-Allow-Origin` 正常且零 `r2.dev` 引用
  4) 前台平滑切换：核验通过后，在 Shopline 主题编辑器将 `sv_models_base` 由旧值 `https://assets.spacevanta.com/m/bundle` 切换为 `https://assets.spacevanta.com/sv-model/assets/bundle`（前端驱动层保留 3000ms 硬超时回退 `T1-A` 本地海报）；旧 `/m/*` 路径继续保留待后续独立确认后再决定是否归档
WHY: 落实协议 `12 v1.0 §3` 与 `L5_bundle_B_v02_手册.md` 模块 0 第 3 条硬规则——现网 Cloudflare Immutable 缓存规则仅覆盖旧前缀 `/m/*`，若未先配齐 `/sv-model/*` 与 `/sv-driver/*` 边缘长缓存就直接切流，会导致全球边缘节点反复回源读取 R2 Class B 操作并拉高首帧 3D 加载延迟。
RISKS: 若缓存规则路径前缀拼写遗漏会导致新路径初期 `CF-Cache-Status: DYNAMIC/MISS` 回源增加；或若对同一无版本号文件名覆盖上传且设了 1 年强缓存，更新时需走 URL 版本查询串或精确路径 Purge。通过双写保留 `/m/*` + 先验 `CF-Cache-Status: HIT` 后切 `sv_models_base` 可将线上风险降至零。
ROLLBACK: 1 分钟无损回滚——在 Shopline 主题设置将 `sv_models_base` 一键改回 `https://assets.spacevanta.com/m/bundle`（旧 `/m/*` 对象全程未删改，立即恢复旧态），并在 Cloudflare Cache Rules 禁用新增规则条目即可。
DRIVE_SYNCED: yes
SHA256: 67f3ca4f5ec087010980cce855f54205b510e4527bc9b4da600a983054f583e9
