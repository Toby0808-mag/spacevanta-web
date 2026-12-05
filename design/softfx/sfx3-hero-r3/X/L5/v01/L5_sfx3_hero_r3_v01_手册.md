# L5@v01 不可变施工对齐手册 · 空间 1 Wave 1B（软特效侧 `F / SFX-3`：`sfx3-hero-r3`）

- **文档地位（`11 v2.0` & `RES-06`）**：本手册为空间 1 · Wave 1B 门面重度 `r3` 双模型外置软特效层的**唯一不可变施工依据（`L5@v01`）**。
- **所属 SFX 编号（必填 `17 v1.0 §6`）**：**`SFX-3`（全局模型特效 · `web/public/sv-driver/fx/model/`）**
- **三端权威路径**：
  - Google Drive / 主树：`sv-softfx/sfx3-hero-r3/X/X/L5@v01/正式交付/L5_sfx3_hero_r3_v01_手册.md`
  - GitHub 仓库保护区：`design/softfx/sfx3-hero-r3/X/L5/v01/L5_sfx3_hero_r3_v01_手册.md`
- **协同模型手册**：`sv-models/商品模型/hero-r3-wave1B/X/X/L5@v01/正式交付/L5_hero_r3_wave1B_v01_手册.md`
- **配额护栏（`15 v5.0`）**：`ASSET: F-softfx` · `CLASS: PRECISION` · Standard 单次封顶内直跑（**`<= 1.10%` / `<= 12` 步**，`OVER_STANDARD: 否`，独立计入 F 软特效周池 12%）。

---

## 一、 唯一驱动复用与新增配置清单（严守 `C7` 零第二套驱动）

施工方只能在 `web/public/sv-driver/fx/` 下轻量扩展，严禁新建平行驱动或引入外链 CDN（整类 JS + 新增配置压缩总重 `<= 14 KB gz << 30 KB gz`）：

| 文件路径 | 操作类型 | 职责与核心字段要求 |
| :--- | :---: | :--- |
| `web/public/sv-driver/fx/model/sv-fx-model.js` | **轻量扩展** | 保持唯一模型特效运行时入口；新增：`SinglePieceElevation`（按 `mesh_choco_NN` 独立升坛居中 + 45% 压暗）、`ThreeBeatMonologue`（`Z3` 三拍独白 + 减动效 0ms 直出）、`ViewportFocusRelay`（`IntersectionObserver` 视口焦点互斥接力，保证每屏 `Hot <= 3`、全站 `<= 4`） |
| `web/public/sv-driver/fx/model/presets/natural-daylight-grazing-4800k.json` | **新建** | 随行杯 A 方向共享光棚预设：4800K 自然窗景漫射 + 随方位角阻尼滑移（`0.18`）的掠射高光带 + `SVFX_tumbler_rim_aura` 有界溢光（`<= 18%` 舞台、`<= 3%` 视口，仅 `P-A / r3 / Z3`） |
| `web/public/sv-driver/fx/model/presets/warm-atelier-4000k-food.json` | **新建** | 巧礼盒共享光棚预设：4000K 纯暖聚光（`food_zone_blue_bleed === 0.0%`）+ 非焦点 45% 暖灰暗场（`dimFactor: 0.45`）+ 外框 `SVFX_choco_wood_seam` 物理隔离缝光 |
| `web/public/sv-driver/fx/model/profiles/prod-scene-tumbler-v01.json` | **新建** | 绑定 `model_sha256`、`schema_version: "1.0.0"`、引用 4800K 预设、定义 `HS_TUMBLER_01..06` 多市场文案、`clip_lid_peek` 与 `P4-01` 入盒桥接 |
| `web/public/sv-driver/fx/model/profiles/prod-scene-choco-v01.json` | **新建** | 绑定 `model_sha256`、`schema_version: "1.0.0"`、引用 4000K 预设、定义 `HS_CHOCO_01..12` 绑定 `mesh_choco_01..12` 三拍独白与 `HS_CHOCO_13..16` 工艺/检定及 US/GB/HK/CA 四站门控表 |
| `web/public/sv-driver/fx/model/profiles/scene-bundle-hero-r3.slot.json` | **新建（预留）** | 第 3 款 Scene&Bundle 专属 `r3` 模型的标准化占位接力槽配置（`status: "RESERVED_SLOT_3"`），供 `ViewportFocusRelay` 识别注册而不触发实际下载 |
| `web/public/sv-driver/fx/REGISTRY.json` | **更新** | 登记 `svfx-prod-tumbler-v01`（`ACTIVE`）、`svfx-prod-choco-v01`（`ACTIVE`）与 `svfx-scene-bundle-hero-r3`（`RESERVED_SLOT_3`），注明 `tier: "r3"`、`ZONE` 与 `INTENSITY` |

---

## 二、 `ZONE × INTENSITY`、开关与减动效强契约

1. **区域与强度强制映射**：
   - 首页/品牌页中心展区：`ZONE = Z3`、`INTENSITY = I3`（`P-A -> r3`、`P-B -> r2`、`P-C -> r1`）；
   - 导购入口卡：`ZONE = Z4`、`INTENSITY = I2`（自动屏蔽有界溢光）；
   - PDP 媒体槽：`ZONE = Z2`，受主题设置 `sv_fx_pdp_tier` 控制（默认 `off -> I0`，显式开启 `weak` 时最高 `I1`）；
   - 价格/库存/加购区：`ZONE = Z1`，**绝对锁死 `I0` 零动效**且与 `Z3` 动态文案保持 `>= 16 px` 物理间距；
   - Checkout（`Z0`）：驱动脚本零加载、零执行。
2. **`C2` 六项分类开关与减动效**：
   - 监听 `sv_fx_enabled` 与 `sv_fx_model`（走 Shopline 多语言 locale 键），任一关闭即刻不加载外置特效，模型退回 `r1` 基线可用态；
   - 命中 `prefers-reduced-motion: reduce`、`?sv_motion=off`、`saveData`、`deviceMemory <= 2`、`hardwareConcurrency <= 2` 任一条件时，`ThreeBeatMonologue` 三拍延迟归零（`0ms` 静态直出），升坛位移直接落终态。

---

## 三、 五类故障注入 100% 静默回退实现与测试要求（`03 v2.0 §4`）

`sv-fx-model.js` 所有异步加载、哈希校验与节点绑定逻辑必须包裹在 `try/catch` 内，仅允许输出 `console.warn` 级别观测日志（严禁 `throw` 未捕获异常或弹出用户报错）：

1. **F1（缺失命名挂点）**：节点查询返回 `null` 时跳过该挂点特效或回退 `r1`，其余热点与模型渲染不受影响；
2. **F2（`model_sha256` 不匹配）**：与 `MODEL_MANIFEST.json` 比对不一致时立即禁用外置 Profile，退回 `r1` 纯净本体；
3. **F3（Profile 404 / 503 / 损坏 JSON）**：捕获网络与 `JSON.parse` 异常，静默退回 `r1`；
4. **F4（`> 3000 ms` 硬超时）**：使用 `AbortController` 在 `3000 ms` 强制熔断，静默退回 `r1` 或 `S0` 同源冷图海报；
5. **F5（`webglcontextlost`）**：监听 `<canvas>` `webglcontextlost` 并调用 `event.preventDefault()`，立即切回同源 4000K 冷图海报，页面零白屏、零中断滚动。
