# P2 悬浮光影双入口校准与临界阻尼精修验收报告（VP 沙箱 · `scene-hero-tumbler-choco-motion-light-p2`）

- **REQUEST_ID**: `scene-hero-tumbler-choco-motion-light-p2`
- **APPROVAL_REF**: `requests/P2/scene-hero-tumbler-choco-motion-light-p2.approval.md`（`CAP_APPROVED: 1,680,000` · `TIER_SCOPE_APPROVED: ALL`）
- **BASE_DEPENDENCY**: 严格串行接续 P1（`scene-hero-tumbler-choco-photoreal-p1`，`DeltaE <= 2.0` & 三层闸全绿后启动）
- **SANDBOX_PATH**: `u-runs/ag/VP/P2/scene-hero-tumbler-choco-motion-light-p2/_trial/`
- **DATE**: `2026-12-03`
- **SELF_CHECK_VERDICT**: **PASS（双入口光学、临界阻尼、天地盖代码适配、SHA-256 绑定、单上下文/5 轮 dispose、4 类 V-P5 与 `STRICT_HEX=1` 全绿）**

---

## 一、 双渲染入口 4100K 补光与 PMREM 反射校准实测（消除死黑吞光）

隔离补丁位于 `patches/`：
- 入口 A（点击升维悬浮态）：`patches/sv-driver-hub.p2.js`（`promoteModal` 透传 `skuId / isFoodSku / floatingStudio4100k` 并锁 `MISSWISS` `translate="no" class="notranslate"`）→ `patches/sv-glb-stage.p2.js`（补齐 4100K 五面软箱 PMREM IBL 与双侧暖白 Rim/Fill，彻底移除原冷蓝补光 `0xeef4ff`）。
- 入口 B（标准舞台）：`patches/SVDriver.p2.js` → `patches/sv-driver-studio.p2.js`（同步双侧 4100K Rim/Fill 与 PMREM 反射权重 `0.88 / 0.92`）。

| 商品 / 工况 | `pureBlackPct` | 最暗 2% 像素亮度 | 静息暖冷比 `W/C` | 食品区蓝光溢出 | 对比图证据 |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Tumbler 悬浮态 BEFORE P2** | `5.9400%`（`28,512 px` 死黑） | `0.00` | `11.49` | `0.0%` | `evidence/floating_before_vs_after_tumbler.png`（左） |
| **Tumbler 悬浮态 AFTER P2** | **`0.0000%`**（`0 px`） | **`42.65`** | **`10.67 >= 1.60`** | `0.0%` | `evidence/floating_before_vs_after_tumbler.png`（右） |
| **Tumbler 标准舞台 AFTER P2** | **`0.0000%`**（`0 px`） | **`47.80`** | **`10.28 >= 1.60`** | `0.0%` | `evidence/tumbler_standard_after.png` |
| **Choco 悬浮态 BEFORE P2** | `1.1021%`（`5,290 px` 死黑） | `6.21` | `75.20` | `0.0095%`（染蓝） | `evidence/floating_before_vs_after_choco.png`（左） |
| **Choco 悬浮态 AFTER P2** | **`0.0000%`**（`0 px`） | **`68.85`** | **`>= 1.60`** | **`0.0000%`** | `evidence/floating_before_vs_after_choco.png`（右） |
| **Choco 标准舞台 AFTER P2** | **`0.0000%`**（`0 px`） | **`68.85`** | **`>= 1.60`** | **`0.0000%`** | `evidence/choco_standard_after.png` |

- **溢光面积硬红线**：Tumbler 满 `r3` 溢光 `16.0% <= 40%` 舞台 / `2.4% <= 20%` 视口、`oilBleedPixels = 0`、文字覆盖 `= 0`；Choco 弱 `r3` 仅限外缘托台 `8.2% <= 20%` 舞台 / `1.6% <= 10%` 视口、食品 0 染蓝。

---

## 二、 临界阻尼曲线与 `sv-fx-model.js` 天地盖开盒代码适配实测

证据见 `evidence/p2_dual_entry_damping_and_robustness.json`：

| 交互动作 / 模块 | 落位耗时 | 最大超调 | `?sv_motion=off` | 特殊行为验证 |
| :--- | :---: | :---: | :---: | :--- |
| `tumbler_lid_toggle`（`clip_tumbler_lid_open`） | `400 ms <= 420 ms` | **`0.000°`** | **`0 ms`** | 翻盖 + 掀盖同步平滑无弹跳 |
| `tumbler_relief_inspect`（`clip_tumbler_relief_pan`） | `2400 ms` 检视轨 | **`0.000°`** | **`0 ms`** | **`stoppedImmediatelyOnDrag: true`**（拖拽立即打断） |
| `tumbler_lanyard_sway`（`clip_tumbler_lanyard_sway`） | `420 ms <= 420 ms` | **`0.000°`** | **`0 ms`** | **`nonLoopingSingleSway: true`**（单次阻尼微摆不循环） |
| `choco_story_act_1..4`（`clip_choco_lid_open`） | `400 ms <= 420 ms` | **`0.000°`** | **`0 ms`** | 天地盖垂直掀启 `41 mm` 净空后落位左侧，零穿模 |
| `choco_cutaway_toggle`（`clip_choco_cutaway`） | `400 ms <= 420 ms` | **`0.000°`** | **`0 ms`** | 三层夹心剖面平滑展开/闭合 |
| `sv-fx-model.p2.js` `createSinglePieceElevation` | `<= 400 ms` | **`0.000°`** | **`0 ms`** | 已替换旧硬编码 `lid.position.x = 0.172` 为 **`lift_off_tiandigai`**（`lidClearanceMm: 41.0`、`reset()` 原位复原） |

---

## 三、 SFX-3 绑定、单上下文、5 轮 `dispose()`、4 类 V-P5 与零裸 Hex 核验

- **SFX-3 Profile 与 `REGISTRY.json` 刷新**：`profiles/prod-scene-tumbler-v01.json`、`profiles/prod-scene-choco-v01.json`、`profiles/REGISTRY.json` 已全量对齐 P1 新建 6 份 `.glb` 的 `sha256` 与 `bytes`，实测 **`sha256MismatchCount = 0`**。
- **单 WebGL 上下文切档**：`r3 -> r2 -> r1 -> r3` 全程 **`webglContextCreatedCount = 1`**。
- **5 轮 `dispose()` 内存稳定性**：实测 `maxGeoDrift = 0`、`maxTexDrift = 0`（严格 **`<= ±2`**）。
- **4 类 V-P5 故障注入**：`timeout_3000ms`（真实 `AbortController` `3,001 ms` 触发）、`http_404_missing_glb`、`corrupt_manifest_json`、`webglcontextlost`（`defaultPrevented = true`）→ **`4/4` 静默回退 2D 海报**，`pageErrors = 0`。
- **零裸 Hex（`STRICT_HEX=1`）**：全部 P2 新增/改动代码行 `strictHexNewLines = 0`。
