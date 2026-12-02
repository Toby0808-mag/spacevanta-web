# L3 交互预演与通过口径说明：global-cart（B 代 · C-01 主案）

- **阶段与路径**：`L3 交互预演` · `sv-theme/global-cart/B/X/L3/对齐事项/`
- **绑定预演工作台**：`sv-theme__p0-batch__B__X__L3__交互预演工作台_v01.html`（切至 `3. Cart` 视图及右上角 `Cart (N)` 呼出 `OV-1B` 抽屉）
- **核心禁区核验**：平台 `Checkout` 100% 零触碰；Cart 与 `OV-1B` 金属面积 $\alpha = 0\%$、光晕 $0\%$。

---

## 一、 预演操作路径（可在 Preview 直接点按核验）

1. **免运全局动效宿主预留区（`SFX-2-FSP`）与折前计价核验**：增减商品数量，观察顶部 `.sv-fsp-host[data-sv-fx="sfx-2-fsp"]` 容器高度锁死（`CLS = 0`），进度条走 `scaleX()`，而差额数字纯静态即时刷新（严守 `03 v2.0 2-d` 数字零动效铁律），且免邮门槛严格按 **折前原价（Pre-discount Subtotal）** 计算。
2. **`5% / 8% / 10% Routine Saving` + `Ship Together` 合发锁**：将商品总数调至 3 件（5%）、4–5 件（8%）、6 件（10%）核对阶梯扣减；当车内同时含 `Regular`（如 `P3-01`）与 `MTO`（如 `P5-05`）时，自动展示默认勾选的 `Ship Together in One Consolidated DDP Parcel`（删除最后一个 MTO 件时该卡自动收起）。
3. **`Air Co-Pay` 海空运双轨对比与 `Refund-First` 直赔**：在 `/en-us/` 下（折前 `$55–$129` 区间）切换 `Standard Consolidated DDP (FREE)` 与 `Express Air DDP Co-Pay (+$6.90)`，观察总价实时更新；满 `$130` 自动解锁 `$0` 免费空运。
4. **`$0 Privilege` 试吃槽与空 Handle 容错**：满 4 件解锁免费试吃勾选（含 260ms 连点幂等锁）；点击顶栏 `Empty Sample Handle` 模拟未传试吃 SKU，试吃框立即安全隐藏不报错。

---

## 二、 r1 / r2 分档可验证通过口径（对齐 03 v2.0 SFX-2 & 17 §2）

| 档位 | 检查项 | 预演实测口径 | 状态 |
| :--- | :--- | :--- | :--- |
| **r1 静态基线** | 交易深处零金属与 `Refund-First` 披露 | 金属色块 `0%`、光晕 `0%`；结账钮下方明示 `Refund-First Guarantee · No Return Shipping Required` | ✓ |
| **r1 静态基线** | `OV-1B` 迷你抽屉边界（`OQ-CART-1`） | 侧滑抽屉仅保留免运条、清单、折后小计与双按钮；空运切换与试吃槽清爽收口于独立 Cart 页 | ✓ |
| **r2 组件微效** | `SFX-2-FSP` 故障注入与 Z1 零动画 | 开启 `Simulate Worker Timeout` 时免运宿主槽与运费选择块整体 `hidden`，结账主按钮（Z1）零动画畅通 | ✓ |