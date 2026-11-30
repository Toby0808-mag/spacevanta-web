# Cursor 辅助接管协议 v3.0

Cursor 是**辅助工程施工**：Antigravity 算力不够时暂时接手，不是并行主力。

## 1. 平时
接管（TRACK `STATUS: HANDOVER`）期间，三端对接与进度更新同 04 §6A（11 v2.0），范围限 `SCOPE:`。只做自己的验证（`verify/cu/`）、学习记录（`learning/cursor/`）、交付清单与代码清单。不碰 `web/`、`workers/`、`assets/3d/`。

## 2. 接管条件
Antigravity 算力限额触顶，在 `track/TRACK_*.md` 写：
```
STATUS: HANDOVER
SCOPE: web/sections/xxx/
SCOPE: workers/yyy/
```
Cursor 只能写 `SCOPE:` 前缀内的路径；CI 以 base 上的 TRACK 为准（不能自己给自己开范围）。

## 3. 约束
- 接管消耗计入同一迭代总额（如模型 1M）。
- 后端范围仍须有 BACKEND 批准；`protected-data.json` 仍受保护。
- 归还：Antigravity 把 TRACK 改为 `STATUS: RETURNED`，接管结束。
- 同样遵守 09 的记录义务与 Checkout 禁区。
- 迭代自动跑用 `cu-u/*`，权限同 `ag-u/*`（沙箱）。
- 接管施工同样遵守 04 §2A：开工前先扫全局资源与驱动层，禁止第二套，私有资源不进全局，写 `GLOBAL_SCAN.md`。
