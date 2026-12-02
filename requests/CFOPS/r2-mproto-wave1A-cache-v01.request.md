# Cloudflare R2 sv-models Wave 1A 资产上传与精确 URL Immutable 缓存刷新申请（协议 12 §3）

TARGET: Cloudflare R2 存储桶 `sv-models`（自定义域 `https://assets.spacevanta.com/`）中 Wave 1A 涉及的 12 个 `.glb`、对应 `MODEL_MANIFEST.json` 与 `SV_MPROTO_P5_02R_cold_p2.webp` 的对象更新及精确 URL 缓存清理（Custom Purge）
OPERATIONS:
  1) 留档旧对象快照：在覆盖上传前，先核对并保留当前线上待更新的 11 个旧版 `44 tris` `.glb`（5 套 `SV_MPROTO_BASE_*.glb` + 6 款 `SV_MPROTO_{P4_06,P4_04,P5_08,P5_04,P2_09,P5_02R}_lod2.glb`）及 2 份 `MODEL_MANIFEST.json` 的 SHA-256 与原文件备份（绝不触碰 `Bundle_MOTHER.glb`、`Child_Tray_B*.glb` 及 `/m/*` 旧前缀）
  2) 上传 Wave 1A 全部对象：待 `L5@v01` 完工验收通过并获 `L4_RESULT: PASS` 后，将 12 个 `.glb`（6 套 `sv-model/assets/bundle/B/mproto-base/SV_MPROTO_BASE_{pouch,tin_jar,stick_box,craft_box,flat_case,tasting_sachet}.glb` + 6 款 `sv-model/product/<sku>/SV_MPROTO_<SKU>_lod2.glb` 及对应 `compat_key` 镜像 `sv-model/assets/bundle/B/mproto/...`）、7 张 `Cold P2` WebP 与刷新后的 `MODEL_MANIFEST.json` 上传至 R2 桶 `sv-models`
  3) 执行精确 URL Custom Purge（严禁 Purge Everything）：在 Cloudflare 控制台 -> `spacevanta.com` -> Caching -> Configuration -> Custom Purge（Purge by URL），仅对被同名覆盖的 11 个 `.glb`（含规范键与 `compat_key`）、`SV_MPROTO_P5_02R_cold_p2.webp` 及 2 份 `MODEL_MANIFEST.json` 的精确 HTTPS URL 执行缓存刷新；并在 `L5@v01` 确认是否同步于前端资源解析附带版本查询串（如 `?v=wave1a`）以穿透老访客浏览器本地 1 年 `immutable` 缓存
  4) 边缘命中与 CORS 核验：使用 `curl -I` 抽检新增 `SV_MPROTO_BASE_tasting_sachet.glb` 及升级后的 `SV_MPROTO_P4_06_lod2.glb`、`SV_MPROTO_P5_08_lod2.glb`，确认返回 `HTTP/2 200`、最新 `Content-Length` 与 `ETag`、连续二次请求 `CF-Cache-Status: HIT`、CORS 头正常且零 `r2.dev`
WHY: 既有已批规则 `requests/CFOPS/r2-bundle-b-immutable-cache-v01` 已对 `https://assets.spacevanta.com/sv-model/*` 启用 1 年（31536000s）Edge/Browser Immutable 强缓存；Wave 1A 将对 5 套动态基底与 6 款核心 Hero 在原 R2 键路径下执行真立体化升格，若未执行精确 URL Purge（及前端版本查询串穿透），全球边缘节点与历史终端将继续命中旧版 `44 tris` 伪方盒。
RISKS: Custom Purge 仅针对指定更新 URL 触发一次性回源（R2 Class B 极低开销），不影响全站其余资产缓存；风险主要在于误点 Purge Everything 或上传未完成即触发 Purge 导致新旧版本混用，通过“全量上传核对字节数 -> 一次性精确 URL Purge -> `curl -I` 复核”严格规避。
ROLLBACK: 1 分钟无损回滚——将步骤 1 备份的旧版 11 个 `.glb`、`SV_MPROTO_P5_02R_cold_p2.webp` 及 2 份 `MODEL_MANIFEST.json` 重新上传至原 R2 键并执行同一份精确 URL Custom Purge（新增 `tasting_sachet` 保持独立无冲突），即可立即恢复至 Wave 1A 前的 `L5@v02` 状态。
DRIVE_SYNCED: yes
SHA256: 3c6b5dddbdb5f5f7a12967fdc5029b9f3553b5594339ec4ac324236267044f87
