# 03 · 后端核心机制拆解与分阶段扩容方向（Codex 施工路线图）

## 一、核心业务机制约束（不可破坏）
1. **运费单一来源原则**：`shipping-intelligence` 是运费、免邮门槛、时效（`etaText`）与线路判定（Air / Sea / DDP）的唯一权威，其他 Worker（`bundle`、`mto-status`、`market-festival`）不得复制费率表。
2. **资金与结账安全（fail-closed）**：
   - 任一 Worker 故障/超时，前台静默回退常规店，绝不阻断平台原生 Checkout；
   - 资金/折扣/签名/权限路径失败一律默认拒绝，不放行；
   - 涉及运费与收款的改动必须先在沙盒跑通 `SIM_REAL_DATA` 模拟轮，并由用户执行 US 真实首单验证 + 一行回滚开关。
3. **无状态幂等与防刷**：`mto-status` 的 `/mto/request` 与 `promotion` 的 `draw` 必须保留幂等键与速率限制，不暴露 `ADMIN_KEY` 于 URL 参数。

## 二、扩容与重构四阶段路线（建议由 Codex 按 BACKEND 申请逐批推进）

### Phase A · `catalog` Worker 转正与安全加固（解决全站真实商品数据源）
1. **突破 35 商品 / 25 集合同步上限**：改用分页游标（cursor）+ 分批定时同步（Cron 每 30 分钟增量 + 队列/分片续跑），支持百级至千级 SKU 扩容无截断。
2. **补齐 Webhook 强制 HMAC 验签**：修复草稿源码中「缺签名头即放行」漏洞，严格 fail-closed。
3. **管理路由鉴权升级**：全部新管理路由改用请求头鉴权（后续迁 Cloudflare Access），彻底清除 URL 查询串密钥。
4. **高清图片与多市场字段落库**：同步高清 `image_url`（主图 + 附图表）、真实 `variant_id`、实时库存、多币种价格与 `sv_core / sv_ship / sv_pool / sv_pick / sv_link` metafield。
5. **影子对比（Shadow Diff）**：上线只读定时同步，对比 `/catalog/classes` 与现有 `bundle` D1 `ship_classes` 差异清单，交用户逐项裁定后再切流。

### Phase B · Bundle Pool 扩容与 `bundle` ↔ `catalog` 数据对齐
1. 接入用户即将上传的新增 Bundle Pool 商品，统一由 `catalog` 提供归属与高清商品真数据，`bundle` 专注档位阶梯（T1 3件 5% / T2 4-5件 8% / T3 6件 10%）、折扣码生成与周期信号统计。
2. 修复 JP 市场折扣码 `apply_fail` 异常与非整数百分比校验。
3. 待影子对比零差异且用户批准后，废除 `bundle` 内重复维护的 `ship_classes` 同步任务。

### Phase C · MTO 与 Privilege / Season 闭环补齐
1. **`mto-status`**：补齐 CA/UK/AU/HK 多市场校验测试、Cancel/Re-customize 链路与发货 Webhook 测试；与用户确认 `mto-model` 是独立定价 Worker 还是合入 `mto-status` 确定性规则表。
2. **`promotion`（Privilege）**：分层定位并解除「无法 open 点击抽奖」阻塞；补齐奖品库存耗尽保底规则与 `PROMOTION_TEST_KEY` 前台零泄漏检查。
3. **`market-festival`（Season）**：完成 `/en-au/`、`/en-sg/` 市场映射替换、真实 `SHIP /deadline` 联调与 LNY 2027 自动隐藏三档（默认只读）。

### Phase D · P3 精密化加固（协议 23，`cx-p3/*`）
- 在阶段 1–4 跑通并进入正式发布基线（≥80 分）后，Codex 可在 `cx-p3/*` 下对 3D 渲染与数据管线做非破坏性精密化加固（只写 `p3/<item>/`，不改原文件，合入须用户批准）。
