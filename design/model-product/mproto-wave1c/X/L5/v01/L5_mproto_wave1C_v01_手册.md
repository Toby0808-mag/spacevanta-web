# L5@v01 不可变施工对齐手册 · 空间 1 Wave 1C（模型侧 `M-P`：`mproto-wave1c`）

- **文档地位（`11 v2.0` & `RES-06`）**：本手册为空间 1 · Wave 1C（剩余 6 款异形食饮与加站主力器物真立体化收官）的**唯一不可变施工依据（`L5@v01`）**，签发后永久封存不修改；后续如有参数或材质微调须在验收封盘后按 `06` 号协议走 `V1` 基础变体。
- **三端权威路径**：
  - Google Drive / 三端主树：`sv-models/商品模型/mproto-wave1c/X/X/L5@v01/正式交付/L5_mproto_wave1C_v01_手册.md`
  - GitHub 仓库保护区：`design/model-product/mproto-wave1c/X/L5/v01/L5_mproto_wave1C_v01_手册.md`
- **对象类型与分级（`17 v1.0 §1–§2`）**：`KIND: M-P` · 目标档位 **`r1`**（`hotspot_min = 0`）；100% 复用宿主 `Child_Tray_B`（`L3r2-B · L5@v02`）与 `svfx-bundle-tray-b`，**零新增 `SFX` ID、零新建驱动、零改动宿主母盒 `Child_Tray_B.glb`**。
- **配额与分支规范（`15 v5.0`）**：
  - 前置文档入 Base 分支：`design/mproto-wave1C-v01-docs`（先将本包 `L4/L5@v01` 原字未改合入 `main` 并同步 Google Drive）；
  - 施工分支：`ag/mproto-wave1C-v01`；
  - 配额归属：`ASSET: B-r1` · `CLASS: PRECISION` · Standard 单次封顶内直跑（**`<= 1.20%` / `<= 12` 步**，`OVER_STANDARD: 否`，计入 AB 共享周池 30%）；
  - 施工与实测允许工具：`T01, T02, T03, T04, T05, T06, T08, T12`；引用 `RES-01 ~ RES-06, RES-09`。

---

## 一、 不可变硬红线（零容忍熔断项）

1. **禁区与存量零回归**：
   - 严禁触碰 `checkout*`（`Z0`）、`protected-data.json`、线上 `workers/` 源码、宿主 `Child_Tray_B.glb` 及全部历史封存 `L5`（Bundle `L5@v02`、MTO `L5@v02`、Wave 1A `L5@v01`、Wave 1B `L5@v01`）；
   - **Wave 1A 既有 `34` 个 `.glb` 零漂移**：本次仅替换以下 6 款目标 SKU 的专属 `.glb` 与对应 `6` 张 `Cold P2` WebP；Wave 1A 既有的 `5+1` 动态基底、`6` 款核心器物以及其余存量 Hero 的 `SHA-256` 必须逐字节保持完全一致。
2. **零新增 `SFX` 与 `Z1` 隔离**：严禁新建或修改任何 `SFX` ID 或模型特效驱动；`Z1` 成交区按钮锁死 `I0` 零动效（`transition: none; animation: none`）。
3. **代码与文案纯净度**：全量改动 `STRICT_HEX=1`（`bareHex = 0`）、DOM 安全零字符串拼接、外链 CDN `= 0`、生产零开发直链、禁词与旧蜂蜜残留词 `= 0`。
4. **排期边界**：本单不触碰 `scene_bundle_hero_r3`（`RESERVED_SLOT_3`），保持其 `auto_download: false` 预留态直至 Wave 1C 工程终审通过后再单独立项。

---

## 二、 六款专属 `hero_3d` 真立体施工规格表（锁定 `C-01`）

全部 6 款须在 `Child_Tray_B` 单格内腔（`80.0 × 86.0 × 28.5 mm`）内满足外包络 **`<= 76.0 × 82.0 × 26.5 mm`**、世界坐标 **`bbox.min.y === 0.0000 m`**、单文件体积 **`<= 32,768 B`（`32 KB`）**、水密二流形（`nonManifoldHalfEdges === 0`、`boundaryHalfEdges === 0`）、Khronos `glTF-Validator` **`0 Errors / 0 Warnings / 0 Hints`**：

| 序号 | SKU 与目标 `.glb` 文件名 | 锁定三围 `W × D × H` (mm) | 闭盖净空 | 面数 & 体积目标 | 暖相占比 & 食物蓝光 | 雕刻与 `MAT_AUTO_LABEL` 规格 |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | **`P1-07`** · 冻干茶晶杯<br>`SV_MPROTO_P1_07_lod2.glb` | `54.0 × 54.0 × 25.2` | **`+3.3 mm`** | `280–360 tris`<br>`<= 22 KB` | `>= 93.5%`<br>蓝光 **`0.0%`** | 12 棱微锥磨砂杯体 + 热封压边铝箔撕膜（右侧 `3.2 mm` 微翘易撕角）+ 内部暖琥珀茶晶微粒层次；零假英文贴标 |
| **2** | **`P5-06`** · 气阀现烘豆袋<br>`SV_MPROTO_P5_06_lod2.glb` | `66.0 × 78.0 × 24.8` | **`+3.7 mm`** | `300–420 tris`<br>`<= 26 KB` | `>= 96.2%`<br>蓝光 **`0.0%`** | 立体侧风琴折边自立袋（鼓腹底托 + 顶封折线）+ 中上段独立立体**单向排气阀凸环**（`Ø7.5 × 1.6 mm`）+ 正面居中 `1:1` **`MAT_AUTO_LABEL`** 棉纸留白框 |
| **3** | **`P3-04`** · 冻干果脆轻立袋<br>`SV_MPROTO_P3_04_lod2.glb` | `68.0 × 76.0 × 23.6` | **`+4.9 mm`** | `260–340 tris`<br>`<= 22 KB` | `>= 95.8%`<br>蓝光 **`0.0%`** | 宽肩饱满防挤压充氮站立袋（顶部双侧易撕豁口 + 底部圆弧裙边）+ 正面 `1:1` **`MAT_AUTO_LABEL`** 防拉伸棉纸框 |
| **4** | **`P4-03`** · 桌面精密厨房剪<br>`SV_MPROTO_P4_03_lod2.glb` | `52.0 × 80.0 × 15.8` | **`+12.7 mm`** | `340–460 tris`<br>`<= 28 KB` | `>= 89.4%`<br>零刺眼青蓝 | 闭合双刃哑光拉丝不锈钢剪身 + 一体磁吸护套斜切轮廓 + 对称微弧枪灰握柄指环（色相映射 `var(--sv-gunmetal)`） |
| **5** | **`P4-09`** · 30cm 竹木理线盒<br>`SV_MPROTO_P4_09_lod2.glb` | `58.0 × 80.0 × 25.0` | **`+3.5 mm`** | `220–300 tris`<br>`<= 20 KB` | `>= 97.4%`<br>对齐 `P4-06` | 修长原竹盒身（色温/粗糙度与 Wave 1A `P4-06` 竹架一致）+ 嵌入式哑光顶盖（含 `48 × 5 mm` 理线穿槽）+ 两侧 U 型进出线豁口 |
| **6** | **`P5-09`** · 网架实木定制盖板<br>`SV_MPROTO_P5_09_lod2.glb` | `72.0 × 76.0 × 14.5` | **`+14.0 mm`** | `200–280 tris`<br>`<= 18 KB` | `>= 98.1%`<br>胡桃/橡木暖调 | 45° 精密微倒角实木盖板 + 背面两条立体防滑定位卡槽筋 + 右下角 `16 × 7 mm` 凹刻 48h 激光轻定制铭牌微槽 |

---

## 三、 `MAT_AUTO_LABEL`、6 张同源 `Cold P2` 与四站合规门控

1. **`MAT_AUTO_LABEL` 防拉伸与坏图兜底**：
   - `P5-06` 与 `P3-04` 继承 Wave 1A 腰封 UV 居中 `1:1` 机制，注入纯白底正方形商品图时严禁挤压封边压痕或遮挡 `P5-06` 单向排气阀；
   - 贴图请求 `404` 或跨域失败时自动切换离线暖纸浅压印铭牌（`isFallbackNameplate === true`），绝不出现黑块或报错。
2. **6 张同源 `4000–4200K` `Cold P2` 俯视静帧卡**：
   - 使用与 Wave 1A 完全一致的 `4000–4200K` 暖棚俯视正交/微透视机位批渲染 6 张 `320×320` 透明底 RGBA WebP（命名 `SV_MPROTO_{SKU}_cold_p2.webp`），同步落位至资产源目录与 `web/public/bundle-mproto-cold/`；
   - 硬质检指标：`borderAlphaMax === 0`、`edgeNearWhitePct === 0.0%`、`pureBlackPct === 0.00%`、与 3D 俯视同机位色差 `ΔE2000 <= 2.0`。
3. **`/en-ca/` 首月精确 16 款门控零漂移**：
   - `P1-07`、`P5-06`、`P3-04` 保持 `edible: true`，在 `/en-us/`、`/en-gb/`、`/en-hk/` 正常展示入槽，在 `/en-ca/` 必须 100% 拦截（DOM 与数据源零漏出）；
   - `P4-03`、`P4-09`、`P5-09` 保持 `edible: false`，四站全量开放，确保 `/en-ca/pages/bundles` 精确返回 `16` 款非食饮器物（`Pool 4 × 9 + Pool 5 × 7`）。

---

## 四、 `MODEL_MANIFEST.json` 登记与 Cloudflare R2 双前缀收口规范

1. 在仓库与 R2 双目录 `MODEL_MANIFEST.json` 中更新上述 6 款 `SV_MPROTO_{SKU}_lod2.glb` 的精确 `sha256`、`bytes`、`r_tier: "r1"`、`l5_budget_bytes: 32768` 与 `tris`。
2. 完工产出 `r2_upload_mproto_wave1C_v01.zip`，同步覆盖规范前缀 `sv-model/assets/bundle/B/mproto/...` 与根映射前缀 `assets/bundle/B/mproto/...`（含 6 份 `.glb`、6 张 `Cold P2` WebP 与双目录 `MODEL_MANIFEST.json`），并生成精确 **`R2_PURGE_URLS.txt`** 供用户在 Cloudflare 控制台执行 Custom Purge。

---

## 五、 工程终审必测验收单（写入 `verify/ag/VERIFY_mproto_wave1C_v01.md`）

施工完成后必须提报以下 10 项实测证据，方予签发工程终态 `L4_RESULT: PASS`：
1. **Gate A**：`scripts/model_gate.py` 全池 `40/40`（`EXIT=0`），6 款新增 `.glb` 全员 `<= 32,768 B` 且 `r_tier === "r1"`；Wave 1A 既有 `34` 个 `.glb` 的 `SHA-256` 逐字节零变动。
2. **Gate B**：官方 Khronos `glTF-Validator` 全池 `40/40` 返回 `0 Errors / 0 Warnings / 0 Hints`；6 款新模型全网格水密二流形（`nonManifoldHalfEdges === 0`、`boundaryHalfEdges === 0`）。
3. **Gate C（包络与 `0°` 闭盖零穿模）**：6 款外包络 `<= 76.0 × 82.0 × 26.5 mm`、`bbox.min.y === 0.0000 m`，距顶盖最小净空 `>= +2.0 mm`（预期 `+3.3 ~ +14.0 mm`），`0°` 闭盖 `144` 帧 `360°` 环绕 `totalClipping === 0`。
4. **双引擎加载与故障静默回退**：`three.js GLTFLoader` + React 18 `@react-three/fiber / drei useGLTF` 双引擎 `6/6 PASS`；`404 / 503 / 损坏二进制 / >3000ms` `4/4` 静默回退 `Cold P2`，`uncaughtPageErrors === 0`。
5. **`MAT_AUTO_LABEL` 盲插与坏图压印**：向 `P5-06 / P3-04` 注入纯白底正方形图验证无封边/气阀拉伸畸变，注入 `404` 坏图验证自动回退暖纸压印铭牌（`isFallbackNameplate === true`）。
6. **6 张 `Cold P2` 静帧卡与暖相校验**：`6/6` `320×320` RGBA WebP 实测 `borderAlphaMax === 0`、`edgeNearWhitePct === 0.0%`、`pureBlackPct === 0.00%`、`ΔE2000 <= 2.0`；6 款模型单件暖相占比 `>= 88.5%`，食饮款食物区蓝光 `0.0%`。
7. **四站与 `/en-ca/` 精确 16 款门控**：Playwright 实机验证 `/en-ca/pages/bundles` 返回精确 `16` 款（`P1-07 / P5-06 / P3-04` 拦截 `count === 0`，`P4-03 / P4-09 / P5-09` 正常展示）；`/en-us/` 返回 `45` 款且全部 6 款正常入槽。
8. **双视口 CWV 与 `Z1` 隔离**：Desktop `1440×900` 与 Mobile `375×812` 实测 `CLS === 0.000`、`scrollWidth === 375`、`Z1` 按钮 `transition = 0s, animation = none`。
9. **全仓净度与零新增特效**：`STRICT_HEX=1 check_gates.sh` 全绿（`EXIT=0`）；零新增 `SFX` ID、零改动 `Child_Tray_B.glb`、零触碰 `checkout*` 与 `protected-data.json`、零 `_trial/` 残留。
10. **R2 清缓存清单与配额提报**：附 `r2_upload_mproto_wave1C_v01.zip` 与 `R2_PURGE_URLS.txt`，并按实提报 `B-r1` 配额消耗（`<= 1.20% / <= 12 步`，`OVER_STANDARD: 否`）供 `gov/` 分支记账。
