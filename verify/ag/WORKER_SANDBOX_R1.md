# Worker 每轮沙盒记录（协议 14 §4-0 · T07 本地隔离沙盒）

ROUND: R1
WORKER: catalog, bundle
SANDBOX: PASS
REPORT_REF: verify/ag/VERIFY_workers_catalog_bundle_v02.md
TOOLS_USED: T01, T07

## 逐项结果（wrangler 4.170.0 --local + 本地隔离 D1，零连生产库）
TEST|unit-catalog-sanitizer|PASS
TEST|V-WK-01-d1-migrations-seed-health|PASS
TEST|V-WK-02-shopline-metafield-checkout-ready|PASS
TEST|V-WK-03-sv-scene-webhook-auto-capture|PASS
TEST|V-WK-04-compliance-sanitizer-quarantine-reroute|PASS
TEST|V-WK-05-ca-phase1-nonfood-gate|PASS
TEST|V-WK-06-warm-season-swap-killswitch|PASS
TEST|V-WK-07-three-mode-permission-locks|PASS
TEST|V-WK-08-bay6-preview-guest|PASS
TEST|V-WK-09-bay6-member-5paid-10pct-tasting|PASS
TEST|V-WK-10-anti-arbitrage-and-orders-paid-idempotency|PASS
TEST|V-WK-11-prediscount-shipping-us-air-uk-135|PASS
TEST|V-WK-12-catalog-feed-adapter-cutover-and-bans|PASS
TEST|L4-alignment-tasting-sachet-ddp-wording-scene-items-compat|PASS
TEST|CF-dashboard-singlefile-esmodule-bundles-12of12-parity|PASS

## 本轮已修复项说明
- 预演期将 `*.console.sql` 移入 `migrations/console/` 避免 `wrangler d1 migrations apply` 双次执行；
- 首轮 `V-WK-12` 测试夹具 VM `window` 绑定修正后（`CatalogFeedAdapter.js` 零改动），全量 12/12 通过；
- L4 复核后补齐 `tasting_sachet`、`Consolidated DDP Parcel` 与 `GET /scene/items` 向下兼容路由，并直接以预编译单文件 `space-vanta-catalog.worker.js` / `space-vanta-bundle.worker.js` 复跑 T07 隔离沙盒 **12/12 PASS**（每 Worker 独立 `--persist-to` 与 `--inspector-port`）。
