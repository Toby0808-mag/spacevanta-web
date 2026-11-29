# TV-01 网页模版固定变体实跑报告（V1 · 正式交付前固定一轮变体）

- **申请单：** `requests/V1/mto-tv-01.request.md`（Gemini `VERDICT: PASS`，用户 `.approval.md` 同步签发）
- **试验隔离路径：** `u-runs/ag/VP/V1/mto-tv-01/_trial/`（`sv-mto/mto-tv01-override.css`，零改主干与固定路径）
- **CAP 消耗：** `48,200 / 75,000`（`template` 档 `POOL_FOLLOWUP`）

## 1. 核心改进与实测证据
1. **D-08 / D-09 严格对齐**：Desktop `1440×900` 保持 `Trust → Motivate → Remember` 顺序、舞台下方 `16px` `mto-whisper-i1`（`0ms ≤ 80ms`）与 3 行有序 `<h2>/<h3>` SEO；Mobile `375×812` 模型上方严格 `≤ 2` 小行、`overflowX = 0`、方案 D1 底部 `safe-area` 吸附栏与右下 `G-0` 虚线圈零裁切。
2. **原位确认条与品牌保护**：`TV01_submit_in_place_ack.png` 实测 `ackVisible = true`、`ackBg = rgb(237, 243, 236)`（`#EDF3EC`）、`scrollY = 0`（`CLS = 0`）；全处 `SpaceVanta` / `Space Vanta` 均已标注 `translate="no" class="notranslate"`。
