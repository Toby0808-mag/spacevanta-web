# DEFERRED：space-vanta-catalog（未开放）
状态：未开放（你在 2026-11-29 确认），已登记于 `links/LINKS.md`。批准前只登记与提案，不施工。

## 我已知的（来自文档）
- 项目文档 01：MTO 目录（`mto_catalog`）与 `ship_classes` 暂存在 bundle 的 D1（`space-vanta-bundle-db`）；1.0 候选里有"目录的批量管理"。
- 控制台显示 catalog 近期有少量请求与较高耗时（约 80ms），你说它尚未开放。

## 我的推测（需你确认，可能不对）
catalog 可能是把商品目录/商品池从 bundle D1 中独立出来的服务。

## 请你回答（Antigravity 据此写正式提案）
1. catalog 的职责边界：只读商品目录，还是含管理？
2. 数据来源：Shopline 集合、bundle D1，还是自有 D1？现有数据（受保护）如何迁移或只读引用？
3. 谁调用它：前台、mto-status、shipping，还是节日 worker？
4. 开放条件与公共路由。

## 开发任务单（批准后，按 `docs/protocols/14`）
同 mto-model：BACKEND 申请 → Gemini 复核 → 你批准 → 在 `deferred/catalog/` 施工 → 开放后改 LINKED；`protected-data.json` 里已有的数据不得改。
