# L3 交互预演与 r 档通过口径核验单：`sv-theme/lab-reports-archive`

- **标准交付树路径（`11 §2`）**：`sv-theme/lab-reports-archive/X/X/L3/预演与实测/L3_交互预演核验单_lab-reports-archive_v01.md`
- **对应交互预演文件**：`sv-theme__batch2__L3__交互预演工作台_v01.html` $\rightarrow$ 顶部页签 `2A · lab-reports-archive (/quality-lab-reports · r2)`
- **对象与精度分级（`17 §1–§2` · 规则 `r-1`）**：`KIND: W` ｜ 目标档位 `r1`（静态完整基线）+ `r2`（`SFX-2` 毫秒级检索过滤与行内覆标抽屉过渡，`ZONE: Z2/Z3, INTENSITY: I1`）｜ 全页锁定 **`0 WebGL · 0 GLB`**

---

## 一、 交互预演可操作验收路径

1. **跨模版 `#<sku>` 深链秒级锚定预演**：在顶栏 `Simulate #<sku> Deep-Link` 下拉框选择 `#P2-04R`、`#P5-05`、`#P5-04` 或 `#P5-03R`（模拟从 `scene-detail` / `bundle-workspace` 的 `G-0` 只读条或 `mto` 板块 2 的 `HS_MATERIAL_PROOF` 跳入），验证页面自动高亮目标档案卡并原地（`CLS = 0.000`）展开量化检出限表与「源头工坊 `1=A` 原装内袋 vs 东莞仓合规覆标」双态对照。
2. **三站覆标法规与加拿大首月门控预演**：切换顶栏 `Market Route`（`/en-us/` $\rightarrow$ `/en-gb/` $\rightarrow$ `/en-ca/`），验证覆标说明自动切换为 `US 21 CFR 101` / `UK FSA` / `CA Bilingual EN/FR`，且 `/en-ca/` 自动置顶激活 `Pool 4 + Pool 5` 器物与轻定制档案，食饮档案清晰标注 `US/UK Active · CA Opening Next`。
3. **空 Handle 沙盒与受保护字段缺失熔断**：勾选 `Empty Handle / Policy Sandbox` 验证未传商品页购买链接自动收起但档案检阅 100% 正常；勾选 `Missing Worker Field` 验证动态公告条与 `Edge DDP Passport` 整行静默 `[hidden]`，零裸 `{{`。

---

## 二、 规则 `r-1` 分档可验证通过口径表（供 L3 后半实机测试逐项打 ✓/✗）

| 档位 | 核验项编号与可验证量化指标 | 预演态核验结论 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | 双端首屏 $\le 3.0\text{s}$ 直露三步品控印章（源头批检 / CNAS·ISO 17025 ND / 东莞仓覆标）、DDP 含税口径、本币与真人客服；页脚唯一运营主体锁定**广东空间跨境电商物流有限公司**（零 `Sold by`） | ✓ PASS |
| **`r1` 静态基线** | 严守低档高信任档案标尺：金属面积占比 $\alpha = 7.5\% \le 8\%$，视口光晕 $\le 0.6\% \le 1.0\%$，暖冷比 $W/C = 4.62 \ge 4.57$；合格章采用 `var(--sv-sage-tint)`（`$13.89:1$` AAA） | ✓ PASS |
| **`r1` 静态基线** | 全部 PDF 摘要与跨页文字链接强制采用 `var(--sv-ink)` + 下划线（`$14.66:1$` AAA，零 `seam` 蓝小字链接）；检出限表零医疗夸大词；`$375\text{px}$` 视口 `scrollWidth === 375px` 零横向溢出 | ✓ PASS |
| **`r2` 过渡增强** | 搜索框与 6 枚检测标准胶囊（热区 $\ge 44\text{px}$）纯 `DOM + textContent` 即时过滤（生产零 `innerHTML`），`CLS = 0.000`、`INP` $\le 200\text{ms}$；切换 `r1` 或勾选 `?sv_motion=off` 后全部过渡 `0ms` 直切 | ✓ PASS |