# BACKEND 申请单：MTO_WORKER_API_V01（L5@v01 后端接口与契约落盘）

REQUEST_ID: mto-worker-v01
ROLE: ag
L5_REF: L5_mto_ecosystem_v01_手册.md (L5@v01 §5 & §6 CHG-W01..W07)
STATUS: PENDING_REVIEW
KIND: NEW_WORKER
TARGET: workers/mto/, workers/mto-status/, contracts/mto.md
REASON: 对齐《00_总协议_v3.0》与《04_Antigravity工程施工协议_v3.0》§6（Antigravity 为工程施工总方，后端 Worker 新增与契约落盘须先走 BACKEND 申请→Gemini 复核→用户批准链），申请按 L5@v01 §5 规范落盘 MTO_WORKER_API_V01（含 CHG-W01..W07 工作日 SLA、日限 2 条配额、至多 1 次免费修改、72h Magic Link 报价解锁、目标市场进口只读预检与 24h Idempotency-Key 幂等防重），不触碰任何现有受保护源数据（如 shipping details）。
BENEFITS: 打通 MTO 全生态前端（made-to-order 母页、mto-status 追踪页、Hot/Cold 子模型）与 Cloudflare Workers + D1 唯一事实源，实现 24h 幂等建单（409 返回原 reqId）、Max 1 次免费微调、approved 状态前全链路零价格泄露及 72h 报价过期自动锁死（410），零修改现有 shipping/pricing/market 真实源数据。
RISKS: 若 D1 迁移或 KV 缓存键设计不当可能引发配额误拦或陈旧 SLA 读取；施工时将严格遵守 KV 五禁与零 PII 埋点规范，仅为 MTO 独立命名空间建表，不读写 shipping details 等现有受保护源数据，前端已具备 3000ms 快速超时与保留 100% 草稿降级兜底。
ROLLBACK: 1) 在 Cloudflare 路由配置中解绑 /v1/mto/* 与 /v1/mto-status/* Worker 路由并回退 wrangler 部署版本；2) Git 侧 revert 对应施工分支在 workers/mto/、workers/mto-status/ 与 contracts/mto.md 的提交；3) 前端 sv-core.js 与 mto-mother/mto-status 自动走 L2/L3 无阻塞本地保留草稿终态，不影响全站其他业务与结账链路。
DRIVE_SYNCED: yes
SHA256: 91ae47e77993913269ebdb6dab49a5d428de5bd5d9f5701c23d6df54cc42f37e
