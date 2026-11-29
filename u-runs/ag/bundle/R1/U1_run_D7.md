SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D7
POOL: DIRECTIONS
TOKENS_USED: 47000
RESULT: 有结论·正向

# U1 运行记录 · D7（Cold P2 90° 俯视 2D 映射卡色差校准 ΔE≤2 与 375px 首屏体积优化）

## 1. 方向假设与 E0 红线核对
- **目标**：采用与 `S3` 热舞台完全同源的 4000–4200K 五面柔光箱 IBL + `ACESFilmicToneMapping (exposure = 1.14)` 渲染管线生成 90° 俯视 Cold P2 2D 映射卡并压制为轻量 WebP，消除 `S0 → S2 → S3` 升维倾转色差闪跳，同时大幅压缩 375px 移动端首屏 LCP 体积。
- **E0 红线守卫**：`S0` 严格保持 `0 WebGL / 0 GLB / 0 阴影 / 0 旋转`；375px 零横滚；严守 D-09 顺序（`Trust → Motivate → Remember`）。

## 2. 沙箱产出与实测结果
- 6 张校准映射卡：`u-runs/ag/bundle/R1/D7/cold-p2-01..06_calibrated.webp`（单张 `4,192 B`，6 张合计 `25,152 B`）
- 色差对比图：`u-runs/ag/bundle/R1/D7/compare_D7_S0_to_S3_deltaE.png`
- 量化报告：`u-runs/ag/bundle/R1/D7/d7_cold_p2_report.json`

| 指标 | 基线（旧 6 张 PNG） | D7 沙箱校准（6 张 WebP） | 改善幅度 / 门禁判定 |
|---|---:|---:|---|
| 6 张 Cold P2 首屏图总体积 | `156,524 B` (`152.9 KB`) | **`25,152 B` (`24.6 KB`)** | **净降 `131,372 B`（`-83.9%`）** · PASS |
| `S0 → S3` 背景暖纸色差 `ΔE2000 (paper_bg)` | `4.235` | **`0.237`** | `≤ 2.0` · PASS |
| `S0 → S3` 托盘主体色差 `ΔE2000 (tray_center)` | `2.132` | **`0.261`** | `≤ 2.0` · PASS |
| `S0 → S3` 全画幅均值色差 `ΔE2000 (overall)` | `1.489` | **`0.146`** | `≤ 2.0` · PASS |
| `S0` WebGL 画布数 / GLB 请求数 | `0 / 0` | **`0 / 0`** | 严格零 WebGL · PASS |
| 375px 移动端 `scrollWidth` & D-09 顺序 | `375px` / `T→M→R` | **`375px` / `Trust→Motivate→Remember`** | 零横滚 · PASS |

## 3. 停止条件与 U3 建议
- 达到早停条件：「实测 `max ΔE2000 = 0.261 ≤ 2`、375px 零横滚且首屏体积净降 `-83.9%` 即停」。
- **建议批复**：`批准 U3-D7`。

## R1 增补 · 协议 v3.0+11/12/13（2026-11-29，方向单 D9 增补版）
- 增补核对：Cold P2 映射卡是 WebP，不是 .glb，不进 MODEL_MANIFEST；S0 仍是 0 WebGL / 0 GLB（未改动）。复核了 7 张 D7 资产的 SHA256SUMS。
