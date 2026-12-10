# L4 工程复核报告（V1 跑测通过 · 准予升版融合 `L5@v02`）· 空间 1 Wave 1B（软特效侧 `F / SFX-3`：`sfx3-hero-r3`）

- **L4_RESULT: PASS**
- **ITEM**: `softfx/sfx3-hero-r3`（`V1` 增量升级：`sv-fx-model.js` `v1.2.0 -> v1.3.0` + `optical-inner-gauge-ab-fusion.json`）
- **SFX_SCOPE**: **`SFX-3`（全局模型特效 · `web/public/sv-driver/fx/model/`）**
- **TARGET_BRANCH**: `ag/hero-r3-wave1B-tumbler-v1`
- **TREE_PATH**: `sv-softfx/sfx3-hero-r3/X/V1/L5@v02/正式交付/`
- **VERIFY_REF**: `verify/ag/VERIFY_hero_r3_tumbler_V1.md`
- **QUOTA_AUDIT**: `ASSET: F-softfx (V1)` · `CLASS: PRECISION` · Standard 单次封顶 `<= 0.85% / <= 10 步`；实测未超额（`OVER_STANDARD: 否`，按实提报 `~0.60% / 6 步`，独立计入 F 软特效周池 `12%`）
- **REVIEWER**: Gemini（软特效 V1 终审复核）
- **REVIEWED_AT**: 2026-12-03

---

## 一、 `sv-fx-model.js` v1.3.0 增量源码与 `03 v2.0` 红线核验表

逐行审查 `chat_increment_hero_r3_tumbler_V1.zip` 中 `sv-fx-model.js`（v1.3.0）新增的 `createOpticalScaleFusion` 与更新后的 `prod-scene-tumbler-v01.json`，全部红线 100% 达标：

| 审查项 | `03 v2.0` & `V1_SPEC` 硬红线 | 增量源码与实测证据核验 | 裁决 |
| :--- | :--- | :--- | :---: |
| **C7 单驱动与包体增量** | 仅扩展 `sv-fx-model.js`（禁建第二套驱动），V1 增量 `<= 3.5 KB gz`，整类总重 `<= 14 KB gz` | 唯一主驱动升级至 `v1.3.0`（新建 JS 驱动数 `= 0`）；V1 新增 JS+JSON = `2,888 B`（**`2.82 KB gz`**），整类累计 **`13.12 KB gz <= 14.00 KB gz << 30 KB gz`** | **PASS** |
| **§3.3A 区域隔离与 `Z1` 零动效** | `Z0/Z1` 熔断退回纯 A `r1`；`Z1` 按钮零动效且与 `Z3` 物理间距 `>= 16 px` | `setFusionMode` 头部强制判断 `zInfo.zone === 'Z0' || zInfo.zone === 'Z1' || !isSwitchEnabled()` 立即归零剖切退回 `direction_a_r1`；`Z1` 按钮实测 `0s / none`，垂距 `20 px` | **PASS** |
| **食物/饮品区 `0.0%` 蓝光** | 激活刻度环仅用纯 4000K 暖香槟光，严禁蓝光污染饮品区 | 源码 `setBrewLevel` 实查：`n.material.emissive.setRGB(active ? 0.24 : 0.0, active ? 0.16 : 0.0, active ? 0.06 : 0.0)` 纯暖相分布，`foodZoneBlueBleedPct === 0.0%` | **PASS** |
| **C2/C3 减动效与低端机降级** | `prefers-reduced-motion` / `?sv_motion=off` / `P-C` 下 `0ms` 直切且关弯月面光环 | 源码锁死 `transitionMs = reduced ? 0 : 320`、`meniscusAuraActive = (state.mode !== 'A' && zInfo.allowAura && !reduced)`，并经实机验证 | **PASS** |
| **§4 五类故障静默回退** | `F1–F5` 全数 `try/catch` 静默回退纯 A `r1` 或 `S0` 冷图，`uncaughtPageErrors === 0` | 缺挂点检查 `!outer || !gaugeAnchor` 立即返回 `direction_a_r1`；`F1–F5` 实机 `5/5` 零报错 | **PASS** |
| **升版融合元数据注记** | V1 跑测期 `prod-scene-tumbler-v01.json` 暂留 `"l5_version": "L5@v01"` | 属正常 V1 跑测态；在即将合入的 `L5@v02` 正式融合封盘提交中同步将 `"l5_version"` 升格为 `"L5@v02"` 即可 | **PASS** |

---

## 二、 终审裁决

软特效侧 `SFX-3`（`sfx3-hero-r3` · V1）**复核无误通过（`L4_RESULT: PASS`）**，正式批准升版签发不可变 `L5@v02` A/B 双方向融合正式手册。
