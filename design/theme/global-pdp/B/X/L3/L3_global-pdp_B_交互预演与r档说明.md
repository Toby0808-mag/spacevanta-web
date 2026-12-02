# L3 交互预演与通过口径说明：global-pdp（B 代 · C-01 主案）

- **阶段与路径**：`L3 交互预演` · `sv-theme/global-pdp/B/X/L3/对齐事项/`
- **绑定预演工作台**：`sv-theme__p0-batch__B__X__L3__交互预演工作台_v01.html`（切至 `2. PDP` 视图）

---

## 一、 预演操作路径（重点核验「SKU 私有证书按需显隐 · 绝不全局共用」）

在 PDP 顶部的 **L3 Per-SKU Isolation Demo** 切换栏依次点击 3 个代表样板：
1. **点 `SKU 1: Matcha Crisps (P3-01)`（食饮 · 有私有 GI 证书 + 有英文覆标）**：
   - 首屏显示 `[ ✓ Verified Report · PONY-GI28-2026 (PDF) ▸ ]` 与 `[ View Original Pack + EN Over-Sticker ▸ ]` 双胶囊（点击滑出 `OV-1A` 私有核验抽屉），页面下方同步展开该 SKU 专属双栏实证，隐藏刻字框。
2. **点 `SKU 2: Ceramic Cup (P5-05)`（轻定制器物 · 有私有 Prop 65 釉面报告 · 无食品覆标）**：
   - 顶部 `SV-TagCard` 自动切为 `[ MTO · +48h Studio Laser ] | [ ✈ Air DDP Eligible ]`；自动隐藏食品覆标按钮，仅显示该杯专属 `PROP65-CER-901` 证书，并展开 **48h 激光刻字输入框**（填入文字加购可直传 Cart 回显）。
3. **点 `SKU 3: 30cm Bamboo Rack (P4-06)`（常规竹木架 · 尚未上传任何证书/覆标）**：
   - **关键验证**：证书胶囊、覆标胶囊与底部静态实证区块 **100% 自动静默隐藏**，版面平滑收拢（`CLS = 0`），绝不借用他品证书或留空壳占位。

---

## 二、 r1 / r2 分档可验证通过口径（对齐 17 §2）

| 档位 | 检查项 | 预演实测口径 | 状态 |
| :--- | :--- | :--- | :--- |
| **r1 静态基线** | 质检证书与覆标 Per-SKU 严格私有隔离 | 仅读取单品自身 `privateQa`（对应生产 `product.metafields.sv_qa.*`），无上传时 `hidden`，零全局共用 | ✓ |
| **r1 静态基线** | `Refund-First` 直赔与 `Edge DDP Passport` | 加购钮正上方明示 `Refund-First Resolution`（免跨国退货直赔）；模拟 Worker 超时时动态时效行整行 `hidden` | ✓ |
| **r2 组件微效** | `OV-1A` 抽屉响应与 `375px` 零横滚 | 抽屉打开 `≤200ms`，支持遮罩点击与 `Esc` 关闭；开启 `375px Mobile` 模拟单列流式排布零横向溢出 | ✓ |