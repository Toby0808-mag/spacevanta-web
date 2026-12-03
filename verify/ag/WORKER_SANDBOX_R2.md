# Worker 每轮沙盒记录（协议 14 §4-0 · T07 本地隔离沙盒 Round 2）

ROUND: R2
WORKER: catalog, bundle
SANDBOX: PASS
REPORT_REF: verify/ag/VERIFY_bundle_discount_autosync_r03.md
TOOLS_USED: T01, T07, T12

## 逐项结果（wrangler 4.170.0 --local + 本地隔离 D1 + 本地 Mock Shopline OpenAPI v20260901，零连生产库/生产店）
TEST|unit-catalog-sanitizer-and-metafield-extract|PASS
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
TEST|V-AD-01-incremental-metafields-rolling-cursor-smart-collections-diag|PASS
TEST|V-AD-02-dryrun-preview-zero-write-and-noneligible-exclusion|PASS
TEST|V-AD-03-shopline-auto-pricerule-negative-retry-and-orphan-rollback|PASS
TEST|V-AD-04-remote-drift-detection-and-pool-hash-self-heal|PASS
TEST|V-AD-05-realtime-cart-event-smart-tier-matching-2-3-4-6|PASS
TEST|V-AD-06-member-bay6-5plus1-10pct-and-cart-deletion-strip-downgrade|PASS
TEST|V-AD-07-guardrails-maxpersku2-scene-standalone-only-and-evaluate|PASS
TEST|V-AD-08-oneclick-retireall-rollback-and-safe-checkout-fallback|PASS

## 本轮首跑发现项与修复说明（如实登记）
- 沙盒编排层修复：多阶段连续起停 `wrangler dev --local` 时，`SIGKILL` 会遗留 `~/.config/.wrangler/registry/` 旧端口映射导致跨阶段 `env.CATALOG` Service Binding 指向旧实例；改为每阶段启停清理本地 dev registry 并使用 `--var KEY:VALUE` 直接注入沙盒环境变量（零磁盘 `.dev.vars` 残留）。
- 首轮 `V-AD-05` 断言字段名对齐（7/8 PASS，1 FAIL）：测试脚本误断言 `shippingContext.freeShippingUnlocked`，而 `shippingPort.js` 按 `L5_worker_bundle_v02.md` §4 输出权威字段名为 `shippingContext.seaFreeQualified`（Worker 源码无误）；修正测试断言后单命令重跑 `V-WK-01..12`（12/12 PASS）+ `V-AD-01..08`（8/8 PASS）+ `catalog_unit` 全绿通过。
