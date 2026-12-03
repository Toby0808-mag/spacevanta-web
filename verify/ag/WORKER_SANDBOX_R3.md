# Worker 每轮沙盒记录（协议 14 §4-0 · R3 `promotion-r003` 本地隔离 D1 沙盒 + 前后端真机直连）

ROUND: R3
WORKER: promotion (promotion-r003 · PM-01/PM-02/PM-03 + PM-03 防刷守卫 + D1 零改码热插拔 + sv-theme/privilege-pass 实机直连)
SANDBOX: PASS
REPORT_REF: verify/ag/VERIFY_worker_promotion_v02.md
TOOLS_USED: T01, T07

## 逐项结果（Node 22 `node:sqlite` 隔离 D1 + 真实 `migrations/0001..0002` + Playwright Chromium，零连生产库）
TEST|V-PR-01-d1-migration-and-hot-reload|PASS
TEST|V-PR-02-guest-only-preview-isolation|PASS
TEST|V-PR-03-home-lead-checkin-and-email-merge|PASS
TEST|V-PR-04-pm01-internal-bundle-validation|PASS
TEST|V-PR-05-ca-phase1-nonfood-and-tasting-sachet|PASS
TEST|V-PR-06-pm02-l1-sea-air-threshold-relief|PASS
TEST|V-PR-07-pm02-l2-auto-express-sv-covered|PASS
TEST|V-PR-08-orders-paid-3x-idempotent-and-l2-tag|PASS
TEST|V-PR-09-orders-cancelled-idempotent-refund|PASS
TEST|V-PR-10-pm03-3stamp-cycle-renewal|PASS
TEST|V-PR-11-timeout-and-sv-kv-off-degradation|PASS
TEST|V-PR-12-protected-boundaries-and-compliance-scan|PASS
TEST|V-PR-13-pm03-anti-farming-stamp-guard|PASS
TEST|V-PR-14-zero-code-d1-fission-hotplug-upsert|PASS
TEST|V-PR-15-fullstack-live-privilege-pass-e2e|PASS

## R3 专项校准与实测缺陷闭环
- 落实 PR #79 清关单全部 3 项跨线微校准（`tasting_sachet`、`OPERATOR_DISCLOSURE` 合规词清零、`PM-03` 集章防刷守卫）；
- 实机前后端直连（`V-PR-15`）捕获并修复了 `GET /privilege/hub` 在 Guest→Member 切换及 D1 热插拔时的浏览器 HTTP 缓存碰撞问题（`Cache-Control: no-store` + `Vary: Origin, X-SV-Customer-Id, X-SV-Customer-Sig`），修后 `V-PR-01..15` 全项 15/15 PASS。
