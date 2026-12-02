# L3 交互预演与 r 档通过口径核验单：`sv-theme/legal-entity-disclosure`

- **标准交付树路径（`11 §2`）**：`sv-theme/legal-entity-disclosure/X/X/L3/预演与实测/L3_交互预演核验单_legal-entity-disclosure_v01.md`
- **对应交互预演文件**：`sv-theme__batch2__L3__交互预演工作台_v01.html` $\rightarrow$ 顶部页签 `2B · legal-entity-disclosure (Corporate Entity · r1)`
- **对象与精度分级（`17 §1–§2` · 规则 `r-1`）**：`KIND: W` ｜ 目标档位 **`r1` 纯静态高可读基线**（全页锁定 **`0 WebGL · 0 GLB · 0% 光晕 · 0 装饰动效`**）

---

## 一、 交互预演可操作验收路径

1. **唯一运营主体 vs 纯收单通道物理切割核验**：在 `$1440 \times 900$` 与 `$375 \times 812$` 双视口下检查首屏，无需任何折叠点击即可直见左主栏 **Guangdong Kongjian Cross-Border E-Commerce Logistics Co., Ltd.（广东空间跨境电商物流有限公司 · 统一社会信用代码 `91441900MAD1567G0A` · 东莞南城办公与品控仓实址）** 与右辅栏 **CHINA SHIPPING GROUPS LIMITED（仅限 `solely for Stripe payment processing`，非卖方、非运营方）**；点击 `Copy Code` 可一键复制信用代码核验。
2. **三处主体字面同源比对**：依次切换至 `2D · contact-support` 与全局页脚，核对公司法定全称、信用代码、东莞实址、合规邮箱及香港 Stripe 表述 100% 逐字一致，全站检索 `Sold by` 为 `0`。
3. **空 Policy Handle 沙盒与 `10 §4` 手工法律条款保护槽预演**：切换顶栏 `Empty Handle / Policy Sandbox` 验证未传 Shopline `policy` handle 时优雅显示待挂载结构化摘要（零 404 死链）；勾选 `10§4 Manual Legal Slot Filled` 验证手工录入条款槽位正常渲染，取消勾选时静默收起不留空框。

---

## 二、 规则 `r-1` 分档可验证通过口径表（纯 `r1` 交付）

| 档位 | 核验项编号与可验证量化指标 | 预演态核验结论 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | 首屏零折叠完整披露唯一直接运营主体、USCC `91441900MAD1567G0A`、东莞实址及三站本币结算锁（USD / GBP / CAD 零 `HK$` 跳汇）；全局 `Sold by` 计数 `=== 0` | ✓ PASS |
| **`r1` 静态基线** | 严守最低/低档可读标尺：金属面积占比 $\alpha = 4.2\% \le 5\%$，视口光晕 $0.0\%$，暖冷比 $W/C = 5.35 \ge 5.00$；纯黑像素 $0.00\%$ | ✓ PASS |
| **`r1` 静态基线** | 全页正文与交叉验证内链强制采用 `var(--sv-ink)` + 下划线（`$14.66:1$` AAA）；`$375\text{px}$` 视口下长信用代码与地址自动换行（`scrollWidth === 375px` 零横向溢出） | ✓ PASS |
| **降级与条款保护** | 严格遵循协议 `10 §4`，手工法律条款槽禁机器翻译；空 Policy Handle 态零 404 报错 | ✓ PASS |