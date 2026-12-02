# L3 交互预演与 r 档通过口径核验单：`sv-theme/bundle-workspace`

- **标准交付树路径（`11 §2`）**：`sv-theme/bundle-workspace/X/X/L3/预演与实测/L3_交互预演核验单_bundle-workspace_v01.md`
- **对应交互预演文件**：`sv-theme__batch1__L3__交互预演工作台_v01.html` → 顶部页签 `1B · bundle-workspace (/bundles · r3)`
- **协同锚点**：对齐 **`L5_bundle_B_v02_手册.md`** 及 **`PATCH-v02.1`（`Hero 3D + Auto Minimal M-Proto` 双轨机制）**

---

## 一、 交互预演可操作验收路径

1. **忌口快筛高亮冲突格 + 一键同池平替**：勾选 `Nut-Free`（当盒内含 `P3-05` 坚果脆时），盒内冲突格立即虚线高亮并弹出冲突提示条；点 `1-Click Swap to Compliant Pool Alternative` 自动平替为 `P3-09R` 奇亚籽纯素薄脆。
2. **`PATCH-v02.1` 未建模新 SKU 盲插测试**：点击右上 `+ Test PATCH-v02.1: Inject Unmodeled SKU (Auto M-Proto)`，验证动态新商品自动匹配 `SV_MPROTO_BASE_pouch / craft_box.glb` 入槽、更新计价与覆标抽屉，全程 `0 Error`。
3. **Mobile `375px` 上 38% 粘性托盘 + 下 62% `Tap-to-Snap`**：将顶栏 `Viewport` 切为 `Mobile 375px`，滚动下方标本卡时验证上方 6 格托盘保持粘性可见，点 `+ Snap to Bay` 执行瞬吸脉冲且零横向滚动。
4. **`Add This Bundle` 成交零阻塞 + `<=480ms` 合盖封印**：满 3 件后点击右侧 `Add This Bundle`，验证 `0ms` 即时发出请求（按钮与金额零动效），仅左侧托盘并行演示 `<=480ms` 合盖蓝缝封印（勾选 `?sv_motion=off` 时 `0ms` 直切）。

---

## 二、 规则 `r-1` 分档可验证通过口径表

| 档位 | 核验项编号与可验证指标 | 预演态核验结果 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | 唯一修正 H1 `Build Your Everyday Box in Under Two Minutes.`（无五步集团图干扰），`5%/8%/10%` 阶梯计价与 `crossPool <= 2` 准确 | ✓ PASS |
| **`r2` 交互过渡** | 忌口冲突定位、跨页草稿继承及 `Tap-to-Snap` 槽底 `180ms` 脉冲响应流畅，热区 `>= 44px` | ✓ PASS |
| **`r3` 策展舞台** | 全幅暖纸 `Spatial Atelier Desk`（$W/C = 2.52 \ge 2.51$, $\alpha = 15\%$）+ `Hero 3D / Auto M-Proto` 双轨渲染 + `<=480ms` 封箱演礼合规 | ✓ PASS |