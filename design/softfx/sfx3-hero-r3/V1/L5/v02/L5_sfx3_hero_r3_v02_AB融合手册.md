# L5@v02 不可变正式施工与封盘手册（A/B 双方向融合版）· 空间 1 Wave 1B（软特效侧 `F / SFX-3`：`sfx3-hero-r3`）

- **文档地位（`11 v2.0` & `03 v2.0`）**：本手册为 Wave 1B 软特效侧在 V1 跑测通过后正式转正的 **唯一不可变基准（`L5@v02`）**；原 `L5@v01` 永久保留不修改。
- **所属 SFX 编号（必填 `17 v1.0 §6`）**：**`SFX-3`（全局模型特效 · `web/public/sv-driver/fx/model/`）**
- **三端权威路径**：
  - Google Drive / 三端主树：`sv-softfx/sfx3-hero-r3/X/V1/L5@v02/正式交付/L5_sfx3_hero_r3_v02_AB融合手册.md`
  - GitHub 仓库保护区：`design/softfx/sfx3-hero-r3/V1/L5/v02/L5_sfx3_hero_r3_v02_AB融合手册.md`

---

## 一、 唯一运行时与外置配置冻结清单（`sv-fx-model.js` v1.3.0）

| 文件路径 | 版本 / 哈希基线 | 正式融合 `L5@v02` 锁定要求 |
| :--- | :--- | :--- |
| `web/public/sv-driver/fx/model/sv-fx-model.js` | `v1.3.0`（唯一主驱动，新建驱动数 `= 0`） | 内置 `createOpticalScaleFusion`（`setFusionMode` / `setBrewLevel` / `resetToA`），整类累计 `13.12 KB gz <= 14.00 KB gz << 30 KB gz`；完整保留 `SinglePieceElevation`、`ThreeBeatMonologue`、`ViewportFocusRelay` |
| `web/public/sv-driver/fx/model/presets/optical-inner-gauge-ab-fusion.json` | `schema_version: "1.0.0"`（SHA-256 `2fc24073...`） | 组合 `4800K` 外壁窗光掠射 + `4000K` 内胆饮品暖光（`foodZoneBlueBleedPct === 0.0%`）+ 局部剖切面参数（`seamCutLinePx: 1.5`、`maxStagePct <= 16%`、`maxViewportPct <= 2.5%`） |
| `web/public/sv-driver/fx/model/profiles/prod-scene-tumbler-v01.json` | 绑定 V1 3 级 LOD 精确 `SHA-256` | **正式融合收口微调**：将 `"l5_version"` 由 `"L5@v01"` 升格为 **`"L5@v02"`**，保留 `"variant": "V1_AB_FUSION"`、`"v1_preset_ref"`、`required_anchors`（含 `SVFX_tumbler_optical_gauge` & `HS_TUMBLER_SCALE_01..04`）与 4 档 `optical_scale_levels` |
| `web/public/sv-driver/fx/REGISTRY.json` | `svfx-prod-tumbler-v01` 条目更新 | 登记 `l5_version: "L5@v02"`、`driver_version: "1.3.0"`；`svfx-prod-choco-v01`（`L5@v01`）与 `svfx-scene-bundle-hero-r3`（`RESERVED_SLOT_3`）零改动 |

---

## 二、 不可变运行红线（封盘复检）

1. **`ZONE × INTENSITY` 硬隔离**：`Z0` Checkout 绝对熔断、`Z1` 成交区锁死 `I0` 零动效且与 `Z3` 物理垂距 `>= 16 px`（实测 `20 px`）、`Z2` 默认 `I0`、`Z4` 与 `P-B/P-C` 自动关闭 `meniscusAuraActive`；
2. **减动效与低端机**：`prefers-reduced-motion` / `?sv_motion=off` / `P-C` 档 `transitionMs === 0` 且 `meniscusAuraActive === false`；
3. **五类故障静默回退**：`F1–F5` 任意触发均 `try/catch` 静默退回纯 A `r1` 基线或 `S0` 同源冷图海报，`uncaughtPageErrors === 0`。
