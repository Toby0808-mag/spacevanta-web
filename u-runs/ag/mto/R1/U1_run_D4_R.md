# U1 复核运行记录 · D4-R（POOL_FOLLOWUP）
SHEET: u-runs/ag/mto/R1/U1_mto_方向单.md
DIR_ID: D4
POOL: FOLLOWUP
TOKENS_USED: 48000
RESULT: 有结论·正向
NOTES: D4-R 定向复跑：统一 R2 前缀为 sv-model/assets/mto/ 与 sv-model/product/mto-sku-0X/（保留旧 m/ 并提交 requests/CFOPS/mto-r2-prefix-cache.request.md）；合并 D3(16)+D6(9)=25 模型总表 MODEL_MANIFEST.json；备齐 links/LINKS.md 与 deferred/mto-model-worker/PROPOSAL.md 入包；实机 curl 探针 MTO-WORKER-014 全路由并完成 >3s 超时与 5xx 静默降级实测，零触碰 workers/mto/、protected-data.json 与 checkout*。
