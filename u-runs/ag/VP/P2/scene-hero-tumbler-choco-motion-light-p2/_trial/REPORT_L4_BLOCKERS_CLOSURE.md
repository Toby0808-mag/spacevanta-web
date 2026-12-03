# L4 沙箱复核阻塞项定点闭环说明（响应 `VP_TRIAL_CONDITIONAL_PASS`）

- **对应反馈**：Gemini `VP_TRIAL_CONDITIONAL_PASS`（3 项阻塞补件 + 1 项 Tumbler `lid_top` / `floral_mid_band` 分区色差说明与校准）
- **沙箱分支**：`ag-u/scene-hero-tumbler-choco-p1p2-vp`（PR #105，`_trial/` 完整保留，严禁合入主干）
- **闭环日期**：`2026-12-03`

---

## 阻塞项 1 · 补齐 P2 原始证据与补丁源码（已闭环）

已在专属补充复核包 `p1_p2_supplemental_closure_pack.zip`（含根目录 `SHA256SUMS.txt`）及全量复核包 `p1_p2_tumbler_choco_l4_review_pack.zip` 中扁平/清晰完整收录以下全部原始文件供独立核验：
1. **P2 原始机测证据 JSON**：`P2/_trial/evidence/p2_dual_entry_damping_and_robustness.json`（含 `sha256MismatchCount: 0`、`tiandigaiAudit.lidMode: "lift_off_tiandigai"`、`webglContextCreatedCount: 1`、`dispose5Rounds: 0/0`、`vp5Faults4Class: 4/4`）。
2. **P2 标准舞台与悬浮态截图**：`P2/_trial/evidence/tumbler_standard_after.png`、`choco_standard_after.png`、`floating_before_vs_after_tumbler.png`、`floating_before_vs_after_choco.png`。
3. **5 份完整 P2 补丁源码 + `STRICT_HEX=1` 逐行 diff 审计**：
   - `P2/_trial/patches/SVDriver.p2.js`（新增 34 行，裸 hex `= 0`）
   - `P2/_trial/patches/sv-driver-hub.p2.js`（新增 5 行，裸 hex `= 0`）
   - `P2/_trial/patches/sv-driver-studio.p2.js`（新增 21 行，裸 hex `= 0`）
   - `P2/_trial/patches/sv-glb-stage.p2.js`（新增 57 行，裸 hex `= 0`）
   - `P2/_trial/patches/sv-fx-model.p2.js`（新增 14 行，裸 hex `= 0`，`createSinglePieceElevation` 已彻底替换 `lid.position.x = 0.172` 为 `lift_off_tiandigai` 垂直净空 `41.0 mm` 掀启路径）
   - 机审证据：`P2/_trial/evidence/strict_hex_p2_audit.json`（5/5 PASS，`totalBareHexHits = 0`）。
4. **3 份刷新后的 SFX-3 Profile / 注册表 JSON**（精确对齐本轮最新 P1 GLB `sha256 / bytes`）：
   - `P2/_trial/profiles/prod-scene-tumbler-v01.json`
   - `P2/_trial/profiles/prod-scene-choco-v01.json`
   - `P2/_trial/profiles/REGISTRY.json`

---

## 阻塞项 2 · 修正三路 R2 的 Bundle M-Proto 键名（已闭环）

经核对 `web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json`（L908 / L1238）与 `web/public/sv-routine-fusion/sv-routine-draft.js`（L65 / L76），已将全部清单中错写的 `sv-model/product/mproto/SV_MPROTO_*_lod2.glb` 修正为线上唯一规范路径：
- `P4-01`：**`sv-model/product/p4-01/SV_MPROTO_P4_01_lod2.glb`**
- `P5-02R`：**`sv-model/product/p5-02r/SV_MPROTO_P5_02R_lod2.glb`**

同步更新文件：`P1/_trial/manifests/R2_THREE_PATH_ALIGNMENT.json`、`P1/_trial/manifests/sku_oil_coffee_tumbler.MODEL_MANIFEST.json`、`P1/_trial/manifests/sku_choco_gift_box.MODEL_MANIFEST.json`。

---

## 阻塞项 3 · 修正 Choco `lod2` / `SV_MPROTO_P5_02R_lod2.glb` 的 Bundle 复用构型（已闭环）

| 指标 | 修正前 | 修正后（实测） | 达标裁决 |
| :--- | :--- | :--- | :---: |
| **展示底座 `mesh_choco_plinth`** | 残留 | **已彻底剥离**（盒底直落 `bboxMinY = 0.000000 m`） | **PASS** |
| **未用材质 `/materials/5`** | 1 个未用（`mat_choco_outer_plinth_rim`） | **`0` 个未用材质**（仅保留 4 个有效材质） | **PASS** |
| **礼盒姿态与包围盒** | 开盒展开态 `425.8 × 44.0 × 236.6 mm` | **紧凑闭合天地盖礼盒 `219.0 × 40.5 × 170.5 mm`**（匹配 Bundle `80×86 mm` 槽位零压扁） | **PASS** |
| **三角面数** | `24,986 tris` | **`4,142 tris <= 12,000 tris`** | **PASS** |
| **体积 / 哈希（逐字节同源）** | `157,204 B` | **`111,100 B`（`108.5 KB << 350 KB`），`sha256 = f8021131f900...`** | **PASS** |
| **Gate A / B / C** | 曾含未用材质 | **`model_gate.py` 8/8 PASS · Khronos 8/8 `0/0/0` · `71.3 ms` GLTFLoader / `127.5 ms` R3F** | **PASS** |

渲染实拍证据见 `P1/_trial/evidence/choco_lod2_compact_closed.png`。

---

## 专项核查 4 · Tumbler `lid_top`（`DeltaE = 65.032`）与 `floral_mid_band`（`DeltaE = 11.087`）根因说明与校准

1. **根因确认（`lid_top = 65.032`）**：
   - 经逐像素纵剖面扫描（`x = 768`）核实：**主因为 2D/3D ROI 采样框错位，次因为杯盖高光偏亮**。上轮固定坐标 `(yf=0.16, xf=0.48)` 在 2D 海报中命中**奶白色翻盖搭扣**（`[225.9, 223.9, 220.6]`），而 3D 机位略近导致同一像素坐标命中**深色杯盖主体**（`[50.2, 49.4, 51.6]`），跨材质比对制造了 `65.032` 假性色差。
2. **本轮同步校准与复测结果**：
   - 机位 1:1 对齐 2D 垂直构图，校准黑曜石杯盖粗糙度/金属度（`roughness = 0.46, metallic = 0.06`）并提升中段油画花卉暖度与饱和度；
   - 重测精确语义分区（详见 `P1/_trial/evidence/gate_c_dual_engine_and_colorimetry.json` 与 `compare_tumbler_2d_vs_3d.png`）：
     - **全主体 `subjectDeltaE2000`**：**`1.190 <= 2.0`**（Choco 同步 **`0.471 <= 2.0`**）
     - **`lid_cream_clasp`（翻盖搭扣）**：**`3.395`**（自 `65.032` 彻底闭环）
     - **`upper_cream_body`（上段温润陶瓷）**：**`0.861`**
     - **`floral_full_band`（中段 360° 花卉全区）**：**`2.305`**（自 `11.087` 大幅收敛）
     - **`lid_charcoal_body`（`9.575`）与 `base_silicone_pad`（`7.386`）**：因 2D 原图暗部存在死黑（硅胶垫 `rgb=[4.5, 4.8, 6.1]`），3D 严格遵循 P2 红线保留 `rgb ~ 35–49` 柔光过渡以死守 **`pureBlackPct = 0.00%`**（`0 px` 死黑）。
