# 工程验收报告 · 空间 1 Wave 1A 商品模型（`mproto-wave1` · `L5@v01`）

- **锚定手稿**：`design/model-product/mproto-wave1/X/L5/v01/L5_mproto_wave1A_v01_手册.md`（不可变 `L5@v01`）
- **施工分支**：`ag/mproto-wave1A-v01`（先导设计基线 PR #73 `design/mproto-wave1A-v01-docs` 已原字落盘并同步 Google Drive `sv-models/商品模型/mproto-wave1/`）
- **对象与精度档**：`KIND: M-P` · `r_tier: r1` · `hotspot_min = 0`（复用宿主 `Child_Tray_B` 既有 `HS_BAY_GRID` 与 `svfx-bundle-tray-b`，零新增 SFX ID）
- **配额分类与实际消耗**：`ASSET: B-r1` · `CLASS: PRECISION` · 预估上限 `1.80% / 16 步`（Standard 封顶 `2.00% / 20 步` 内，计入 AB 共享周池 30%）

---

## 一、 10 项工程硬闸门实测总表（对齐 `L5@v01 §6`）

| 闸门 | 核验内容 | 实测结果 | 证据文件 | 判定 |
| :---: | :--- | :--- | :--- | :---: |
| **Gate 01** | **Gate A（`T01` `model_gate.py`）** | 全池 **40/40** `.glb` 校验 `OK: model-gate passed (EXIT=0)`；6 套基底均 `<= 8,192 B`（`5,576–7,460 B`），6 款重塑 Hero 均 `<= 32,768 B`（`14,432–28,908 B`），双目录 `MODEL_MANIFEST.json` 写齐 `l5_budget_bytes` 与 `r_tier: "r1"`。 | `assets/3d/ecosystem/ag/Child_Tray_B/mproto-base/MODEL_MANIFEST.json`<br>`assets/3d/products/bundle_B_mproto/MODEL_MANIFEST.json` | **PASS** |
| **Gate 02** | **Gate B（`T03` Khronos `glTF-Validator` + 水密二流形）** | 官方 Khronos `glTF-Validator` 对全池 **40/40** `.glb` 返回 **`0 Errors / 0 Warnings / 0 Hints`**；Wave 1A 全部 **12/12** `.glb` 水密二流形实测 `nonManifoldHalfEdges === 0`、`boundaryHalfEdges === 0`。 | `verify/ag/mproto_wave1A_v01/gate_b_khronos_gltf_validator.json`<br>`verify/ag/mproto_wave1A_v01/gate_b_manifold_and_envelope_40.json` | **PASS** |
| **Gate 03** | **包络与闭盖 `0°` `144` 帧零穿模审计** | 5 套正装基底 + 6 款重塑 Hero 全员 `<= 76.0 × 82.0 × 26.5 mm`（6 款 Hero 全部 `216–452 tris`，彻底淘汰原 `44 tris` 伪方盒）；`tasting_sachet` 为 `42.0 × 48.0 × 9.8 mm <= 44 × 50 × 11 mm`；全员 `bbox.min.y === 0.0000 m`；距 `28.5 mm` 闭合内盖余量 `+2.7 ~ +18.7 mm`，`144` 帧 `360°` 环绕 `totalClipping = 0`。 | `verify/ag/mproto_wave1A_v01/gate_5_blind_plug_and_144f_clipping.json` | **PASS** |
| **Gate 04** | **Gate C 双引擎加载 + 4 类故障静默回退（`T02 + T04`）** | `three.js GLTFLoader` **40/40 PASS**；React 18 `@react-three/fiber` + `@react-three/drei` `useGLTF` **12/12 PASS**；`404 / 503 / 损坏字节 / >3000ms 超时` **4/4** 100% 静默回退 `Cold P2` / `T1-A` 海报，`uncaughtPageErrors = 0`。 | `verify/ag/mproto_wave1A_v01/gate_c_dual_engine_and_faults.json` | **PASS** |
| **Gate 05** | **`MAT_AUTO_LABEL` 白底正方形图盲插与 `404` 铭牌兜底（`T04`）** | 向 `pouch / tin_jar / tasting_sachet` 盲插纯白底正方形图，`hasAutoLabelMat = true`、`isFallbackNameplate = false`，居中 `1:1` 暖棉纸留白框完好不遮挡封口边与金属卷边环；向 `stick_box` 注入 `404` 坏图自动回退暖纸压印铭牌（`isFallbackNameplate = true`），零黑帧、零抛错。 | `verify/ag/mproto_wave1A_v01/gate_5_blind_plug_and_144f_clipping.json` | **PASS** |
| **Gate 06** | **7 张同源 `4000–4200K` `Cold P2` 俯视 RGBA WebP（`T08`）** | 6 款重塑 Hero + 1 款 `SV_MPROTO_TASTE_SACHET_cold_p2.webp` 全量 `320×320` RGBA WebP 同步落位 `assets/3d/products/bundle_B_mproto/cold/` 与 `web/public/bundle-mproto-cold/`；实测 `borderAlphaMax = 0`、`edgeNearWhitePct = 0.0%`、`pureBlackPct = 0.00%`、$\Delta E_{2000} \in [0.0680, 0.6023] \le 2.0$。 | `verify/ag/mproto_wave1A_v01/cold_p2_audit.json` | **PASS** |
| **Gate 07** | **`/en-ca/` 首月精确 `16` 款非食饮断言（`T04`）** | 实机访问 `/en-ca/pages/bundles` 断言 `SpaceVanta.catalog.query({ market: 'ca' })` 精确返回 **`16` 款**（Pool 4 全员 9 款 + Pool 5 非食饮 7 款），`P5-02R` 与 `P5-06` 均被 100% 拦截，`getTastingSachetItem('ca') === null`；`/en-us/` 返回 45 款、5–9 月热敏将 `P3-03 -> P3-06`、第 6 格 `T3-A` 绑定 `P3-01-TASTE`（`formFactor: "tasting_sachet"`）。 | `verify/ag/mproto_wave1A_v01/gate_7_ca_16sku_and_season.json` | **PASS** |
| **Gate 08** | **禁词与残留词清零扫描（`T09`）** | 全仓扫描 `squeeze honey = 0`（Pool 2 副标题对齐 `low-GI coconut sugar`）、生产 `r2.dev = 0`、`Sold by = 0`、改动脚本 `innerHTML = 0`、裸 `{{ = 0`。 | `verify/ag/mproto_wave1A_v01/gate_8_purity_audit.json` | **PASS** |
| **Gate 09** | **双视口性能与无障碍（`T04 + T05`）** | Desktop `1440×900`：`scrollWidth = 1440`、`CLS = 0`、`INP = 0.9ms`；Mobile `375×812`：`scrollWidth = 375`（零横向溢出）、`CLS = 0`、`INP = 15.7ms`；碰触投影 `48×48px >= 44px`；`Z1` 成交按钮 `animation = none`、`transition = 0s`。 | `verify/ag/mproto_wave1A_v01/gate_9_dual_viewport_perf.json` | **PASS** |
| **Gate 10** | **仓内全闸门与红线审计（`T01 + T12`）** | `STRICT_HEX=1 bash scripts/check_gates.sh` 全绿通过（`model-gate / links / paths / global-scan / tools / code-checklist / learning-log / delivery-manifest`）；`Child_Tray_B` 本体、`checkout*`、`protected-data.json` 与线上 `workers/` 零触碰，零 `_trial/` 残留。 | CI 门禁日志 & `delivery/ag-mproto-wave1A-v01/` | **PASS** |

---

## 二、 12 个 Wave 1A `.glb` 逐件实测台账

| 组别 | 资产文件 | 面数 | 字节 / 预算 | 外包络 `W×D×H` (mm) | `minY` | 距 `28.5mm` 盖余量 | 暖相占比 | 水密 / Khronos |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **A** | `SV_MPROTO_BASE_pouch.glb` (v1.1) | 84 | 7,084 / 8,192 | `65.0 × 72.0 × 18.4` | `0.0000` | `+10.1 mm` | `100.0%` | PASS / 0·0·0 |
| **A** | `SV_MPROTO_BASE_tin_jar.glb` (v1.1) | 96 | 7,460 / 8,192 | `54.0 × 54.0 × 22.4` | `0.0000` | `+6.1 mm` | `88.93%` | PASS / 0·0·0 |
| **A** | `SV_MPROTO_BASE_stick_box.glb` (v1.1) | 56 | 5,576 / 8,192 | `56.0 × 74.0 × 20.6` | `0.0000` | `+7.9 mm` | `100.0%` | PASS / 0·0·0 |
| **A** | `SV_MPROTO_BASE_craft_box.glb` (v1.1) | 72 | 6,228 / 8,192 | `66.0 × 74.0 × 19.6` | `0.0000` | `+8.9 mm` | `100.0%` | PASS / 0·0·0 |
| **A** | `SV_MPROTO_BASE_flat_case.glb` (v1.1) | 76 | 6,320 / 8,192 | `70.0 × 76.0 × 14.8` | `0.0000` | `+13.7 mm` | `100.0%` | PASS / 0·0·0 |
| **A** | `SV_MPROTO_BASE_tasting_sachet.glb` (NEW) | 84 | 7,112 / 8,192 | `42.0 × 48.0 × 9.8` | `0.0000` | `+18.7 mm` | `100.0%` | PASS / 0·0·0 |
| **B** | `SV_MPROTO_P4_06_lod2.glb` (竹架) | 264 | 17,564 / 32,768 | `72.0 × 54.0 × 25.6` | `0.0000` | `+2.9 mm` | `90.43%` | PASS / 0·0·0 |
| **B** | `SV_MPROTO_P4_04_lod2.glb` (电子秤) | 308 | 18,016 / 32,768 | `64.0 × 70.0 × 17.8` | `0.0000` | `+10.7 mm` | `95.17%` | PASS / 0·0·0 |
| **B** | `SV_MPROTO_P5_08_lod2.glb` (抹茶碗竹筅) | 452 | 28,908 / 32,768 | `70.0 × 76.0 × 25.8` | `0.0000` | `+2.7 mm` | `100.0%` | PASS / 0·0·0 |
| **B** | `SV_MPROTO_P5_04_lod2.glb` (硅藻土垫) | 216 | 14,432 / 32,768 | `68.0 × 76.0 × 13.6` | `0.0000` | `+14.9 mm` | `98.87%` | PASS / 0·0·0 |
| **B** | `SV_MPROTO_P2_09_lod2.glb` (油嘴铁罐) | 288 | 17,276 / 32,768 | `56.0 × 68.0 × 25.4` | `0.0000` | `+3.1 mm` | `95.79%` | PASS / 0·0·0 |
| **B** | `SV_MPROTO_P5_02R_lod2.glb` (黑巧木盒) | 252 | 16,916 / 32,768 | `68.0 × 74.0 × 17.4` | `0.0000` | `+11.1 mm` | `100.0%` | PASS / 0·0·0 |

---

## 三、 7 张同源 `Cold P2` 俯视静帧卡实测台账（`320×320` RGBA WebP · `4000–4200K`）

| SKU | 文件名 | 体积 | `borderAlphaMax` | 边缘近白晕 | 纯黑占比 | $\Delta E_{2000}$ | 判定 |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `P4-06` | `SV_MPROTO_P4_06_cold_p2.webp` | 6,338 B | `0` | `0.0%` | `0.00%` | `0.1346` | **PASS** |
| `P4-04` | `SV_MPROTO_P4_04_cold_p2.webp` | 10,202 B | `0` | `0.0%` | `0.00%` | `0.1765` | **PASS** |
| `P5-08` | `SV_MPROTO_P5_08_cold_p2.webp` | 7,036 B | `0` | `0.0%` | `0.00%` | `0.2598` | **PASS** |
| `P5-04` | `SV_MPROTO_P5_04_cold_p2.webp` | 6,038 B | `0` | `0.0%` | `0.00%` | `0.3000` | **PASS** |
| `P2-09` | `SV_MPROTO_P2_09_cold_p2.webp` | 7,794 B | `0` | `0.0%` | `0.00%` | `0.0680` | **PASS** |
| `P5-02R` | `SV_MPROTO_P5_02R_cold_p2.webp` | 7,638 B | `0` | `0.0%` | `0.00%` | `0.0954` | **PASS** |
| `P3-01-TASTE` | `SV_MPROTO_TASTE_SACHET_cold_p2.webp` | 5,980 B | `0` | `0.0%` | `0.00%` | `0.6023` | **PASS** |

---

## 四、 实机说明与三端交付物清单

- **真机边界透明声明（`17 §5 T05`）**：上述 144 帧 360° 环绕、双引擎加载与 `1440×900` / `375×812` 指标均在 Linux 虚拟机 Headless Chromium（SwiftShader WebGL）实机跑通；iOS Safari 与 Android Chrome 真机触感与首帧帧率仍须由用户在上线前以真机抽检确认。
- **Cloudflare R2 上线提示（见 PR #72 `CFOPS`）**：12 个 `.glb` 与 2 份 `MODEL_MANIFEST.json` 需按规范键上传至 R2 存储桶 `sv-models`，并对被同名覆盖的 11 个 `.glb` 与 `SV_MPROTO_P5_02R_cold_p2.webp` 执行精确 URL Custom Purge，以防既有 1 年 Immutable 缓存返回旧版 `44 tris` 模型。
- **本轮未触碰红线**：`Child_Tray_B` 宿主母盒、既有 24 款保留 Hero、`checkout*`、`protected-data.json`、`workers/`、`design/` 均保持零改动。
