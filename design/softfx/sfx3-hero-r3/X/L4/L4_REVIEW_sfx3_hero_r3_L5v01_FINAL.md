# L4 工程终审复核报告 · 空间 1 Wave 1B（软特效侧 `F / SFX-3`：`sfx3-hero-r3` · `L5@v01`）

- **L4_RESULT: PASS**
- **ITEM**: `softfx/sfx3-hero-r3`
- **SFX_SCOPE**: **`SFX-3`（全局模型特效 · `web/public/sv-driver/fx/model/`）**
- **TARGET_BRANCH**: `ag/hero-r3-wave1B-v01`
- **TREE_PATH**: `sv-softfx/sfx3-hero-r3/X/X/L5@v01/正式交付/`
- **L5_REF**: `design/softfx/sfx3-hero-r3/X/L5/v01/L5_sfx3_hero_r3_v01_手册.md`（同步三端路径 `sv-softfx/sfx3-hero-r3/X/X/L5@v01/正式交付/L5_sfx3_hero_r3_v01_手册.md`）
- **VERIFY_REF**: `verify/ag/VERIFY_hero_r3_wave1B_v01.md`
- **QUOTA_AUDIT**: `ASSET: F-softfx` · `CLASS: PRECISION` · Standard 单次封顶 `<= 1.10% / <= 12 步`；实测未超额（`OVER_STANDARD: 否`，按实提报 `~0.85% / 8 步`，独立计入 F 软特效周池 `12%`）
- **REVIEWER**: Gemini（软特效终审复核）
- **REVIEWED_AT**: 2026-12-03

---

## 一、 `03 v2.0` 软特效核心条款与增量源码终审表

直接审查 `chat_increment_hero_r3_wave1B_v01.zip` 内 `sv-fx-model.js`（v1.2.0）、2 份 presets、3 份 profiles 与 `REGISTRY.json`，逐条核验结果如下：

| 审查项 | `03 v2.0` & `L5@v01` 硬红线 | 实机代码与测试证据核验 | 裁决 |
| :--- | :--- | :--- | :---: |
| **C7 单驱动与包体预算** | 仅扩展 `sv-fx-model.js`，禁建第二套驱动；新增总量 `<= 14 KB gz << 30 KB gz` | `sv-fx-model.js` v1.2.0 保持唯一运行时，新建 JS 驱动数 `= 0`；新增 JS+JSON 总重 `10,549 B`（`10.30 KB gz`） | **PASS** |
| **§3.3A 区域与强度隔离** | `Z0` Checkout 熔断；`Z1` 零动效且与 `Z3` 间距 `>= 16 px`；`Z2` 默认 `I0`；`Z4` 压制溢光 | `isCheckoutRoute()` 实测触发 `checkout_z0_blocked`；`resolveZoneIntensity()` 对 `Z0/Z1/Z2/Z4` 及 `P-B/P-C` 锁死 `allowAura=false`；`Z1` 按钮 `0s / none`，垂距 `20 px` | **PASS** |
| **C11 层次与 DNA 纯净度** | 4800K 窗光掠射 + 4000K 纯暖聚光（食物区 `0.0%` 蓝光）+ 45% 暗场 + 三拍独白；零裸色值 | 令牌全走 `var(--svd-seam)` / `var(--svd-seam-aura)` 与安全 `rgb()`；食物区 `foodZoneBlueBleedPct === 0.0%`；源码 `bareHex = 0`、DOM 安全零拼接 | **PASS** |
| **C2/C3 开关与减动效** | 严守 `sv_fx_enabled` / `sv_fx_model` / `sv_fx_pdp_tier`；减动效与 `P-C` `0 ms` 直出 | `isSwitchEnabled()` / `isReducedMotion()` / `detectCapabilityTier()` 全部接通；减动效三拍 `[0, 0, 0] ms` 直出 | **PASS** |
| **§4 五类故障静默回退** | `F1` 缺挂点、`F2` SHA 错配、`F3` JSON 异常、`F4` `>3000ms` 超时、`F5` `webglcontextlost` | 5/5 实机注入全部静默退回 `r1 / s0_poster`，`uncaughtPageErrors === 0` | **PASS** |
| **T3 第 3 槽位预留钩子** | `ViewportFocusRelay` 预留 `scene_bundle_hero_r3` 不触发下载，严守每屏 `Hot <= 3` | `scene-bundle-hero-r3.slot.json` 标记 `RESERVED_SLOT_3` + `auto_download: false`，强行 focus 不激活，热数 `<= 3`（按用户指令待 Wave 1C 复核后再启用） | **PASS** |

---

## 二、 终审裁决

空间 1 · Wave 1B 软特效侧 `SFX-3`（`sfx3-hero-r3`）**终审全绿通过（`L4_RESULT: PASS`）**，准予随模型侧同步签发 `FINAL.md` 并执行三端封盘交付。
