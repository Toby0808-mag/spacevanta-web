# VP_REPORT_V1.md · `mto-child-v1-interaction-variants-v01`（V1-A 环轨悬浮承托 vs V1-B 阶梯展台拆解 决胜报告）

- **REQUEST_ID**: `mto-child-v1-interaction-variants-v01`（`TYPE: V1` · 分叉自 P1 零穿模托盘与 `sat_01..04_card_mount`）
- **BUDGET_POOL**: `MTO_R2_STANDALONE`（实耗 `~54,000 / 75,000 CAP`；P1+V1 合计实耗 `~146,000 / 225,000 CAP`）
- **SANDBOX_PATH**: `u-runs/ag/VP/V1/mto-child-v1-interaction-variants-v01/_trial/`

---

## 1. V1-A vs V1-B 同机位硬指标实测对比表

| 评测维度 | V1-A（环轨悬浮承托 · `SV_MP_MTO_BLOCK_V1A_v01`） | V1-B（阶梯展台拆解 · `SV_MP_MTO_BLOCK_V1B_v01`） |
| --- | --- | --- |
| 结构与动效机制 | 环绕拉丝蓝缝环轨（`r=0.245m`）+ 4 卫星微倾 `12°`；触碰平滑滑移至前景主位并抬升 `+38mm`（`zeta=1.0`, `320ms`） | 三阶纵深展台 + 触碰母座触发三层垂直拆解（`Form / Finish / Spec`，`zeta=1.0`, `260ms`）同步展开轻预览 |
| 真 LOD 三角面梯度 | **`780 > 538 > 328 tris`**（严守 `<= 800 tris`） | **`778 > 562 > 388 tris`**（严守 `<= 800 tris`） |
| 共享 PBR 材质槽 | **4 槽**（`<= 12`） | **4 槽**（`<= 12`） |
| Worker 卡挂载净空 | `sat_04_card_mount` **`+1.50 mm`（零穿模 PASS）** | `sat_04_card_mount` **`+1.50 mm`（零穿模 PASS）** |
| Desktop `100%` / `200%` 实测帧率 | **`60.0 fps`** / **`60.0 fps`** | **`60.0 fps`** / **`60.0 fps`** |
| Mobile `375px` 实测帧率 | **`60.0 fps`**（无帧率退化） | **`60.0 fps`**（无帧率退化） |
| `?sv_motion=off` / `reduced-motion` | **`0ms` 直切静帧 PASS** | **`0ms` 直切静帧 PASS** |
| 业务与表单红线校验 | 零价格显示（`priceTextDetected = false`）、`embeddedFormCount = 0` | 零价格显示、`embeddedFormCount = 0`（仅轻预览 + 带参 Zero-Reset 导流母模型，Track 3 零 3D） |
| 三层技术闸 A / B / C | **PASS**（`0 Errors / 0 Warnings / pureBlackPct = 0.000%`） | **PASS**（`0 Errors / 0 Warnings / pureBlackPct = 0.000%`） |

---

## 2. 工程侧客观对比结论（供 Gemini L4 复核与用户决胜参考）

1. **V1-A（环轨悬浮承托）优势**：焦点集中度极高——单卡滑移至前景主位抬升 `+38mm` 后，移动端 `375px` 屏下真实商品卡阅读面积更宽裕、单手点按动线最短，极适合**首页 Hot Child 快速浏览商品卡**。
2. **V1-B（阶梯展台拆解）优势**：定制工艺叙事感极强——一次触碰即可直观理解 `Form / Finish / Spec` 三层定制维度，并通过带参 `Zero-Reset` 链接无缝衔接到独立页母模型（无内嵌表单负担）。
3. **对比图清单（`compare/`）**：
   - 同机位 100%：`compare_v1a_vs_v1b_100pct.png`
   - 同机位 200% HiDPI：`compare_v1a_vs_v1b_200pct.png`
   - Mobile `375px` 实机对比：`compare_v1a_vs_v1b_mobile_375px.png`
   - 驱动补丁：`patches/v1a_orbital_hover_driver.js`、`patches/v1b_stepped_explode_driver.js`（零裸 hex）
