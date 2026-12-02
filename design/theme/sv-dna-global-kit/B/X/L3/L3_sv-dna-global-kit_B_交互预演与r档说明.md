# L3 交互预演与通过口径说明：sv-dna-global-kit（B 代 · C-01 主案）

- **阶段与路径**：`L3 交互预演` · `sv-theme/sv-dna-global-kit/B/X/L3/对齐事项/`
- **绑定预演工作台**：`sv-theme__p0-batch__B__X__L3__交互预演工作台_v01.html`
- **PRESENT_LOG 登记**：删除旧概念草稿，锁定 `C-01`（档案双联胶囊 `SV-TagCard` + 单行极简信任顶栏 + 令牌 `0.1.1`）。

---

## 一、 预演操作路径（可在右侧 Preview 直接点按核验）

1. **三站本币切换与 `/en-ca/` 首月门控联动**：点击顶部控制栏 `/en-us/ (USD)`、`/en-gb/ (GBP)`、`/en-ca/ (CAD)` 或右侧市场下拉框，验证全站货币符号与结算币种同步切换，无任何 `HK$` 残留。
2. **D-01 主体披露与清零 `Space Express` 核验**：滚动至全局页脚，验证已彻底移除 `Sold by`，唯一运营主体锁定为 **广东空间跨境电商物流有限公司**，香港公司仅声明为 Stripe 收款处理；全站文案统一采用 `Consolidated One-Parcel DDP`，零 `Space Express` 字样。
3. **全局组件 `SV-TagCard`（Regular / MTO / Air）跨模版表现**：在 Collection 卡片、PDP 标题上方与 Cart 行项目观察 `<sv-fulfillment-badge>`：
   - 常规品显鼠尾草暖绿 `[ Regular · Ready ]`；
   - Pool 5 轻定制显枪灰左蓝缝 `[ MTO · 48h–7d ]`；
   - 切至 `/en-gb/` 或空运优先品自动合成双联胶囊 `[ MTO · 48h–7d ] | [ ✈ Air DDP ]`，锁死高度 `22px / 28px`（`CLS = 0`）。
4. **Worker 超时静默降级与二期预留槽隔离**：点击顶栏 `Simulate Worker Timeout`，观察公告栏运费动态段整块静默隐藏（零裸 `{{}}`）；检查 DOM 中 `data-sv-future-slot="privilege"` 与 `"order-tracking"` 默认处于 `hidden` 待命态。

---

## 二、 r1 / r2 分档可验证通过口径（对齐 17 §2 r-1 规则）

| 档位 | 检查项 | 预演实测口径 | 状态 |
| :--- | :--- | :--- | :--- |
| **r1 静态基线** | 令牌 `0.1.1` 零裸 Hex 与链接对比度 | 普通链接强制 `ink (#252321) + underline`（`14.66:1 AAA`），次底锁定 `#F3EFE8`，组件内裸 Hex = `0` | ✓ |
| **r1 静态基线** | 主体合规与二期槽安全降级 | `Sold by` 命中 = `0`，`Space Express` 命中 = `0`；未上线关联模版点击弹安全提示条，零 404 | ✓ |
| **r1 静态基线** | `<head>` 多区 SEO 基座 | 含 `en-US / en-GB / en-CA / x-default` 互指 `hreflang`、自指 `Canonical` 与 `Organization` JSON-LD | ✓ |
| **r2 组件微效** | `Motion: OFF` / `prefers-reduced-motion` | 切换 `Motion: OFF` 后所有过渡归 `0ms` 直切，功能与键盘 `Esc` 关闭抽屉 100% 等价可用 | ✓ |