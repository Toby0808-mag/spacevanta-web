# workers/
Cloudflare Workers 源码与配置，由 Antigravity 施工（04 §6）。目录约定见 `docs/protocols/14_Worker开发与维护协议_v1.0.md`。
登记（绑定/变量/Cron/调用方向/待核对）见 `REGISTRY.md`；公共端点见 `../contracts/ENDPOINTS.md`。

## 当前已放入的基线源码（v3.5，来自你 2026-11-29 发来的文件）
| 目录 | 文件 | 说明 |
|---|---|---|
| `shipping-intelligence/` | `src/index.js`（R39）| **受保护**，改动只有 gov |
| `bundle/` | `src/index.js`（010K）| |
| `mto-status/` | `src/index.js`（014）| 任务单 `MAINTENANCE.md` |
| `promotion/`（Privilege）| `src/index.js` | 任务单 `BRIEF.md` |
| `market-festival/`（Season）| `src/index.js`（M8）| 任务单 `BRIEF.md` |
`deferred/catalog/BASELINE/` 放 catalog 草稿源码（未开放）。`mto-model` 只有 Hello World，没有源码文件。
基线只是起点：**测试文件、wrangler.toml、SQL 迁移、CHANGELOG 还没有**，需要你补发或由 Antigravity 补建。线上版本与基线是否一致见 REGISTRY §5-1。
