# DEFERRED：space-vanta-mto-model（未开放）
状态：未开放（你在 2026-11-29 确认），已登记于 `links/LINKS.md`。批准前只登记与提案，不施工。

## 我已知的（来自文档与你的控制台）
- 项目文档 08：MTO 模型原在代码源 `public/sv-model/mto.js`，**尚未迁 R2**。
- 你的控制台"最近访问"里 mto-model 与 `MTO_QUOTA_KV`、R2 `sv-models` 相邻。

## 我的推测（需你确认，可能不对）
这个 worker 可能负责 MTO 模型资产的提供/配额（把 MTO 模型迁到 R2，并用 KV 做某种限额）。

## 请你回答（Antigravity 据此写正式提案）
1. 这个 worker 要解决什么问题？
2. `MTO_QUOTA_KV` 存什么、由谁读写？
3. 与 mto-status、R2 `sv-models` 的关系（绑定/调用方向）？
4. 对前台的公共路由有哪些？开放条件是什么？

## 开发任务单（批准后，按 `docs/protocols/14`）
BACKEND 申请（NEW_WORKER 或 MECHANISM）→ Gemini 复核 → 你批准 → 在 `deferred/mto-model/` 施工 → 开放并连通后，用普通分支把 `LINKS.md` 改为 LINKED，移入 `workers/` 仍需 BACKEND 批准。
