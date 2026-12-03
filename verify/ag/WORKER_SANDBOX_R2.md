# Worker 每轮沙盒记录（协议 14 §4-0 · T07 本地四 Worker 隔离沙盒）

ROUND: R2
WORKER: promotion (3-worker interop: catalog + bundle[PROMOTION_V2_LIVE=true] + promotion + read-only shipping-intelligence)
SANDBOX: PASS
REPORT_REF: verify/ag/VERIFY_worker_promotion_v02.md
TOOLS_USED: T01, T07

## 逐项结果（wrangler 4.170.0 --local + 本地隔离 D1，零连生产库）
TEST|V-PR-01-d1-migration-and-hot-reload|PASS
TEST|V-PR-02-guest-only-preview-isolation|PASS
TEST|V-PR-03-home-lead-checkin-and-email-merge|PASS
TEST|V-PR-04-pm01-5plus1-10pct-bundle-interop|PASS
TEST|V-PR-05-ca-phase1-nonfood-tasting-isolation|PASS
TEST|V-PR-06-pm02-l1-sea-air-threshold-relief|PASS
TEST|V-PR-07-pm02-l2-auto-express-sv-covered|PASS
TEST|V-PR-08-orders-paid-3x-idempotent-and-l2-tag|PASS
TEST|V-PR-09-orders-cancelled-idempotent-refund|PASS
TEST|V-PR-10-pm03-3stamp-cycle-renewal|PASS
TEST|V-PR-11-timeout-and-sv-kv-off-degradation|PASS
TEST|V-PR-12-protected-boundaries-and-compliance-scan|PASS

## 联调备注
- 在 PROMOTION_V2_LIVE="true" 模式下联调未合入的 catalog + bundle + 只读 shipping-intelligence，V-PR-01..12 全部 12/12 PASS；
- 联调回归同时实测印证了 PM-01（3 席）与 PM-03（满 3 章自动续 Cycle 2）的闭环联动边界，详见 VERIFY_worker_promotion_v02.md §3。
