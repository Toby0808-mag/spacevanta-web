# Worker 每轮沙盒记录（协议 14 §4-0 · T07 本地 4-Worker 隔离沙盒 Round 3）

ROUND: R3
WORKER: catalog, bundle, promotion
SANDBOX: PASS
REPORT_REF: verify/ag/VERIFY_3workers_privilege_align_v03.md
TOOLS_USED: T01, T07, T12

## 逐项结果（wrangler 4.170.0 --local + 隔离三库 D1 + 四 Worker 真实 Service Binding + Mock Shopline OpenAPI v20260901）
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
TEST|V-PR-01-d1-migrations-hot-parameterized-programs|PASS
TEST|V-PR-02-guest-only-preview-hard-isolation|PASS
TEST|V-PR-03-home-lead-checkin-auto-merge|PASS
TEST|V-PR-04-pm01-5plus1-10pct-3worker-live-chain|PASS
TEST|V-PR-05-ca-phase1-nonfood-tasting-isolation|PASS
TEST|V-PR-06-pm02-level1-sea-air-threshold-relief|PASS
TEST|V-PR-07-pm02-level2-auto-express-sv-covered|PASS
TEST|V-PR-08-orders-paid-atomic-deduct-express-tag-3x-idempotent|PASS
TEST|V-PR-09-orders-cancelled-unfulfilled-refund-rollback|PASS
TEST|V-PR-10-pm03-3stamp-auto-passbook-cycle-renewal|PASS
TEST|V-PR-11-timeout-3000ms-and-sv-kv-off-degrade|PASS
TEST|V-PR-12-protected-boundaries-and-banned-copy-scan|PASS
TEST|V-AD-01-incremental-metafields-rolling-cursor-smart-collections-diag|PASS
TEST|V-AD-02-dryrun-preview-zero-write-and-noneligible-exclusion|PASS
TEST|V-AD-03-shopline-auto-pricerule-negative-retry-and-orphan-rollback|PASS
TEST|V-AD-04-remote-drift-detection-and-pool-hash-self-heal|PASS
TEST|V-AD-05-realtime-cart-event-smart-tier-matching-2-3-4-6|PASS
TEST|V-AD-06-member-bay6-5plus1-10pct-and-cart-deletion-strip-downgrade|PASS
TEST|V-AD-07-guardrails-maxpersku2-scene-standalone-only-and-evaluate|PASS
TEST|V-AD-08-oneclick-retireall-rollback-and-safe-checkout-fallback|PASS
TEST|V-3W-01-app-proxy-privilege-hub-and-privilege-pass-schema|PASS
TEST|V-3W-02-preselect-to-bundle-evaluate-and-match-cart-handoff|PASS
TEST|V-3W-03-pm03-anti-micro-order-5usd-stamp-guard|PASS
TEST|V-3W-04-orders-paid-and-cancelled-live-sync-into-bundle|PASS
TEST|V-3W-05-3worker-health-parity-zero-kv-and-protected-scan|PASS

## 本轮首跑发现项与修复说明（如实登记）
- 首跑 `V-3W-01` 断言字段名偏差（36/37 PASS，1 FAIL）：测试脚本误写 `m.primitiveType`，而 `promotion/src/engine.js` 按 L5 契约输出权威键 `m.primitive`；对齐测试断言后整套 37 项联调用例 + 9 项单元测试一次全绿（37/37 PASS）。
