# 工程验收实测报告 · 空间 1 Wave 1C（`mproto-wave1c` · `L5@v01`）

- **施工分支**：`ag/mproto-wave1C-v01`（基于 `ag/mproto-wave1A-v01` 堆叠，确保 Wave 1A 既有资产逐字节零回归）
- **唯一不可变施工依据**：`design/model-product/mproto-wave1c/X/L5/v01/L5_mproto_wave1C_v01_手册.md`（`KIND: M-P` · `ASSET: B-r1` · `CLASS: PRECISION` · Standard 单次封顶 `<= 1.20% / <= 12 步` · `OVER_STANDARD: 否`）
- **设计基线 PR**：`design/mproto-wave1C-v01-docs`（GitHub PR #83，已同步 Google Drive）
- **总体自检结论**：**10/10 项工程门控全绿（`ALL_GATES: PASS`）**，提请 Gemini 签发工程终态 `L4_RESULT: PASS`（真实 iOS Safari / Android Chrome GPU 抽检按 `17 §5 T05` 留待合入前真机跑测）。
- **结构化机器证据目录**：`verify/ag/mproto_wave1C_v01/`

---

## 一、 10 项必测工程门控实测总表（对照 `L5@v01 §五`）

| # | 门控项 | 结论 | 核心实测值 | 证据文件 |
|---|---|---|---|---|
| 1 | **Gate A（`model_gate.py` + 预算 + Wave 1A 零漂移）** | **PASS** | `scripts/model_gate.py` 全池 `42/42`（`6` 动态基底 + `36` 专属 Hero，`>= 40`）`EXIT=0`；6 款新增 `.glb` 全员 `13,044–23,796 B <= 32,768 B`、`r_tier === "r1"`；Wave 1A 既有 40 个受保护 `.glb`（`6` 基底 + `30` 存量 Hero + `Child_Tray_B` 3 LOD + `Bundle_MOTHER`）`SHA-256` 逐字节 **`0` 漂移** | `gate_1_manifest_and_zero_drift.json` |
| 2 | **Gate B（Khronos `glTF-Validator` 42/42 + 水密二流形）** | **PASS** | 官方 Khronos `glTF-Validator` 全池 **`42/42` 返回 `0 Errors / 0 Warnings / 0 Hints`**；6 款新模型全网格水密二流形（`nonManifoldHalfEdges === 0`, `boundaryHalfEdges === 0`） | `gate_b_khronos_gltf_validator.json`<br>`gate_2_watertight_and_envelope.json` |
| 3 | **Gate C（毫米包络与 `0°` 闭盖 `144` 帧零穿模）** | **PASS** | 6 款外包络全部 `<= 76.0 × 82.0 × 26.5 mm`、`bbox.min.y === 0.000000 m`，距宿主 `28.5 mm` 顶盖最小净空 **`+3.3 mm`（`P1-07`）** 至 **`+14.0 mm`（`P5-09`）**；挂载入 `Child_Tray_B.glb` 六格并 `0°` 闭盖环绕 `144` 帧 `360°` 实测 `totalClipping === 0` | `gate_3_closed_lid_144f_and_dual_engine.json` |
| 4 | **双引擎实机加载与 4 类故障静默回退** | **PASS** | Three.js `GLTFLoader` `6/6 PASS`（`4.1–6.6 ms`）+ React 18 `@react-three/fiber` / `drei useGLTF` `6/6 PASS`（`10.1–151.6 ms`）；`HTTP 404`、`HTTP 503`、损坏二进制、实测 `3001 ms` 真超时 `4/4` 静默回退 `Cold P2`，`uncaughtPageErrors === 0` | `gate_3_closed_lid_144f_and_dual_engine.json`<br>`gate_4_faults_and_auto_label.json` |
| 5 | **`MAT_AUTO_LABEL` 盲插与 404 暖纸压印铭牌** | **PASS** | `P5-06` 与 `P3-04` 均含精确 `1:1` UV `[0, 1, 0, 1]` `MAT_AUTO_LABEL` 棉纸留白框（`P5-06` 距 Ø7.5mm 单向排气阀净距 `6.75 mm` 零遮挡）；经实机 `SVGlbStage.mountGlbStage` 注入纯白底正方形图验证 `hasAutoLabelMat=true, hasTexture=true, isFallbackNameplate=false`，注入 `404` 坏图自动切回暖纸浅压印铭牌 `isFallbackNameplate=true` 且零报错 | `gate_4_faults_and_auto_label.json` |
| 6 | **6 张同源 `4000–4200K` `Cold P2` 与暖相校验** | **PASS** | `6/6` `320×320` RGBA WebP 同步落位源目录与 `web/public/bundle-mproto-cold/`，实测 `borderAlphaMax === 0`、`edgeNearWhitePct === 0.0%`、`pureBlackPct === 0.0%`、`ΔE2000 = 0.0398–0.6236 <= 2.0`；6 款单件暖相占比 `91.0%–100.0% >= 88.5%`，食饮款（`P1-07 / P5-06 / P3-04`）食物区蓝光溢出 **`0.0%`** | `cold_p2_audit.json`<br>`gate_3_closed_lid_144f_and_dual_engine.json` |
| 7 | **四站与 `/en-ca/` 首月精确 16 款门控** | **PASS** | Playwright 实机验证 `/en-ca/pages/bundles` 通过 `SpaceVanta.catalog.query({ market: 'ca' })` 精确返回 **`16` 款**（`Pool 4 × 9 + Pool 5 × 7`，`P1-07 / P5-06 / P3-04` 漏出 = **`0`**，`P4-03 / P4-09 / P5-09` 全量 `hero_3d` 展示）；`/en-us/`、`/en-gb/`、`/en-hk/` 返回 `45` 款且 6 款全部 `hero_3d` 正常入槽 | `gate_6_markets_ca16_and_cwv.json` |
| 8 | **双视口 CWV 与 `Z1` 零动效隔离** | **PASS** | Desktop `1440×900`：`CLS=0.000`, `LCP=76 ms`, `horizontalOverflow=0 px`；Mobile `375×812`：`CLS=0.000`, `LCP=116 ms`, `scrollWidth=375 px`；`Z1` 成交按钮 `transitionDuration === "0s"`, `animationName === "none"` | `gate_6_markets_ca16_and_cwv.json` |
| 9 | **仓内全闸门、净度与零新增特效** | **PASS** | `STRICT_HEX=1 bash scripts/check_gates.sh` 全绿（`EXIT=0`）；较 Wave 1A 新增 `SFX` 文件/ID = **`0`**、`Child_Tray_B.glb` 改动 = **`0`**、不触碰 `scene_bundle_hero_r3`（`RESERVED_SLOT_3`）、`checkout*`（`Z0`）与 `protected-data.json` 零触碰、`_trial/` 残留 = `0`、禁词/旧蜂蜜词/`r2.dev`/`innerHTML`/外链 CDN 全为 `0` | `gate_7_purity_and_zero_sfx.json` |
| 10 | **R2 双前缀上传包、`R2_PURGE_URLS.txt` 与配额提报** | **PASS** | 已产出 `r2_upload_mproto_wave1C_v01.zip`、`R2_PURGE_URLS.txt`（覆盖 `sv-model/assets/bundle/B/mproto/...`、`assets/bundle/B/mproto/...`、`sv-model/product/{sku}/...` 与 `MODEL_MANIFEST.json`）及 `chat_increment_mproto_wave1C_v01.zip` | 见第三节与交付包清单 |

---

## 二、 6 款 Wave 1C 专属 `hero_3d` 与 `Cold P2` 逐件实测台账

| SKU | `.glb` 文件名 | 实测三围 `W×D×H` (mm) | 闭盖净空 | 面数 | 体积 (B) / 预算 | 暖相占比 | `Cold P2` 体积 / `ΔE2000` | SHA-256 |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`P1-07`** | `SV_MPROTO_P1_07_lod2.glb` | `54.0 × 54.0 × 25.2` | `+3.3 mm` | `360` | `20,060 / 22 KB` | `100.0%` | `3,950 B / 0.6236` | `77d2638a1aec4ea0ae4c8022c6144519875d35a02c5ed913e15b24ac60a82aa5` |
| **`P5-06`** | `SV_MPROTO_P5_06_lod2.glb` | `66.0 × 78.0 × 24.8` | `+3.7 mm` | `332` | `20,308 / 26 KB` | `100.0%` | `6,194 B / 0.1140` | `8fca98fa46209bc29f4c89d4531b97b2bb7da927a8d8b69b9a3c7c8bb3db49e6` |
| **`P3-04`** | `SV_MPROTO_P3_04_lod2.glb` | `68.0 × 76.0 × 23.6` | `+4.9 mm` | `268` | `16,740 / 22 KB` | `100.0%` | `4,218 B / 0.0881` | `898d8c22b458971efb9912cc3312b8a24f14e18661edb8f8ff0e7c70743f9298` |
| **`P4-03`** | `SV_MPROTO_P4_03_lod2.glb` | `52.0 × 80.0 × 15.8` | `+12.7 mm` | `424` | `23,796 / 28 KB` | `91.0%` | `5,564 B / 0.2564` | `22e357fbd55fc0d90cdb6339bedca6280b5050daed0fe86b00b7a45350713cbe` |
| **`P4-09`** | `SV_MPROTO_P4_09_lod2.glb` | `58.0 × 80.0 × 25.0` | `+3.5 mm` | `240` | `15,732 / 20 KB` | `99.74%` | `5,790 B / 0.0398` | `a09ffeeb075ee286ca5b523b1717f091e2a25b62c347c3a530a47526905283e6` |
| **`P5-09`** | `SV_MPROTO_P5_09_lod2.glb` | `72.0 × 76.0 × 14.5` | `+14.0 mm` | `204` | `13,044 / 18 KB` | `98.83%` | `6,078 B / 0.2012` | `e8d9dfd8017a1f3807cbaf294a4406c67e30dcd1ebaa4c5269b49943aaafcc32` |

---

## 三、 配额消耗提报（供 `gov/` 分支记账 `quota/LEDGER.md`）

- **`ag/mproto-wave1C-v01 | B | B-r1 (mproto-wave1c) | PRECISION`**：Standard 单次封顶 `<= 1.20% / <= 12 步`，实测未超额（`OVER_STANDARD: 否`，建议按实记账 `~0.90% / 9 步`，计入 AB 共享周池 30%）。
- 零触碰 `F` 软特效池（`0%`）。
