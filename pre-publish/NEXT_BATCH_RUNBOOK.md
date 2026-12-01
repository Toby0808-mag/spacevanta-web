# 下一轮实机跑测登记簿（`NOTIFY` 阶段基线 · 触发口令：「开启」）

> **当前 `main` 基线**：`NOTIFY · STAGED_PRE_INITIAL_RELEASE`（**非最终初始发布版本** · 主题包 `spacevanta-treat5-live-v16-notify.zip`）
> **规则**：所有新立项/V1/P1/P2 须待用户批准（及 Gemini 复核）后方可开跑；通过 L4 复核后纳入实机跑测。

---

## 一、待批 / 待跑测队列

### 1. Bundle B 代次（`L3r2-B` & `V1 / P1 / P2`）— `L3r2-A` 打回后重立项
1. **立项（PROJECT）**：`requests/PROJECT/bundle-B-L3r2-v01.request.md`（`CLASS: PRECISION`，`QUOTA_PCT: 2.4%`，`16` 步；可视化估价单 `delivery/ag-global-resources-v01/bundle-B-L3r2-v01.estimate.html`）
2. **结构与交互变体（V1）**：`requests/V1/bundle-B-L3r2-v1.request.md`
3. **几何零穿模与内腔重构（P1）**：`requests/P1/bundle-B-L3r2-p1.request.md`（彻底根除 `Child_Tray` 双层穿模与内胆烘焙冲突）
4. **4100K 正交 2D 沉睡映射与拉丝金属微倒角（P2）**：`requests/P2/bundle-B-L3r2-p2.request.md`（重建 `SV_CHILD_COLD_P2` 真实 6 格礼盒俯视映射）

### 2. 已登记待批的 MTO / Scene 演进项（`Matcha` 已永久取消并清理）
1. **MTO 沉睡子模型重跑**（P1）— `requests/P1/mto-cold-child-u1-rerun-v01.request.md`
2. **MTO 活跃子模型精细度升级**（P1）— `requests/P1/mto-child-p1-clipping-and-detail-v01.request.md`
3. **MTO 交互与结构变体**（V1）— `requests/V1/mto-child-v1-interaction-variants-v01.request.md`
4. **Scene `Oil Coffee Tumbler` 升级**（P2：`MISSWISS` + 油画浮雕 + 丰富交互）— `requests/P2/scene-tumbler-misswiss-relief-motion-v01.request.md`

### 3. 独立页与全局路由收口
1. 独立页模版（Bundle Mother / MTO Mother / Scene Hub / 政策声明页）补齐后，统一收口 `links/LINKS.md` 中 `def-site-routes-01` / `def-hcs-routes-01`，解除 `NOTIFY` 转为正式初始发布版。

---

## 二、收到批准 /「开启」后的标准三步执行顺序

1. **Step 1 · 按批准执行 B 代次资产构建与拉取**：严格在批准配额内完成 `Bundle L3r2-B` 及获批 V1/P1/P2 资产，上传 R2 并对齐 `sv-driver-hub.js`。
2. **Step 2 · 本地 Playwright + 线上 R2/Worker 全链路检测**：验证首页 5 块模版、SoftFX `sv-seam-field`、PDP/Collection/Cart 默认模版与 3D 舞台零穿模、零报错。
3. **Step 3 · 打包上传 Shopline OS 3.0 实机终验**：验证通过并清零 `DEFERRED` 后晋升 `pre-publish/ready/*.check.md`。
