# PROPOSAL: def-pdp-submodels-01 (DEFERRED)

- **模块：** `sv-global-pdp`（`L5@v01`）
- **状态：** `DEFERRED`（未获「批准 deferred」前仅登记与提案，不施工跨页唤醒与 GLB 加载）
- **理由：** PDP 模版内次级业务带（`Bundle` / `Scene` / `MTO`）三枚 `16:9` 子模型槽位按 L5@v01 恒锁 `role="COLD"`（`Hot = 0`、`0 WebGL`、`0 GLB`），点击仅透传 `wake_submodel` 与 `/{market}/` 上下文，待目标业务页路由与 R2 正式子模型包就绪后统一开放唤醒。
