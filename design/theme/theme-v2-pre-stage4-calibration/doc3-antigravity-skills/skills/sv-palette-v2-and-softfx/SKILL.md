---
name: sv-palette-v2-and-softfx
description: Space Vanta PALETTE v2.0 基准色与 6 大业务类目延伸色体系、WCAG 对比度锁、四层 r 系列与 SFX-1~4 软特效施工技能。凡涉及 CSS 配色、类目氛围换场、渐变光效或动效降级时必须激活。
---

# Skill: PALETTE v2.0 色彩扩展与四层软特效治理（S-02）

## 1. 触发条件
编写任何组件/页面样式、挂载类目延伸色、编写动效过渡或配置 `web/public/sv-driver/fx/` 模块时触发。

## 2. PALETTE v2.0 零裸 Hex 与类目挂载规范
1. **唯一 Hex 白名单**：所有业务模板与组件 CSS/HTML/JS **严禁出现裸 Hex（`#xxx`）**，必须全部引用 `var(--sv-*)`、`var(--svd-*)` 或 `var(--sv-ctx-*)`。Hex 仅允许存在于 `web/public/sv-dna/dna.css` 与新增增量文件 `web/public/sv-dna/sv-palette-v2-ext.css`。
2. **全站 0px 纯白 `#FFFFFF`**：背景与卡片严格使用 `--sv-paper`（`#F7F1E7`）、`--sv-paper-subtle`（`#EDE5D8`）、`--sv-surface-warm`（`#FAF5EC`）及类目浅面 `--sv-ctx-surface`。
3. **6 大业务类目上下文挂载（`data-sv-palette-ctx`）**：
   - `coffee-ritual`（Pool 1 / 咖啡场景）
   - `clean-pantry`（Pool 2 & 3 / 洁净早餐与高纤零食）
   - `tabletop-object`（Pool 4 / 器物与 30cm 桌面）
   - `express-custom`（Pool 5 / 7-Day 轻定制与 Privilege）
   - `bespoke-mto`（Track B / 30–45 天大件家居定制）
   - `lab-trust`（Lab Reports 质检档案库）
   - **单屏限制**：单屏最多激活 1 个主类目 Context；**Cart（4B）、Checkout（4C）与 Policy/Legal 严禁挂载任何类目延伸色**。
4. **WCAG 2.1 光学对比度硬锁**：
   - 普通文本链接一律采用低优先级 `:where([data-sv-domain]) a:not([class*="btn"]):not([class*="cta"])` 强制 `--sv-ink` + 下划线（13.87:1 AAA），**严禁把 `--sv-seam` 蓝用于小号正文或普通链接**。
   - 接缝压在枪灰（`--sv-gunmetal` / `--sv-gunmetal-deep`）上时必须叠加 `--sv-seam-aura`（≥11.4:1 AAA）；`--sv-seam-light` 仅限用于深底辅助高亮大字/数值，禁用于浅纸底文字。
   - 金属渐变末段 `#DBD9DA` 严守末 18% 且邻 `#F2F1F0`，全局暖冷比维持安全暖调主导，食饮实拍区零蓝光污染。

## 3. 四类软特效（SFX-1 ~ SFX-4）与降级铁律
1. **固定四类编号，单一驱动注册**：所有软特效必须登记在 `web/public/sv-driver/fx/REGISTRY.json`（`opening/`、`component/`、`model/`、`page/`），禁止创建第五类或第二套同类驱动。
2. **硬性能预算**：仅驱动 `transform` / `opacity`（`CLS = 0`）；额外 JS `<= 30KB(gz)/类`、LCP 增量 `<= 100ms`、单长任务 `<= 50ms`；零运行时外链 CDN。
3. **三档平滑降级**：
   - `r3`（高能力）：完整海浪视差、标题揭幕（`SFX-2-TYPO-CURTAIN <= 420ms`）、Tab 蓝缝底线（`SFX-2-TYPO-SEAM <= 320ms`）、60ms 错峰列表（`SFX-4-EDITORIAL-STAGGER`，播完即锁定并 `unobserve`，回滚不重播，1200ms 强制兜底防隐形文字）。
   - `r2`（中端）：纯 `opacity` 轻淡入（`<= 240ms`），关 Z 轴位移与全屏后处理。
   - `r1` / `prefers-reduced-motion: reduce` / `saveData`：0ms 静态直出。
4. **永久静默禁区**：`LOCK-Z0`（Checkout）、`LOCK-Z1`（所有价格/折扣/件数/运费数字与加购按钮）、`policy-lite` 信任政策域永久 `I0` 零动效。

## 4. 交付自检项
- [ ] 对新增/修改模板源码跑正则 `/#[0-9a-fA-F]{3,8}/` 扫描，白名单外结果 = `0`。
- [ ] 开启系统级 `prefers-reduced-motion: reduce` 与 `?sv_season=off` 均无报错、无隐身文字、无布局跳动。
