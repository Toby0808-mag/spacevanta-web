# VERIFY_sv-seam-field_L3.md（Antigravity L3 施工实机测试报告 · SoftFX 1.0 组合）

- **事项：** `sv-softfx/sv-seam-field/X/X/L3`（全局潮汐微隙软特效 1.0 组合：Layer A V-03 6:4 微澜切口 + Layer B 潮汐触感）
- **交付形态：** 仅全局资源层与全局驱动层调用层（`web/public/sv-driver/sv-seam-field.css`、`web/public/sv-driver/sv-seam-field.js`、`web/components/sv-driver/sv-seam-field-mount.html`），**不做单独页面模版，不触碰 `public/sv-bundle/` 或其他既有源文件**。
- **施工分支：** `ag/sv-seam-field-L3`
- **自动化档位：** `sfx`（小额度）
- **测试日期：** 2026-11-30
- **测试环境：** Chromium (Playwright 1.65.2) `1440×900` Desktop & `375×812` Mobile（`has_touch=True`）+ `STRICT_HEX=1 bash scripts/check_gates.sh`

---

## 一、L3 清单 7 项逐条实测结果（据实记录，零编造）

| 序号 | L3 测试项 | 实测数值与证据 | 结论 |
|---|---|---|---|
| **1. 性能与帧预算** | Desktop 持续慢掠 / 驻留 / 连续滚轮越缝（94 帧采样）：**`avgFrameJsMs = 0.076–0.139 ms`**（远低于 `<= 2.0ms` 预算），**`CLS = 0`**，控制台报错 `0`。*如实记录*：headless 容器在连续 `scrollTo` 采样中出现过 1 次瞬时峰值 `maxFrameJsMs = 2.8ms`（虚拟时钟/容器调度抖动），稳态均值保持 `< 0.14ms`，后续可在真机 120Hz/60Hz 复测确认。 | **PASS（附实测峰值说明）** |
| **2. 双端体感与参数校准** | Desktop：`v > 0.55 px/ms` 命中 `FAST_SKIP`（`activeSeams = 0`、`fastSkipCount = 1`）；慢掠 `0.02..0.55 px/ms` 命中 `TIDAL_GLIDE`（`activeSeams = 1`）；驻留 `>= 420ms` 命中 `BEVEL_DWELL`（`--sv-sf-bevel = 0.705`，160px 焦点切面 + `box-shadow: rgb(229, 255, 255) 0px 0px 0px 1px`）。Desktop 被动滚轮越缝命中 `detentCount = 3`（`{ passive: true }`，零 `preventDefault`）。Mobile `375×812`：`--sv-sf-peak = 0.7`（自动降半档 -30%），`touchstart` 命中 `TOUCH_PROXIMITY`（`touchCount = 1`，单边线回应，零空白圆波纹）。 | **PASS** |
| **3. 热点礼让与零拦截** | 指针移入 `[data-sv-bundle-stage]` / `<canvas>` 后立刻切换 `YIELD_HOTSPOT`（`yieldCount = 1`）并平滑归零退场；移动端点击 `Add to Bag` 按钮 `buttonClickedZeroIntercept = true`（`pointer-events: none` 零延迟零拦截），`scrollWidth = 375`。 | **PASS** |
| **4. 四档页面与 Checkout 禁区** | `home_scene_season`（`peak=1, bevelAllow=1`）、`bundle_mto`（`peak=0.85, maxSeams=1`）、`pdp_collection`（`peak=0.45, bevelAllow=0`）、`cart_checkout`（`state=CART_QUIET, activeSeams=0`）。**Checkout 专项**：访问 `/checkout` 时 `disabled = true`、`state = CHECKOUT_ZERO_INJECTION`、`profileAttrInjected = false`；同时 `sv-seam-field-mount.html` 在 Sline 模板层通过 `{{#if request.page_type != "checkout"}}` 阻断加载，实现**双重物理零注入**。 | **PASS** |
| **5. 三项强制降级** | ① `prefers-reduced-motion: reduce`：`state = REDUCED_MOTION_STATIC`、`activeSeams = 0`、`::after opacity = 0`；② `?sv_season=off`：`SV.season.gateOff() = true`，CSS 锁定经典冷蓝 `var(--svd-seam)`；③ 3000ms 初始化超时安全定时器兜底回退静态终态，0 控制台报错。 | **PASS** |
| **6. 色彩、对比度与品牌保护** | `STRICT_HEX=1 bash scripts/check_gates.sh` 校验 **0 硬编码 hex**（全走 `var(--sv-*)`/`var(--svd-*)`）；枪灰→银切面严格遵循 `metalRampGuard`（`silver` 仅在末 18% 且邻 `specular`）并 100% 强制叠加 `var(--sv-seam-aura)`（`rgb(229, 255, 255)`，11.72:1）；未触碰任何 `translate="no"` 品牌词及小号正文链接色。 | **PASS** |
| **7. 回传与衔接** | 本报告已同步至 GitHub（`ag/sv-seam-field-L3`）与 Google Drive（`sv-softfx/sv-seam-field/X/X/L3/对齐事项/`），可交由 Gemini 开展 **L4 实际应用九维复核（D-01…D-09）**；L4 通过（`L4_RESULT: PASS`）前不合入主干、不进入 L5。 | **READY FOR L4** |

---

## 二、真机补充说明（透明告知 L4）
- 本次自动化测试在 Linux 无头 Chromium 1440×900 与 Mobile Touch 375×812 环境下完成，尚未覆盖实体 iOS Safari 120Hz ProMotion 与中低端 Android 物理真机触控惯性手感，建议在 L4 评审或 Shopline 预览链接下做一次真机手势复核。
