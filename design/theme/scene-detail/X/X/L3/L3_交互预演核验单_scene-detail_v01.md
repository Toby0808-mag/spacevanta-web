# L3 交互预演与 r 档通过口径核验单：`sv-theme/scene-detail`

- **标准交付树路径（`11 §2`）**：`sv-theme/scene-detail/X/X/L3/预演与实测/L3_交互预演核验单_scene-detail_v01.md`
- **对应交互预演文件**：`sv-theme__batch1__L3__交互预演工作台_v01.html` → 顶部页签 `1A · scene-detail (/routines/* · r3)`
- **对象与精度分级（`17 §1–§2` · 规则 `r-1`）**：`KIND: W` ｜ 目标档位 `r1 → r2 → r3`（`viewMode: "scene_hybrid"`，`S0` `T1-A` 2D → `S3` `Child_Tray_B_lod1.glb`）

---

## 一、 交互预演可操作验收路径

1. **`S0 → S3` 升维与 3000ms 超时静默回退**：点击舞台下方 `Elevate S0 Poster → S3 Interactive Tray` 预演按需升维；将顶栏 `r-Tier Chain` 切至 `3000ms Timeout / WebGL Lost → T1-A`，验证零报错静默退回静态暖纸海报。
2. **原地 `CLS = 0` 双态覆标抽屉与 `G-0` 只读条**：依次点击 `BAY 01..05`，验证左栏下方 `What Arrives at Your Door` 原地刷新源头原袋说明、目标市场法定覆标标准（US 21 CFR / UK FSA / CA CFIA EN-FR）及 `G-0` 报告号，右侧 `Z1` 决策栏纹丝不动。
3. **第 6 格 `T3-A ↔ T3-B` 与四向出口**：悬停 `BAY 06 · BONUS` 验证 `+$0 Privilege` 试吃位与满箱 `10%` 提示切换；点击底部 `Complete the Corner` 验证携带尺寸预设直跳 `mto` 对应 Track B 槽位并同步刷新板块 2/3。

---

## 二、 规则 `r-1` 分档可验证通过口径表

| 档位 | 核验项编号与可验证指标 | 预演态核验结果 |
| :--- | :--- | :--- |
| **`r1` 静态基线** | `S0` 首屏 `0 WebGL · 0 GLB`；`Take This Set`（`Z1`）按钮零动效、`0ms` 异步派发 + 3 次连点幂等锁；单品拆买列表正常可用 | ✓ PASS |
| **`r2` 交互过渡** | 槽位点选联动 `T4-A`（Desktop 双栏）/ `T4-B`（Mobile `375px` 单栏）覆标抽屉，`CLS = 0.000`，`G-0` `llmCallsCount === 0` | ✓ PASS |
| **`r3` 交融热态** | 挂载同源降级 `Child_Tray_B_lod1`（Mobile 自动切 `T2-B` 烘焙底影），异常/超时 `<=3000ms` 100% 静默回退 `T1-A` | ✓ PASS |