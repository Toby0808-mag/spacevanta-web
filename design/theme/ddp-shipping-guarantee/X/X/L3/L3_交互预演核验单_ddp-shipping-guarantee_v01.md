# L3 交互预演与 r 档通过口径核验单：`sv-theme/ddp-shipping-guarantee`

- **标准交付树路径（`11 §2`）**：`sv-theme/ddp-shipping-guarantee/X/X/L3/预演与实测/L3_交互预演核验单_ddp-shipping-guarantee_v01.md`
- **对应交互预演文件**：`sv-theme__batch2__L3__交互预演工作台_v01.html` $\rightarrow$ 顶部页签 `2C · ddp-shipping-guarantee (DDP & No-Return · r2)`
- **对象与精度分级（`17 §1–§2` · 规则 `r-1`）**：`KIND: W` ｜ 目标档位 `r1`（静态基线）+ `r2`（`SFX-2` 美/英/加市场视角 Tab 切换，`ZONE: Z2, INTENSITY: I1`）｜ 全页锁定 **`0 WebGL · 0 GLB · 0% 光晕`**

---

## 一、 交互预演可操作验收路径

1. **三站路由自动锚定与手动互查预演**：切换顶栏 `Market Route`（`/en-us/` $\rightarrow$ `/en-gb/` $\rightarrow$ `/en-ca/`），验证 M2 目的地矩阵默认自动选中对应国家 Tab（同时支持买家点击 Tab 手动查阅其他站点规则）：美区清晰区分标准海运与 `Air Co-Pay` 空运补差、英区锁定 $\le \text{GBP } 135$ 免关税与食饮 $0\%$ VAT、加区坦诚披露首月 `Pool 4 + Pool 5` 开放与英法双语覆标。
2. **受保护 Worker 数据缺失静默隐藏测试（`10 §6`）**：勾选顶栏 `Missing Worker Field`，验证所有来自 `workers/shipping-intelligence` 的动态费率/门槛行整条 `[hidden]` 隐藏，仅保留定性 DDP 完税承诺，绝不暴露裸 `{{PLACEHOLDER}}` 或 `undefined`。
3. **三轨履约与「MTO 非必做承诺」风控核查**：核验 M3 三栏清晰区分常态套组折前算免邮、`Pool 5` 48h 轻定制 `Ship Together` 单箱合发、以及大件 `MTO` **「`$0` 提交 72h 可行性评估请求 $\neq$ 自动接单承诺（超结构或关税边界可微调或 `$0` 拒批）」**；核验 M4 鼠尾草暖绿三步「食饮质量问题免跨国退回直赔」闭环。

---

## 二、 规则 `r-1` 分档可验证通过口径表

| 档位 | 核验项编号与可验证量化指标 | 预演态核验结论 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | 首屏 $\le 3.0\text{s}$ 直露 DDP 预付关税零门口账单、免退货直赔承诺、本币结算与广东空间跨境唯一运营主体；零触碰 `protected-data.json` 与 `Checkout` | ✓ PASS |
| **`r1` 静态基线** | 严守低档可读标尺：金属面积占比 $\alpha = 4.6\% \le 5\%$，视口光晕 $0.0\%$，暖冷比 $W/C = 4.88 \ge 4.80$；`$375\text{px}$` 下单国卡片流 `scrollWidth === 375px` 零横滚 | ✓ PASS |
| **`r1` 静态基线** | 所有跨页链接强制 `var(--sv-ink)` + 下划线（`$14.66:1$` AAA）；`10 §4` 手工政策条款槽未填时静默收起、填写后原样展示 | ✓ PASS |
| **`r2` 过渡增强** | 美/英/加三枚市场切换胶囊（高度 $\ge 44\text{px}$）切换流畅，`CLS = 0.000`、`INP` $\le 200\text{ms}$；勾选 `?sv_motion=off` 或切 `r1` 时 `0ms` 直切 | ✓ PASS |