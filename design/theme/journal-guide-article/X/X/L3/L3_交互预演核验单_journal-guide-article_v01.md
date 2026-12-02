# L3 交互预演与 r 档通过口径核验单：`sv-theme/journal-guide-article`

- **标准交付树路径（`11 §2`）**：`sv-theme/journal-guide-article/X/X/L3/预演与实测/L3_交互预演核验单_journal-guide-article_v01.md`
- **对应交互预演文件**：`sv-theme__batch3__L3__交互预演工作台_v01.html` $\rightarrow$ 顶部页签 `3C · journal-guide-article (/blogs/guides/* · SEO · r2)`
- **对象与精度分级（`17 §1–§2` · 规则 `r-1`）**：`KIND: W` ｜ 目标档位 `r1`（静态高可读编辑基线）+ `r2`（`SFX-2` 粘性目录 TOC 锚点跟随与动态套组草稿写入反馈，`ZONE: Z2/Z3, INTENSITY: I1`）｜ 全页锁定 **`0 WebGL · 0 GLB · 0% 光晕`**

---

## 一、 交互预演可操作验收路径

1. **单模版参数化切换三篇高意图 SEO 长尾指南**：在顶栏 `Guide Article` 下拉框依次切换 `01 · 30cm Narrow Coffee Bar Guide`、`02 · 30s Cold-Soluble Matcha & Brew Guide`、`03 · Low-GI (GI=28) Savory Oats Guide`：
   - 验证空间改造篇底部条件渲染 `Need Custom Alcove or Sintered Stone Sizing?` 非必做 `$0` 72h 可行性评估提示，而冲调与燕麦篇自动收起该家具注记；
   - 验证咸口燕麦篇仅陈述客观膳食纤维（`$9.0\text{g}$`）与源头商提供的第三方 PONY 归档报告数值（$\text{GI} = 28.4$），100% 零医疗/治愈/减重违规词，且采用 `P2-08R` 椰花蜜（零天然蜂产品）。
2. **`CatalogFeedAdapter` 动态挂件与三站/季节自适应**：将顶栏 `Market Route` 切至 `/en-ca/`，验证右侧伴读卡与文末导流挂件自动切换为 `CA Hardware/Craft Edition`（过滤食饮 SKU，仅保留 `Pool 4 + Pool 5` 器物与轻定制）；切 `Season` 至 `May–Sep Warm`，验证抹茶礼盒篇中的 `P3-03` 黑巧自动切换为 `P3-06` 慢烘腰果。
3. **跨模版草稿总线反哺测试**：点击右侧伴读卡 `Load Draft into 6-Bay Bundle` 或文末 `Customize in Bundle Box ->`，验证套组动态 SKU 清单成功写入 `localStorage['sv_routine_draft_v1']`（顶栏指标胶囊实时更新已载入件数）。

---

## 二、 规则 `r-1` 分档可验证通过口径表

| 档位 | 核验项编号与可验证量化指标 | 预演态核验结论 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | 首屏 `16:9` 4000K 暖棚主图锁死宽高比（`fetchpriority="high"`、禁 `lazy`、`CLS = 0.000`）；首屏 $\le 3.0\text{s}$ 直见归档源头报告背书与本币 DDP 口径 | ✓ PASS |
| **`r1` 静态基线** | 严守低档编辑阅读标尺：正文行宽锁 `max-width: 68ch`、行高 `$1.65$`；金属占比 $\alpha = 6.8\% \le 8\%$，视口光晕 $0.0\%$，暖冷比 $W/C = 4.76 \ge 4.70$ | ✓ PASS |
| **`r1` 静态基线** | 文内所有报告与场景参考链接强制采用 `var(--sv-ink)` + 下划线（`$14.66:1$` AAA，严禁用 `seam` 蓝作正文链接）；`$375\text{px}$` 单栏沉浸排版 `scrollWidth === 375px` | ✓ PASS |
| **`r2` 过渡增强** | 右侧粘性 TOC 目录点击跳转与草稿写入交互 `INP` $\le 200\text{ms}$；空 Article/Product Handle 沙盒态零 404 正常预览；勾选 `?sv_motion=off` 后 `0ms` 直切 | ✓ PASS |