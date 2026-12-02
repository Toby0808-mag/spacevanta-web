# L3 交互预演与 r 档通过口径核验单：`sv-theme/contact-support`

- **标准交付树路径（`11 §2`）**：`sv-theme/contact-support/X/X/L3/预演与实测/L3_交互预演核验单_contact-support_v01.md`
- **对应交互预演文件**：`sv-theme__batch2__L3__交互预演工作台_v01.html` $\rightarrow$ 顶部页签 `2D · contact-support (Human Desk & MTO Status · r2)`
- **对象与精度分级（`17 §1–§2` · 规则 `r-1`）**：`KIND: W` ｜ 目标档位 `r1`（静态基线）+ `r2`（`SFX-2` MTO 请求码实时状态查询与 6 问清关 FAQ 展开，`ZONE: Z2, INTENSITY: I1`）｜ 全页锁定 **`0 WebGL · 0 GLB · 0% 光晕 · llmCallsCount === 0`**

---

## 一、 交互预演可操作验收路径

1. **首屏真人直联零藏匿验证**：在 `$1440 \times 900$` 与 `$375 \times 812$` 双视口下，核验首屏最上方无需滚动、无需点开聊天机器人即可直见官方邮箱 `support@spacevanta.com`、真人 WhatsApp 入口、美/英/加换算服务时间窗（24h SLA）及**广东空间跨境电商物流有限公司**东莞南城品控仓实址；测试右侧直联留言表单提交按钮（`I0` 零动效 + `0ms` 派发 + 防连点幂等锁）。
2. **`GET /mto/status` 三向真实结局与动态 `hold_hours` 核验**：在 M2 右侧 `Live MTO Feasibility Request Lookup` 切换 4 组预设状态（`Pending Review` / `Feasible & Quoted` / `Adjustment Needed` / `Declined — Cannot Produce ($0)`），验证报价态按当前路由动态显示 `hold_hours`（US `24h` / UK `32h` / CA `48h`），勾选顶栏 `Missing Worker Field` 时 `hold_hours` 行静默 `[hidden]`，且常驻提示「MTO 请求为可行性评估而非自动必做承诺」。
3. **6 问清关与覆标 FAQ 内链闭环**：依次点开 M3 的 6 条高频问答，点击文内下划线链接验证无损跳往 `ddp-shipping-guarantee`、`lab-reports-archive` 与 `legal-entity-disclosure`。

---

## 二、 规则 `r-1` 分档可验证通过口径表

| 档位 | 核验项编号与可验证量化指标 | 预演态核验结论 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | 首屏 $\le 3.0\text{s}$ 直露真人邮箱、WhatsApp、24h SLA、唯一运营主体（广东空间跨境 `91441900MAD1567G0A`，香港实体仅作 Stripe 收款，零 `Sold by`）；严禁实时大模型客服（`llmCallsCount === 0`） | ✓ PASS |
| **`r1` 静态基线** | 严守低档可读标尺：金属面积占比 $\alpha = 7.2\% \le 8\%$，视口光晕 $0.0\%$，暖冷比 $W/C = 4.68 \ge 4.60$；提交按钮 `I0` 零动效；`$375\text{px}$` 视口 `scrollWidth === 375px` | ✓ PASS |
| **`r1` 静态基线** | 邮箱与全部 FAQ 内链强制采用 `var(--sv-ink)` + 下划线（`$14.66:1$` AAA，零 `seam` 蓝小字链接）；生产脚本 `100%` 纯 `DOM + textContent` 零 `innerHTML` | ✓ PASS |
| **`r2` 过渡增强** | `MTO` 状态切换与 6 问手风琴（点击热区 $\ge 48\text{px}$）交互 `CLS = 0.000`、`INP` $\le 200\text{ms}$；勾选 `?sv_motion=off` 或切 `r1` 时全部过渡 `0ms` 直切 | ✓ PASS |