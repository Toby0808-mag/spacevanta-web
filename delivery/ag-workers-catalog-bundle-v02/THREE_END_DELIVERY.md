# 三端交付清单：`workers/catalog`（`catalog-r001`）× `workers/bundle`（`bundle-r002`）

- **L4 终审依据**：`design/workers/L4/L4_REVIEW_3workers_catalog_bundle_promotion_v02_FINAL.md`（`L4_RESULT: PASS` · PR #79）
- **合入切流指令**：`design/workers/dispatch/MERGE_AND_CUTOVER_CLEARANCE_3workers_v02.md`（PR #79）
- **工程施工分支**：`ag/workers-catalog-bundle-v02`（PR #70）
- **实机复测**：T07 本地隔离沙盒（直接挂载预编译单文件 `space-vanta-catalog.worker.js` + `space-vanta-bundle.worker.js` + 只读 `shipping-intelligence`）`V-WK-01 .. V-WK-12` **12/12 PASS**
- **暂缓范围（DEFERRED）**：按用户指令，`workers/promotion`（`Privilege` v02 · PR #76/#77/#78）与 `privilege-pass` 独立页本期保持 **DEFERRED**；`space-vanta-bundle` 默认 `PROMOTION_V2_LIVE="false"` 独立运行、零依赖 `space-vanta-promotion`。
- **DRIVE_SYNCED**: `yes`
- **GEMINI_DRIVE_UPLOAD**: `TIMEOUT_FILES`（由施工方直传 Drive 并核对 SHA256 一致）

---

## 一、端 ① GitHub（完整源码、迁移、测试、文档与门禁记录）

| PR | 分支 | 内容 | 状态 |
|---|---|---|---|
| PR #68 | `design/workers-l5-v02-docs` | `L5_worker_catalog_v01.md`、`L5_worker_bundle_v02.md`、`ENDPOINTS_PATCH`、`DISPATCH` | OPEN（待合入 `main`） |
| PR #69 | `ag/workers-catalog-bundle-v02-requests` | `requests/BACKEND/` + `requests/CFOPS/` 申请单 | OPEN（待用户 `gov/` 批复） |
| PR #79 | `design/workers-3w-v02-l4-pass` | `L4_REVIEW_3workers_catalog_bundle_promotion_v02_FINAL.md` (`PASS`) + `MERGE_AND_CUTOVER_CLEARANCE_3workers_v02.md` | OPEN（待合入 `main`） |
| PR #70 | `ag/workers-catalog-bundle-v02` | `workers/catalog` (`catalog-r001`) + `workers/bundle` (`bundle-r002`) + L4 对齐收口（`tasting_sachet`、`Consolidated DDP Parcel`、`GET /scene/items` 兼容）+ 主题 `sv_endpoint_catalog` 空默认占位 + 完整 `DEPLOY.md` / `CLOUDFLARE_UPLOAD_AND_API_GUIDE.md` | OPEN（待批复后合入） |
| PR #76 / #77 / #78 | `promotion` (`Privilege` v02) | 会员通行证 Worker 与 `privilege-pass` L1 任务单 | **DEFERRED（本期暂缓）** |

---

## 二、端 ② Google Drive（对齐事项 + 完整可直传正式交付件）

| Drive 目录 | Folder ID | 文件名 | File ID | SHA256 |
|---|---|---|---|---|
| `sv-workers/L4/对齐事项/` | `1OuYfpxXXIA_zYNffchX9qA4qWxcr7DZQ` | `L4_REVIEW_3workers_catalog_bundle_promotion_v02_FINAL.md` | `1Tvi02mS7x0MItfxlCGDeLD-S8ijyBRS6` | `51710b1bffe9a02aa1d58b464c12c4c0a58532a246526c5b380cafaa463e83da` |
| `sv-workers/L4/对齐事项/` | `1OuYfpxXXIA_zYNffchX9qA4qWxcr7DZQ` | `MERGE_AND_CUTOVER_CLEARANCE_3workers_v02.md` | `1QZjUB7TD2G5NA7qlacfi1RIXj8SuvuEK` | `80e05c0501451d833834b7cbeaa0faf6060cf3ff35e3b7e5601116fb58cabc6e` |
| `sv-workers/catalog/L5@v01/正式交付/` | `1GUwgoGjLYCsr8l82M2o30VkM--yneHT5` | `space-vanta-catalog.worker.js`（Dashboard 单文件直传） | `1EsBZLnxGT8L-86IUl2Cm2JSx3GCAiO1f` | `b35ce69ef145ac49ed1f121c0f1e8b81df5c25796590178cd030f375732a114c` |
| `sv-workers/catalog/L5@v01/正式交付/` | `1GUwgoGjLYCsr8l82M2o30VkM--yneHT5` | `space-vanta-catalog_cloudflare_upload.zip`（完整包） | `1w2ecvP94Scj1kTojRvaZb12WYn1T_cX_` | `19b56d2dfef5dc112acafed3a54de0a8e76f67805b38b1456959346c4eaa75ca` |
| `sv-workers/catalog/L5@v01/正式交付/` | `1GUwgoGjLYCsr8l82M2o30VkM--yneHT5` | `0001_init_catalog.console.sql` | `181Aq0m7N0rBUGXgejVI578eu0o4MwNyL` | 见包内 `SHA256SUMS.txt` |
| `sv-workers/catalog/L5@v01/正式交付/` | `1GUwgoGjLYCsr8l82M2o30VkM--yneHT5` | `0002_seed_catalog_v1.console.sql` | `1n-8wldwkxYqYL9PDi4ws4I1-moYO22gH` | 见包内 `SHA256SUMS.txt` |
| `sv-workers/catalog/L5@v01/正式交付/` | `1GUwgoGjLYCsr8l82M2o30VkM--yneHT5` | `CLOUDFLARE_UPLOAD_AND_API_GUIDE.md` | `1H3CJsokN2pok2iwOCG8L9_z3GQGyvFDI` | 见包内 `SHA256SUMS.txt` |
| `sv-workers/bundle/L5@v02/正式交付/` | `17z4J9eDDubTkoJI_0ILA5Vm09QRBU_UQ` | `space-vanta-bundle.worker.js`（Dashboard 单文件直传） | `1MfWVTbK4RCWrNSjOFMyQETTJqPaGJvHi` | `5e7372855cd26667ed309576bd05cde928080b524e517153e3866f4490bee18c` |
| `sv-workers/bundle/L5@v02/正式交付/` | `17z4J9eDDubTkoJI_0ILA5Vm09QRBU_UQ` | `space-vanta-bundle_cloudflare_upload.zip`（完整包） | `1gkvlpIxjuRqsYow9xp-zzF1aQTjSSDTL` | `845c00a5e6ae24cbdaf72d0405a5cca79ceba98a32be2f7d6e8da4d2bb5a8765` |
| `sv-workers/bundle/L5@v02/正式交付/` | `17z4J9eDDubTkoJI_0ILA5Vm09QRBU_UQ` | `0001_init_bundle_v02.console.sql` | `19uk77nixz8oNfNL2KnQ6bQmvvj1MiFQ5` | 见包内 `SHA256SUMS.txt` |
| `sv-workers/bundle/L5@v02/正式交付/` | `17z4J9eDDubTkoJI_0ILA5Vm09QRBU_UQ` | `0002_seed_bundle_rules_v02.console.sql` | `1d0210mqDX4Mz6mOhQdH_uzZkiQWysIy5` | 见包内 `SHA256SUMS.txt` |
| `sv-workers/bundle/L5@v02/正式交付/` | `17z4J9eDDubTkoJI_0ILA5Vm09QRBU_UQ` | `CLOUDFLARE_UPLOAD_AND_API_GUIDE.md` | `1ktCV0kGeiXFd0kOcpv3vjt7GSJIXqZPo` | 见包内 `SHA256SUMS.txt` |
| `sv-workers/bundle/L5@v02/对齐事项/` | `1LON_paZyTsueVi8GagbIQbHiHoaeBAZq` | `VERIFY_workers_catalog_bundle_v02.md`（已同步 R3 复测） | `1f8JtxhMvM9ZhkzIjZgLKkLVYi_Z3CpGT` | — |

---

## 三、端 ③ 对话框交付包（可直接上传 Cloudflare + 协议 11 代码增量包）

1. **Cloudflare 直接上传合包**：`chat_cf_upload_catalog_bundle_v02.zip`（147,111 字节）
   - SHA256：`2f8c59599aad1ca213a8cbda8496eb9365549fb8ad4abc6fed762328aae43b85`
   - 内含：
     - `cloudflare-dashboard-singlefile/space-vanta-catalog.worker.js`（58,913 B，ES Module 单文件直传；已修补 Shopline OpenAPI `v20260901` `limit=50` 分页、`products/custom_collections.json`、元字段自动补拉与 `SHOPLINE_ACCESS_TOKEN`/`SHOPLINE_APP_SECRET`/`ADMIN_KEY` 兼容）
     - `cloudflare-dashboard-singlefile/space-vanta-bundle.worker.js`（55,340 B，TS 已预编译，兼容 `SHOPLINE_APP_SECRET` Webhook 验签）
     - `d1-console-sql/{catalog,bundle}/*.console.sql`（D1 控制台单行版 SQL）
     - `wrangler-projects/{catalog,bundle}/**`（Wrangler CLI 完整部署工程）
     - `CLOUDFLARE_UPLOAD_AND_API_GUIDE.md`（含 22 条 Cloudflare CIDR IP 白名单 + L5 精准 7+5 元字段表）+ `SHA256SUMS.txt`
2. **协议 11 代码源增量包**：`chat_increment_workers_catalog_bundle_v02.zip`（由 `scripts/delivery_final.py pack --kind chat` 生成，新增 `28` / 替换 `13` / 删除 `0`，仅含 `workers/` 与 `web/` 差异 + `INCREMENT_MANIFEST.md`）
   - SHA256：`83907cde2510f60c7be7508ba362275c807756b649308df903a7a3eda43f857d`

---

## 四、清理与红线核验
- `_trial/`、`.wrangler/`、`*.bak/*.old/.DS_Store` 残留：`0`
- `protected-data.json`、`workers/shipping-intelligence/*`、`checkout*` 改动：`0`
- KV Namespace 绑定数：`0`（严守 KV 五禁）
- `Space Express` / `squeeze honey` / `Sold by` 禁词命中：`0`
