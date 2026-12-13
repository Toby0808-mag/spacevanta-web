# L4 九维设计复核报告 · 空间 1 Wave 1C（模型侧 `M-P`：`mproto-wave1c`）

- **复核阶段**：`L4`（设计态 L3 交互预演核验 -> 签发不可变 `L5@v01` 施工对齐手册前置复核；施工完工后须凭实机 `verify/ag/VERIFY_mproto_wave1C_v01.md` 进入工程终态 `L4_RESULT: PASS` 验收）
- **DESIGN_L4_RESULT**: `PASS_FOR_L5_SIGN_OFF`
- **ITEM**: `model-product/mproto-wave1c`
- **归属节点（三端固定树 `11 v2.0 §2`）**：`sv-models/商品模型/mproto-wave1c/X/X/L4/对齐事项/`
- **仓库设计区镜像**：`design/model-product/mproto-wave1c/X/L4/`
- **关联上游依据**：
  - `L1_mproto_wave1C_测试任务单_v01.md`（已通过）
  - `L2_mproto_wave1C_定稿与变体评估_v01.md`（唯一胜出方案 `C-01`）
  - `L3_mproto_wave1C_六格托盘换装与闭盖检视预演工作台_v01.html`（已获用户确认「L3 通过」）
  - `L3_mproto_wave1C_交互预演核验单_v01.md`（`V-01 ~ V-06` 全项通过）
- **对象类型与分级（`17 v1.0 §1–§2`）**：`KIND: M-P` · 目标档位 **`r1`**（`hotspot_min = 0`）；100% 复用宿主 `Child_Tray_B`（`L3r2-B · L5@v02`）既有 `HS_BAY_GRID` 与 `svfx-bundle-tray-b`，**零新增 `SFX` ID、零新建驱动、零改动宿主母盒 `Child_Tray_B.glb`**。
- **配额与工具声明（`15 v5.0` & `17 v1.0 §6`）**：`ASSET: B-r1` · `CLASS: PRECISION` · Standard 单次封顶内直跑（**`<= 1.20%` / `<= 12` 步**，`OVER_STANDARD: 否`，计入 AB 共享周池 30%，当前可用余量 `>= 22.15%`）；本阶段工具 `T11`。
- **排期锁定**：Wave 1B 预留的第 3 款 Scene&Bundle 专属重度 `r3` 商品模型（`scene_bundle_hero_r3` / `RESERVED_SLOT_3`）维持挂起，**待本波次 Wave 1C 工程终审签发 `L4_RESULT: PASS` 后再正式启动**。

---

## 一、 九维设计复核与 `L3` 预演实测对照表

| 复核维度 | 锁定红线与设计标尺 | L3 预演台核验结果 | 裁决 |
| :--- | :--- | :--- | :---: |
| **1. `1=A` 实品形态与辨识度** | 6 款器物（`P1-07 / P5-06 / P3-04 / P4-03 / P4-09 / P5-09`）按 `C-01` 平卧精雕，淘汰通用简化块体，零捏造假英文贴标 | 6 格托盘与单件剖面视图清晰辨识茶晶杯微翘撕角、咖啡豆袋单向排气阀凸环、果脆宽肩立袋、厨房剪磁吸护套与指环、竹木理线穿槽、实木盖板激光刻印微槽 | **PASS** |
| **2. 毫米级包络与 `0°` 闭盖零穿模** | 全部外包络 `<= 76.0 × 82.0 × 26.5 mm`、`bbox.min.y === 0.0000 m`，距宿主 `28.5 mm` 内盖留空 `>= +2.0 mm` | 6 款高度 `14.5–25.2 mm`，最小净空 **`+3.3 mm`（`P1-07`）** 至 **`+14.0 mm`（`P5-09`）**，`0°` 闭盖审校 `totalClipping === 0` | **PASS** |
| **3. 体积预算与流形约束** | 单文件 `l5_budget_bytes <= 32,768 B`（`32 KB`），目标面数 `180–480 tris`，水密二流形，Khronos `0 Err / 0 Warn / 0 Hint` | 规格锁死 `200–460 tris` 与 `17.6–28 KB` 估算区间，完全在 `r1` 轻量红线内 | **PASS** |
| **4. 暖冷光纪律与食物纯净** | 4000–4200K 纯暖棚光，单件暖相占比 `>= 88.5%`；食饮包装（`P1-07 / P5-06 / P3-04`）食物区蓝光 `0.0%` | 6 款暖相占比 `89.4%–98.1%`（`P4-09` 严格对齐 Wave 1A `P4-06` 竹架色温），食物区蓝光溢出 `0.0%` | **PASS** |
| **5. `MAT_AUTO_LABEL` 与坏图降级** | `P5-06 / P3-04` 预留 `1:1` 居中棉纸留白框防封边拉伸；贴图 `404` 静默退暖纸浅压印铭牌 | L3 `Texture 404 Fault` 实测平滑回退暖纸压印铭牌，无黑块无白屏无报错 | **PASS** |
| **6. 6 张同源 `Cold P2` 静帧卡** | 批渲染 6 张 `320×320` 4000–4200K 无白边 RGBA WebP（`borderAlphaMax=0`、纯黑 `0%`、`ΔE2000 <= 2.0`） | L3 `Cold P2` 降级模式与宿主俯视机位一致，落位路径与 `web/public/bundle-mproto-cold/` 对齐 | **PASS** |
| **7. `/en-ca/` 首月 16 款硬门控** | `P1-07 / P5-06 / P3-04`（`edible: true`）在 `/en-ca/` 100% 拦截；`P4-03 / P4-09 / P5-09`（`edible: false`）四站全开 | L3 切至 `/en-ca/` 后 3 款食饮自动拦截禁选，目录精确维持 `16` 款（`Pool 4 × 9 + Pool 5 × 7`） | **PASS** |
| **8. Wave 1A 零回归与零新增特效** | Wave 1A 既有的 `34` 个 `.glb`（`5+1` 基底 + `6` 核心 + 其余存量）`SHA-256` 逐字节零变动；零新增 `SFX` ID | 遥测确认 `wave1aSha256Drift: 0`、`sfxNewIds: 0`、宿主 `Child_Tray_B.glb` 零触碰 | **PASS** |
| **9. 净度、`Z1` 隔离与禁区红线** | 零触碰 `checkout*`（`Z0`）与 `protected-data.json`；`Z1` 按钮 `I0` 零动效；`bareHex = 0`、DOM 安全零拼接、外链 CDN `= 0`、禁词 `= 0` | L3 自动化门禁断言全绿，`Z1` 按钮 `0ms` 响应且与 `Z3` 保持 `>= 18 px` 物理间距 | **PASS** |

---

## 二、 复核结论与放行签发

空间 1 · Wave 1C（模型侧 `M-P`：`mproto-wave1c`）九维设计复核全绿通过（**`DESIGN_L4_RESULT: PASS_FOR_L5_SIGN_OFF`**），正式批准签发不可变施工对齐手册 **`L5_mproto_wave1C_v01_手册.md`**，交由 Antigravity 在 Standard 单次封顶内（`<= 1.20% / <= 12 步`）直接开跑；完工后须按 `L5@v01 §五` 提报 `verify/ag/VERIFY_mproto_wave1C_v01.md`、R2 上传包及 `R2_PURGE_URLS.txt`，经 Gemini 签发工程终态 `L4_RESULT: PASS` 后再正式推进 Wave 1B 预留的第 3 款 Scene&Bundle 专属 `r3` 模型。
