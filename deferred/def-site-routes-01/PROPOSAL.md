# DEFERRED：def-site-routes-01（全站统一路由映射）

- **状态**：未开放（`DEFERRED`），已登记于 `links/LINKS.md`。批准前只登记与提案，不在本专项区施工。
- **关联模块**：`sv-dna-global-kit`（`L5@v01`）
- **原因**：全站多市场与业务页的最终固定路由表尚未完成统一锁定。
- **开放前降级与承接路径**：
  - `sv-dna-global-kit` 仅提供只读通用控件（`A1..A5`、`RootModalPortal`、`TrustStrip`、`Fallback`），不硬编码未开放的站内路由，不触发未授权重定向；
  - 待全站路由表由用户最终确认开放后，再统一切换为 `LINKED`。
