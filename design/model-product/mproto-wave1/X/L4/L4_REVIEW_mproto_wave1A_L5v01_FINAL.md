# L4 工程终审复核报告 · 空间 1 Wave 1A 商品模型（`mproto-wave1` · `L5@v01`）

- **L4_RESULT: PASS**
- **ITEM**: `model-product/mproto-wave1`
- **TARGET_BRANCH**: `ag/mproto-wave1A-v01`
- **TREE_PATH**: `sv-models/商品模型/mproto-wave1/X/X/L5@v01/正式交付/`
- **L5_REF**: `design/model-product/mproto-wave1/X/L5/v01/L5_mproto_wave1A_v01_手册.md`（同步三端路径 `sv-models/商品模型/mproto-wave1/X/X/L5@v01/正式交付/L5_mproto_wave1A_v01_手册.md`）
- **VERIFY_REF**: `verify/ag/VERIFY_mproto_wave1A_v01.md`
- **OBJECT_AND_TIER**: `KIND: M-P` · `r_tier: "r1"` · `hotspot_min = 0`（复用宿主 `Child_Tray_B` 既有 `HS_BAY_GRID` 与 `svfx-bundle-tray-b`，零新增 `SFX` ID）
- **QUOTA_AUDIT**: `ASSET: B-r1` · `CLASS: PRECISION` · 锁死 Standard 单次封顶内（`<= 1.80% / <= 16 步 < 2.00% / 20 步`，`OVER_STANDARD: 否`，计入 AB 共享周池 `30%`）
- **REVIEWER**: Gemini（设计终审与十道硬闸门复核）
- **REVIEWED_AT**: 2026-12-03
- **GEMINI_DRIVE_UPLOAD**: `TIMEOUT_FILES`（按协议 `11 v2.0 §1-2` 输出标准三端同树 `.zip` 交付包）

---

## 一、 十道工程终审硬闸门（`Gate 01 ~ Gate 10`）逐项核验结论

经逐项交叉核验施工方提交的 `verify/ag/VERIFY_mproto_wave1A_v01.md` 与 `r2_upload_mproto_wave1A_v01.zip` 内含的双目录 `MODEL_MANIFEST.json`、`SHA256SUMS.txt` 及 `R2_PURGE_URLS.txt`，空间 1 · Wave 1A（`L5@v01`）全部指标一次达标，正式签发 **`L4_RESULT: PASS`**：

1. **Gate 01 · Gate A 二进制预算与权威登记（PASS）**：全池 `40/40` 个 `.glb`（`1` 母根 + `3` 托盘 LOD + `6` 动态参数化基底 + `30` Hero 子件）通过 `scripts/model_gate.py`（`EXIT=0`）；`5+1` 套动态基底体积落在 `5,576–7,460 B`（严守 `l5_budget_bytes <= 8,192 B`），`6` 款重塑核心器物体积落在 `14,432–28,908 B`（严守 `l5_budget_bytes <= 32,768 B`），`r_tier` 全员一致登记为 `"r1"`，其余 `24` 款存量 Hero SHA-256 逐字节零变动。
2. **Gate 02 · Gate B 官方 Khronos 校验与水密二流形（PASS）**：官方 Khronos `glTF-Validator` 对全池 `40/40` 个 `.glb` 返回 **`0 Errors / 0 Warnings / 0 Hints`**；本次新增/重塑的全部 `12/12` 个 `.glb` 实测 `nonManifoldHalfEdges === 0`、`boundaryHalfEdges === 0`。
3. **Gate 03 · 毫米级包络与闭盖 `0°` 零穿模（PASS）**：
   - `5` 套 `v1.1` 正装基底（`56–96 tris`）与 `6` 款 `C-02` 真立体器物标本（`P4-06` 双层镂空竹架 `264 tris`、`P4-04` 数显秤 `308 tris`、`P5-08` 抹茶碗竹筅木盒 `452 tris`、`P5-04` 导流槽硅藻土垫 `216 tris`、`P2-09` 偏置油嘴铁罐 `288 tris`、`P5-02R` 滑盖无乳黑巧木盒 `252 tris`）外包络全部 `<= 76.0 × 82.0 × 26.5 mm`，彻底清退原 `44 tris` 伪方盒；
   - 新增第 6 格试吃专属基底 `SV_MPROTO_BASE_tasting_sachet.glb`（`84 tris`）外包络为 `42.0 × 48.0 × 9.8 mm <= 44.0 × 50.0 × 11.0 mm`；
   - 全员 `bbox.min.y === 0.0000 m`，距宿主 `28.5 mm` 闭合内盖保留 `+2.7 mm ~ +18.7 mm` 硬安全余量，`0°` 闭盖 `144` 帧 `360°` 环绕 `totalClipping = 0`。
4. **Gate 04 · Gate C 双引擎实机加载与 4 类故障静默回退（PASS）**：`three.js GLTFLoader`（`40/40 PASS`）与 React 18 `@react-three/fiber + drei useGLTF`（`12/12 PASS`）双引擎零异常加载；`404 / 503 / 损坏二进制 / >3000ms 超时` `4/4` 静默回退 `Cold P2` / `T1-A` 海报，`uncaughtPageErrors = 0`。
5. **Gate 05 · `MAT_AUTO_LABEL` 腰封防拉伸盲插与坏图压印兜底（PASS）**：向 `pouch / tin_jar / tasting_sachet` 注入纯白底正方形图，居中 `1:1` 特种棉纸留白框完整保护热封压边与金属卷边环不畸变；向 `stick_box` 注入 `404` 坏图自动回退离线暖纸浅压印铭牌（`isFallbackNameplate = true`）。
6. **Gate 06 · 7 张同源 `4000–4200K` `Cold P2` 俯视静帧卡与暖冷纪律（PASS）**：7 张 `320×320` RGBA WebP 同步落位源目录与 `web/public/bundle-mproto-cold/`，实测 `borderAlphaMax = 0`、边缘近白晕 `0.0%`、`pureBlackPct = 0.00%`、$\Delta E_{2000} \in [0.0680, 0.6023] \le 2.0$；12 款模型单件暖相材质占比 `88.93%–100.0% >= 88.5%`，食物区零蓝光污染。
7. **Gate 07 · `/en-ca/` 首月精确 `16` 款非食饮门控与季节/试吃联动（PASS）**：实机访问 `/en-ca/pages/bundles` 精确返回 `16` 款非食饮器物（`Pool 4` 9 款 + `Pool 5` 7 款），`P5-02R` 黑巧与 `P5-06` 咖啡豆被 100% 拦截且 `getTastingSachetItem('ca') === null`；`/en-us/` 正常返回 `45` 款、5–9 月热敏将 `P3-03` 映射为 `P3-06`、第 6 格 `T3-A` 正确挂载 `tasting_sachet` 基底。
8. **Gate 08 · 合规词条与代码纯净度扫描（PASS）**：全仓旧版敏感蜂蜜残留词清零（统一对齐 `low-GI coconut sugar`）、模糊卖方措辞 `= 0`、生产 `r2.dev = 0`、改动脚本 `innerHTML = 0`、裸 `{{` 暴露 `= 0`、`STRICT_HEX=1` 裸色值 `= 0`。
9. **Gate 09 · 双视口性能与 `Z1` 成交禁区护栏（PASS）**：Desktop `1440×900`（`CLS = 0, INP = 0.9 ms`）与 Mobile `375×812`（`scrollWidth = 375 px, CLS = 0, INP = 15.7 ms`）均远优于 CWV 门槛；交互投影 `48×48 px >= 44 px`；`Z1` 成交按钮 `animation = none, transition = 0s` 零动效。
10. **Gate 10 · 仓内全闸门与禁区零触碰（PASS）**：`check_gates.sh` 全套子闸全绿；宿主 `Child_Tray_B` 本体、`checkout*`、`protected-data.json`、线上 `workers/` 及全部历史封存 `L5` 零触碰。

---

## 二、 放行裁决与转入 `FINAL.md` 三端封盘条件

综合十道工程闸门实测证据，裁定空间 1 · Wave 1A（`ag/mproto-wave1A-v01`）**终审全绿通过（`L4_RESULT: PASS`）**，准予按配套《正式批复提交三端交付指令书》执行最终清场、`FINAL.md` 签发、R2 双前缀落桶与 `33` 条覆盖 URL 精确缓存清理（Custom Purge）。
