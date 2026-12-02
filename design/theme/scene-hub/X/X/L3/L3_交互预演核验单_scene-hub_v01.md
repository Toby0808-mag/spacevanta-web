# L3 交互预演与 r 档通过口径核验单：`sv-theme/scene-hub`

- **标准交付树路径（`11 §2`）**：`sv-theme/scene-hub/X/X/L3/预演与实测/L3_交互预演核验单_scene-hub_v01.md`
- **对应交互预演文件**：`sv-theme__batch1__L3__交互预演工作台_v01.html` → 顶部页签 `1A · scene-hub (/routines · r2)`
- **对象与精度分级（`17 §1–§2` · 规则 `r-1`）**：`KIND: W` ｜ 目标档位 `r1`（静态基线）+ `r2`（`SFX-2` 胶囊筛选与卡片微过渡）｜ 全页锁定 `0 WebGL · 0 GLB`

---

## 一、 交互预演可操作验收路径

1. **三站路由与加拿大首月门控预演**：切换顶栏 `Market Route`（`/en-us/` → `/en-gb/` → `/en-ca/`），核验货币符号（`USD $` / `GBP £` / `CAD C$`）同步切换，且 `/en-ca/` 自动过滤 Pool 1–3 食饮、仅渲染 `Pool 4 + Pool 5` 器物与轻定制合规组合。
2. **高温季热敏换品预演**：切换 `Season` 至 `May–Sep Warm`，核验场景 SKU 组合中的 `P3-03` 黑巧无感映射为 `P3-06` 低温慢烘腰果。
3. **双出口跨模版流转**：
   - 点场景卡主按钮 `Explore Setup →`：带激活 `scene.id` 进入 `scene-detail`；
   - 点副按钮 `Customize in Box`：将当前场景预设写入 `sv_routine_draft_v1` 并跳转 `bundle-workspace`。

---

## 二、 规则 `r-1` 分档可验证通过口径表（供 L3 后半实测逐项打 ✓/✗）

| 档位 | 核验项编号与可验证指标 | 预演态核验结果 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | 首屏 3 秒直露五项信任（DDP 含税、CNAS/ISO 17025、本币结算、英文/双语覆标、东莞真人客服），页脚零 `Sold by` | ✓ PASS |
| **`r1` 静态基线** | 勾选 `Missing Worker Field` 时动态公告条与 `Edge DDP Passport` 整行 `hidden`（零裸 `{{`）；勾选 `Empty Handle Sandbox` 零 404 | ✓ PASS |
| **`r1` 静态基线** | 普通链接强制 `--sv-ink` + 下划线（`14.66:1` AAA），零裸 Hex，移动端 `375px` 零横向溢出 | ✓ PASS |
| **`r2` 过渡增强** | 6 枚快筛胶囊热区 `>= 44px`，点击 `CLS = 0.000` 即时过滤；勾选 `?sv_motion=off` 后全部 CSS 过渡 `0ms` 直切 | ✓ PASS |