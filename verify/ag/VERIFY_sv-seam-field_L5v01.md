# VERIFY_sv-seam-field_L5v01.md（Antigravity L5@v01 正式施工验收报告）

- **事项：** `sv-softfx/sv-seam-field/X/X/L5@v01`（全局潮汐微隙软特效 1.0 组合）
- **依据清单：** `L5_正式施工交付清单_v01.md`（`L4_RESULT: PASS`，已获「批准施工」）
- **施工分支：** `ag/sv-seam-field-L5v01`
- **验证日期：** 2026-11-30
- **验证环境：** Chromium (Playwright 1.65.2) `1440×900` Desktop & `375×812` Mobile（`has_touch=True`）+ `STRICT_HEX=1 bash scripts/check_gates.sh`

---

## 一、L5@v01 全项定型核验

| 核验项 | L5@v01 要求 | 实测证据 | 结论 |
|---|---|---|---|
| **1. 固定路径与交付形态** | `web/public/sv-driver/sv-seam-field.{css,js}` + `web/components/sv-driver/sv-seam-field-mount.html`；不做单独模版；不动 `public/sv-bundle/` 等既有固定路径 | 新增 3 个全局驱动文件，0 改动既有源文件，0 `_trial/` 残留 | **PASS** |
| **2. `window.SV.seamField` 六项 API** | `init()` / `refresh()` / `setProfile()` / `yieldHotspot()` / `getState()` / `destroy()`，永不抛错 | `version = 1.0.0-L5v01`、`initIdempotent = true`、未知 profile 回退 `pdp_collection`、`yieldHotspot(true) -> YIELD_HOTSPOT`、`destroy() -> DESTROYED`、重 `init()` 正常恢复；保留 `window.SpaceVanta.driver.seamField` 别名 | **PASS** |
| **3. `IntersectionObserver` 休眠裁剪 + 600ms 空闲挂起** | `rootMargin: "120px 0px"` 视口外休眠，空闲 >600ms 或 `visibilityState === "hidden"` 挂起 `rAF` | 4 条接缝中视口外 2800px 节点自动裁剪（`seamCount = 4, visibleSeams = 3`）；`ioCulledVisible = true` | **PASS** |
| **4. 四档双端精确权重（L5 §3.2）** | Desktop `1.00 / 0.85 / 0.45 / 0.00`；Mobile `0.70 / 0.60 / 0.32 / 0.00`；`pdp_collection` `bevelAllow = 0` | Desktop 实测 `1 / 0.85 / 0.45`（`bevelAllow = 0`）；Mobile 实测 `0.7 / 0.6 / 0.32`、`scrollWidth = 375` | **PASS** |
| **5. 枪灰面光晕与零硬编码 Hex** | `data-sv-seam-metal="true"` 100% 强制叠加 `var(--sv-seam-aura)`；`STRICT_HEX=1` 通过 | `metalShadow = rgb(229, 255, 255) 0px 0px 0px 1px`（11.72:1）；`STRICT_HEX=1 bash scripts/check_gates.sh` 0 裸 hex | **PASS** |
| **6. Checkout 双重物理零注入** | 模板层 `{{#if request.page_type != "checkout"}}` + 运行时 `/checkout` 硬阻断 | 访问 `/checkout` 实测 `disabled = true, state = CHECKOUT_ZERO_INJECTION, activeSeams = 0` | **PASS** |
| **7. 默认连接登记（L5 §2.3）** | `links/LINKS.md` 登记 `LINK\|sv-seam-field\|page\|web/public/sv-driver/sv-seam-field.js\|LINKED\|-\|...` | 已登记并通过 `scripts/links_check.py` 校验 | **PASS** |

---

## 二、合入前真机抽检提醒（对应 L5 §6-4）
- 请在将对话端纯代码增量包上传至 Shopline 预览主题后、`批准合入` 前，于实体 iOS Safari（120Hz）与 Android 手机各做 1 分钟真机拇指慢滑、轻触及加购点击抽检；待 `design/sv-seam-field-L4-L5v01` 合入 `main` 后即可补签 `FINAL.md` 完成最终合入闭环。
