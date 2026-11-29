# DEFERRED：space-vanta-mto-model（未开放）
状态：未开放，已登记于 `links/LINKS.md`。批准前只登记与提案，不施工。更新于 2026-11-29（含你的回答）。

## 你的回答
- 目标：做 **MTO 的价格信息判断**（独立于 regular 商品）。
- 现状：**想法刚起稿**，源码仍是 Hello World 初始源码。
- 你让我确认：**这个 worker 是否有必要**。

## 已知事实（控制台）
- 变量 `MTO_MODEL_MODE=edge_min`、`MTO_MODEL_VERSION=v1`，密钥 `MTO_MODEL_API_KEY`，**没有任何绑定**（Cron 未确认）。
- mto-status 已预先绑定：服务绑定 `MTO_MODEL`、KV `MTO_QUOTA_KV`、变量 `MTO_UPSTREAM=edge_min`、密钥 `MTO_UPSTREAM_API_KEY`、`MTO_QUOTA_PEPPER`（基线源码未使用）。两边都有 `edge_min`，说明设计意图是"mto-status 在 `edge_min` 模式下把价格判断交给 mto-model"。
- 现在 MTO 的价格来自：人工调研后发出清单（`list_sent`），运费向 shipping 的 `/quote` 取；表 `mto_rate`、`mto_catalog` 在 mto-status / bundle 的 D1。没有"自动判断 MTO 价格"的代码。

## 我的判断：现在不必单独开 worker（意见，不是定论）
1. **MTO 价格没有 Shopline 的标价可依**，需要判断是合理的；但判断规则还没写出来（输入是什么、输出是区间还是单价、谁最终确认），**先把"价格信息"的输入/输出写清楚，再谈放在哪**。
2. **什么时候值得独立成 worker**：① 它要调用外部模型/价格 API（`MTO_MODEL_API_KEY` 暗示这点）——独立后密钥、限额（`MTO_QUOTA_KV`）、故障都与 mto-status 隔离；② 以后 mto-status 之外也要调用（如前台直接问价）。
3. **如果只是确定性规则**（成本 + 运费 + 加价系数之类）：放进 mto-status 做一个纯函数 + 一张表更简单，少一个绑定、少一个故障点。
4. 无论放哪里：价格判断只是**建议值**，最终价格仍由人确认（与现有清单流程一致）；不得绕开 shipping 的运费（shipping 是受保护的单一来源）。

## 请你回答（据此我再写正式提案）
1. "价格信息判断"要输出什么：一个价格、一个区间，还是"可做/不可做 + 参考价"？
2. 输入来自哪里：用户填的需求、商品目录（`mto_catalog`）、重量、国家？
3. 是调用外部模型（需要 `MTO_MODEL_API_KEY`），还是我们自己的规则？
4. 你倾向独立 worker，还是先放进 mto-status？

## 开发任务单（批准后，按 `docs/protocols/14`）
BACKEND 申请（NEW_WORKER 或 MECHANISM）→ Gemini 复核 → 你批准 → 在 `deferred/mto-model/` 施工 → 开放并连通后，用普通分支把 `LINKS.md` 改为 LINKED，移入 `workers/` 仍需 BACKEND 批准。
