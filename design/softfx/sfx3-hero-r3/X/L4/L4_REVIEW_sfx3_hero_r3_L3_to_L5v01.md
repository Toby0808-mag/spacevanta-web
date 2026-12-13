# L4 软特效设计复核报告 · 空间 1 Wave 1B（软特效侧 `F / SFX-3`：`sfx3-hero-r3`）

- **复核阶段**：`L4`（设计态 L3 预演与 `03 v2.0 §4` 必测项核验 -> 签发不可变 `L5@v01` 施工对齐稿）
- **DESIGN_L4_RESULT**: `PASS_FOR_L5_SIGN_OFF`
- **所属 SFX 编号（必填 `17 v1.0 §6`）**：**`SFX-3`（全局模型特效 · `web/public/sv-driver/fx/model/`）**
- **归属节点（三端固定树 `11 v2.0 §2`）**：`sv-softfx/sfx3-hero-r3/X/X/L4/对齐事项/`
- **仓库设计区镜像**：`design/softfx/sfx3-hero-r3/X/L4/`
- **配额声明（`15 v5.0`）**：`ASSET: F-softfx` · `CLASS: PRECISION` · Standard 单次封顶内直跑（`<= 1.10%` / `<= 12` 步，`OVER_STANDARD: 否`，独立计入 F 软特效周池 12%，当前余量 `> 10.0%`）。

---

## 一、 `03 v2.0` 核心规则与 `SFX-3` 必测项复核表

| 核验编号 | 协议条款 | 复核结果与证据 | 裁决 |
| :---: | :--- | :--- | :---: |
| **S-01** | `C7` 唯一驱动层 & `C4` 包体预算 | 100% 复用并轻量扩展 `web/public/sv-driver/fx/model/sv-fx-model.js` 与 `fx/REGISTRY.json`（禁建第二套驱动）；新增预设与配置压缩总重 `<= 14 KB gz << 30 KB gz` | **PASS** |
| **S-02** | `§3.3A` `ZONE × INTENSITY` 隔离 | 明确登记 `Z3 -> I3`、`Z4 -> I2`、`Z2 -> off(I0)`、`Z1 -> I0`（零动效且与 `Z3` 物理间距 `>= 20px`）、`Z0 Checkout` 零加载 | **PASS** |
| **S-03** | `C11` 层次感与 DNA 嵌合 | 双程序化光棚预设（4800K 窗光掠射 + 4000K 纯暖聚光）+ 单颗升坛 45% 压暗景深 + 外框有界缝光；100% 走 `RES-01` 语义令牌，零平面敷衍动效 | **PASS** |
| **S-04** | `C2 / C3 / C9` 开关、减动效与分档 | 严格挂载 `sv_fx_enabled / sv_fx_model / sv_fx_pdp_tier` 多语言开关；`prefers-reduced-motion` / `?sv_motion=off` / `P-C` 下三拍独白 `0ms` 同步直出 | **PASS** |
| **S-05** | `§4` 五类故障注入静默回退 | L3 工作台已验证 `F1`（缺挂点）、`F2`（SHA 不匹配）、`F3`（JSON 404/损坏）、`F4`（`>3000ms` 超时）、`F5`（`webglcontextlost`）`5/5` 静默回退 `r1 / S0`，`uncaughtErrors === 0` | **PASS** |
| **S-06** | T3 第 3 款 `r3` 接力钩子 | 驱动层内置 `ViewportFocusRelay` 互斥接力并预留 `profiles/scene-bundle-hero-r3.slot.json`，严守每屏 `Hot <= 3`、全站 `<= 4` | **PASS** |

---

## 二、 复核结论与放行签发

软特效侧 `SFX-3` 复核全绿通过（`DESIGN_L4_RESULT: PASS_FOR_L5_SIGN_OFF`），**正式批准签发不可变施工对齐手册 `L5_sfx3_hero_r3_v01_手册.md`**，与模型侧 `L5@v01` 协同施工。
