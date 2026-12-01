# 下一轮实机跑测登记簿（触发口令：「开启」）

> **沙盒基线**：`spacevanta-treat5-live-v10.zip`（Drive ID: `1-8gG0aZEqGC-U4TIDjehA5qtOdXVmAGW`）· 分支 `ag/global-resources-v01`
> **规则**：L4 复核通过后直接放进实机跑测；待独立页第一批模版开发完毕、用户发送 **「开启」** 后，严格按三步执行。

---

## 一、已登记待纳入项（模版 / 变体 / 模型 / 软特效）

### 1. 模版与变体
- `home-catalog-shelf` V1 变体跑测完成并纳入（`requests/V1/home-catalog-shelf-L5v01-v1.request.md`，`CAP: 75,000`）
- `home-seasonal-capsule`（PR #24）
- `home-privilege-faq`（PR #25）
- 独立页第一批模版（待开发完成后拉取）

### 2. 迭代 / V1 / P1 / P2 模型与软特效（L4 复核通过后纳入）
1. **Bundle 子模型重跑**（Hot `Child_Tray` + Cold `P2`）— `requests/P1/bundle-child-u1-rerun-v01.request.md`
2. **MTO 沉睡子模型重跑**（Cold `01map`）— `requests/P1/mto-cold-child-u1-rerun-v01.request.md`
3. **MTO 活跃子模型零穿模与精细度**（P1）— `requests/P1/mto-child-p1-clipping-and-detail-v01.request.md`
4. **MTO 交互与结构变体**（V1）— `requests/V1/mto-child-v1-interaction-variants-v01.request.md`
5. **Scene `Matcha Nut Crisps` 重跑**（P1）— `requests/P1/scene-matcha-rerun-v01.request.md`
6. **Scene `Oil Coffee Tumbler` 升级**（P2：`MISSWISS` + 油画浮雕 + 丰富交互）— `requests/P2/scene-tumbler-misswiss-relief-motion-v01.request.md`
7. **软特效（Soft-FX）**：L4 复核通过后同步挂入全局驱动层参与实机跑测

---

## 二、收到「开启」后的标准三步执行顺序

1. **Step 1 · 拉取更新/新增的资源**：同步拉取通过 L4 复核的 V1/P1/P2 模型、软特效、`home-catalog-shelf` V1 成果及独立页第一批模版文件，对齐 `web-paths.json` 与 `contracts/GLOBAL_LAYER_CONTRACT.md`。
2. **Step 2 · 先做首页 & 模型的链路检测**：在本地 Chromium + 线上 R2/Worker 探测中先行验证首页 5 块模版、Draco WASM、3D 射线触碰、Worker 动态卡与加购链路 100% 畅通。
3. **Step 3 · 加入新增模版进实机跑测**：将独立页第一批模版与全部新增/迭代项打入 Shopline 实机测试包，上传预览跑测，通过后按批准合入 `main`。
