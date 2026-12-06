# PALETTE v2.0 立项总纲与色彩规范（基准色 × 业务类目延伸色体系）

- **项目状态**：`APPROVED_CHARTER · v2.0.0`（获用户批准立项，升级替代 v1.2.1 / v1.3.0 局部局限）
- **签发时间**：2026-12-06T21:20:00+09:00
- **设计目标**：在不破坏 Space Vanta「暖纸之上，一条冷色接缝」品牌识别锚点与 **0px `#FFFFFF`** 纪律的前提下，解决单一暖灰难以支撑多类目 Lifestyle 沉浸与“同模版海浪起伏”的短板，建立 **Base System（全站统一基因）+ 6 大 Category Contexts（业务类目差异化延伸色）+ 升级版 Soft FX 渐变配方**。
- **零破封落盘策略**：
  - 保留 Stage 1 冻结的 `web/public/sv-dna/dna.css` 与 `sv-palette-v1.3.0.css` 为 E0 底座（`diff === 0`）；
  - 本次 v2.0 全部增量基准色与 6 大类目延伸色独立落盘为 **`web/public/sv-dna/sv-palette-v2-ext.css`**（经 `design/PALETTE_v2.0.json` 唯一源驱动），通过容器属性 `[data-sv-palette-ctx="..."]` 在 `@layer sv.template` 声明式生效。

---

## 一、基准色盘（Base System · 全站统一基因）

| 角色分级 | 语义令牌 | Hex 值 | 视觉职责与使用边界 |
| :--- | :--- | :---: | :--- |
| **E0 主底（锁定）** | `--sv-paper` | `#F7F1E7` | 全站空气感暖燕麦纸底，承载 4000K 食饮与器物实拍。 |
| **E0 次底（锁定）** | `--sv-paper-subtle` | `#EDE5D8` | 温润亚麻换场底，替代装饰实线框制造海浪过渡坡。 |
| **E0 浮层（锁定）** | `--sv-surface-warm` | `#FAF5EC` | Z-Front 暖珍珠悬浮卡、2.5D 操作台表面与 3D 托盘暖舞台（严禁 `#FFFFFF`）。 |
| **E0 主墨字（锁定）** | `--sv-ink` | `#252321` | 标题、正文与所有普通文本链接（+下划线）唯一主色。 |
| **E0 次要字（v2.0 正式定案）** | `--sv-ink-muted` | `#5A544E` | 温润石炭灰，正式替代旧示例值 `#6E6964`；用于次要说明、批次编号与参数刻度。 |
| **E1 暖结构线** | `--sv-border-warm` | `#DDD3C4` | 1px 极细交互控件边界，禁止满屏画表格线。 |
| **E1 拉丝枪灰** | `--sv-gunmetal` | `#313540` | 工业档案框架、顶层 DDP 栏、首页反转带、MTO 标尺。 |
| **E1 深岩枪灰（v2.0 新增）** | `--sv-gunmetal-deep` | `#21252E` | Desktop 8K/12K 超 3D 展示暗房衬底与 MTO 建筑蓝图波峰强调，拉开海浪深度张力。 |
| **E1 亮银高光** | `--sv-silver` / `--sv-silver-light` | `#DBD9DA` / `#F2F1F0` | 仅限金属渐变末段 18%（须邻 `#F2F1F0`）与微光包边，绝不承载文字。 |
| **E2 唯一强调接缝** | `--sv-seam` | `#1D6BFF` | 1–2px 结构线、进度条、大图形/大字（≥24px）；**严禁作小号正文/链接**，压枪灰必叠 `seam-aura`。 |
| **E1 接缝浅端（v2.0 正式定案）** | `--sv-seam-light` | `#8AB8E6` | 允许用于枪灰/深岩枪灰底上的辅助高亮数值或大号标签（实算 5.88:1 AA / 深岩枪灰 7.36:1 AAA），禁用于浅纸面文字。 |
| **E0 接缝光晕（锁定）** | `--sv-seam-aura` | `#E5FFFF` | 蓝缝能量溢光，面积 ≤ 3%，与枪灰搭配达 11.72:1 / 14.67:1 AAA。 |

### 基准色 WCAG 2.1 光学对比度实算核验表（Python 精确核算）

| 组合 | 前景 Hex | 背景 Hex | 实算对比度 | WCAG 等级与裁决 |
| :--- | :---: | :---: | :---: | :--- |
| `ink / paper` | `#252321` | `#F7F1E7` | **13.94:1** | AAA |
| `ink / paper-subtle` | `#252321` | `#EDE5D8` | **12.53:1** | AAA |
| `ink / surface-warm` | `#252321` | `#FAF5EC` | **14.42:1** | AAA |
| `ink-muted / paper` | `#5A544E` | `#F7F1E7` | **6.64:1** | AA |
| `ink-muted / paper-subtle` | `#5A544E` | `#EDE5D8` | **5.97:1** | AA |
| `paper / gunmetal` | `#F7F1E7` | `#313540` | **10.91:1** | AAA |
| `paper / gunmetal-deep` | `#F7F1E7` | `#21252E` | **13.66:1** | AAA |
| `seam-aura / gunmetal` | `#E5FFFF` | `#313540` | **11.72:1** | AAA |
| `seam-aura / gunmetal-deep` | `#E5FFFF` | `#21252E` | **14.67:1** | AAA |
| `seam-light / gunmetal` | `#8AB8E6` | `#313540` | **5.88:1** | AA |
| `seam-light / gunmetal-deep` | `#8AB8E6` | `#21252E` | **7.36:1** | AAA |
| `seam / paper (仅线/大字>=24px)` | `#1D6BFF` | `#F7F1E7` | **4.06:1** | AA-Large / UI-Only |
| `seam / gunmetal (禁单用，必叠aura)` | `#1D6BFF` | `#313540` | **2.68:1** | DECORATIVE-ONLY |
| `silver / gunmetal (金属面亮部)` | `#DBD9DA` | `#313540` | **8.72:1** | AAA |

---

## 二、业务类目延伸色盘（6 大 Context · 差异化搭配体系）

为不同业务池与场景注入契合品类气质的微调氛围，同时全部通过 **AAA（≥ 7.0:1）文本对比度硬核验**，严禁喧宾夺主替代品牌蓝缝：

| 类目上下文（`data-sv-palette-ctx`） | 适用业务与页面 | 氛围浅面色<br>`--sv-ctx-surface` | 深调锚点色<br>`--sv-ctx-anchor` | 结构点缀线<br>`--sv-ctx-line` | 实算 WCAG 2.1 对比度 |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `coffee-ritual` | Coffee & Tea Ritual (Pool 1 / Morning Coffee Scenes) | `#EFE4D6` | `#3A271D` | `#7A5238` | 锚点/纸 **12.56:1 (AAA)**<br>锚点/浅面 **11.25:1 (AAA)**<br>墨字/浅面 **12.48:1 (AAA)** |
| `clean-pantry` | Clean Breakfast & Savory High-Fibre Snacks (Pool 2 & 3) | `#EFECE2` | `#453F30` | `#7C7259` | 锚点/纸 **9.31:1 (AAA)**<br>锚点/浅面 **8.85:1 (AAA)**<br>墨字/浅面 **13.25:1 (AAA)** |
| `tabletop-object` | Bar & Tabletop Objects (Pool 4 / 30cm Micro Counter) | `#E9E6E0` | `#363B42` | `#6C727A` | 锚点/纸 **10.04:1 (AAA)**<br>锚点/浅面 **9.06:1 (AAA)**<br>墨字/浅面 **12.57:1 (AAA)** |
| `express-custom` | 7-Day Express Custom & Gifting / Privilege (Pool 5) | `#F3E9DC` | `#5C4020` | `#8D683C` | 锚点/纸 **8.46:1 (AAA)**<br>锚点/浅面 **7.92:1 (AAA)**<br>墨字/浅面 **13.05:1 (AAA)** |
| `bespoke-mto` | Bespoke Space MTO (Track B 30-45d Custom Interiors) | `#E7ECF2` | `#262C38` | `#4F6078` | 锚点/纸 **12.46:1 (AAA)**<br>锚点/浅面 **11.79:1 (AAA)**<br>墨字/浅面 **13.18:1 (AAA)** |
| `lab-trust` | Lab Reports & Quality Archive (CNAS / ISO 17025 / PONY) | `#E6EFEA` | `#224936` | `#3D7357` | 锚点/纸 **9.01:1 (AAA)**<br>锚点/浅面 **8.63:1 (AAA)**<br>墨字/浅面 **13.35:1 (AAA)** |

### 类目延伸色使用纪律（防花哨失控）
1. **单屏主次铁律**：一屏内最多激活 **1 个主类目 Context**（如清晨咖啡角 Scene 激活 `coffee-ritual`，MTO 独立空间激活 `bespoke-mto`）；Bundle 多池切换时，随用户所选 Pool Tab 平滑切换局部氛围浅面与锚点标签。
2. **禁止覆盖全局底色与唯一蓝缝**：延伸色仅作用于**局部模块底面、品类标签、徽章与微细装饰线**；整站外框底色永锁 `--sv-paper`，核心进度条与交互焦点能量线永锁 `--sv-seam` / `--sv-fx-seam-grad`。
3. **绝对排除区**：Cart（4B）、Checkout（4C · LOCK-Z0）与 Policy/Legal（信任政策 0 容忍区）**严禁挂载任何类目延伸色**（仅 Lab Reports 独占 `lab-trust`）。

---

## 三、配套软特效（SFX-1 ~ SFX-4）渐变配方升级（v2.0）

延续“浅而不淡、亮而不深、带微渐变”的 V-A 基因，新增 2 组高张力空间光轨服务 Desktop 8K/12K 与 Mobile 视觉压迫：

| 软特效令牌 | 配方 | 适用场景 |
| :--- | :--- | :--- |
| `--sv-fx-seam-grad` | `linear-gradient(90deg, #8AB8E6 0%, #E5FFFF 48%, #2E78FF 100%)` | SFX-1 开屏、SFX-2-FSP 免邮进度光扫、Tab 蓝缝底线 |
| `--sv-fx-warm-sheen` | `linear-gradient(135deg, rgba(250,245,236,0.94) 0%, rgba(237,229,216,0.62) 100%)` | Z-Front 悬浮暖珍珠卡、导航吸顶玻璃层 |
| `--sv-fx-silver-rim` | `linear-gradient(125deg, #F2F1F0 0%, #DBD9DA 72%, #E5F2FA 100%)` | 卡片微边反光、3D 舞台边缘高光 |
| `--sv-fx-aura-glow` | `radial-gradient(circle, rgba(229,255,255,0.72) 0%, rgba(138,184,230,0.18) 48%, transparent 75%)` | SFX-3 3D 热点聚焦柔光（≤ 舞台 40% / ≤ 视口 20%） |
| `--sv-fx-darkroom-vignette`（v2.0 新增） | `radial-gradient(ellipse at 50% 42%, rgba(49,53,64,0.92) 0%, rgba(33,37,46,0.98) 100%)` | Desktop 8K/12K MTO/器物超清暗房检视背板（非食饮） |
| `--sv-fx-tactile-shadow`（v2.0 新增） | `0 14px 34px -12px rgba(37,35,33,0.14), 0 2px 6px rgba(37,35,33,0.06)` | Mobile 375px 多维前景悬浮卡接触投影（强化视觉压迫与触感层次） |

---

## 四、E2 季节皮肤边界（保持不变）
- 季节皮肤仅允许替换 `--sv-seam`、`--sv-accent`、`--sv-season-icon`，绝不改 `--sv-paper`、`--sv-paper-subtle`、`--sv-seam-aura`；
- 图形/线对 `--sv-paper` 对比度须 `≥ 3.0:1`，文本禁用季节色；支持 `?sv_season=off` 与后台总闸一键还原。
