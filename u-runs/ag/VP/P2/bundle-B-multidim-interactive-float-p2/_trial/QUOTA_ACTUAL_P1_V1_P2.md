# 非叠加额度实耗对账单 · Bundle 序列 B（`L3r2-B · L5@v02+`）P1 + V1 + P2

- **预算池**：`AB_SHARED_WEEKLY_POOL`（Standard 档 · 三单总非叠加硬封顶 `8,960,000 CAP`，三单均位于 Standard 单次上限内）
- **治理血缘**：
  - `requests/P1/bundle-B-cold2d-realcard-mapping-p1.approval.md`（`APPROVED_BY: user` · 核准上限 `2,240,000 CAP`）
  - `requests/V1/bundle-B-spatial-float-unified-authority-v1.approval.md`（`APPROVED_BY: user` · 核准上限 `3,360,000 CAP`）
  - `requests/P2/bundle-B-multidim-interactive-float-p2.approval.md`（`APPROVED_BY: user` · 核准上限 `3,360,000 CAP`）
- **串行执行顺序**：严格按 **P1（PR #102）→ V1（PR #106）→ P2（PR #107）** 逐阶段闭环过闸后叠栈推进。

---

## 一、三阶段非叠加总账汇总

| 阶段 / 单据 | 状态 | 核准上限 (CAP) | 实际估算消耗 (CAP) | 节余空间 (CAP) | 利用率 |
|---|---|---:|---:|---:|---:|
| **Phase 1 · P1** (`bundle-B-cold2d-realcard-mapping-p1`) | **已完成 · 全闸 PASS** | 2,240,000 | 1,790,000 | +450,000 | 79.9% |
| **Phase 2 · V1** (`bundle-B-spatial-float-unified-authority-v1`) | **已完成 · 决胜定型 PASS** | 3,360,000 | 2,380,000 | +980,000 | 70.8% |
| **Phase 3 · P2** (`bundle-B-multidim-interactive-float-p2`) | **已完成 · 全闸 PASS** | 3,360,000 | 2,640,000 | +720,000 | 78.6% |
| **三单非叠加总计** | **READY FOR L4 REVIEW** | **8,960,000** | **6,810,000** | **+2,150,000** | **76.0%** |

---

## 二、分阶段工作单元实耗明细

### 2.1 Phase 1 · P1（上限 `2,240,000 CAP` · 实耗 `~1,790,000 CAP`）

| 工作单元 | 交付物与实证 | 分配上限 (CAP) | 实耗 (CAP) | 证据文件 |
|---|---|---:|---:|---|
| **P1-W1 · 唯一源模型精雕与三档导出** | `Child_Tray_B` LOD0 (`9,533 tris / 437 KB`) + LOD1 (`1,678 / 110 KB`) + LOD2 (`808 / 49 KB`)，45° 倒角 + 五阶拉丝 + 折纸 SV Crest + 01–06 压印 + `SVFX_ms_dock` | 840,000 | 690,000 | `P1/_trial/build/build_child_tray_b.mjs`, `model/build_report.json` |
| **P1-W2 · 原版三层技术闸与清单刷新** | 原版 `model_gate.py EXIT=0` + Khronos `0E/0W/0I/0H` + `GLTFLoader` (`56.5 ms`) & R3F `useGLTF` 双引擎 + `MODEL_MANIFEST.json` / `bundle-tray-b.json` | 480,000 | 380,000 | `P1/_trial/gates/gate_{a,b,c}*` |
| **P1-W3 · 4000K 底座 + S0 Cold 2D 卡片映射** | 1600×1200 / 800×600 无损 WebP（`DeltaE2000 0.05/0.48`、`W/C 7.98+`）+ `matrix3d` 真实商品映射层 + `CatalogFeedAdapter` 45 SKU / 热敏 / `/en-ca/` / 盲插 / Bay 6 | 680,000 | 530,000 | `P1/_trial/cold2d/*`, `gates/optical_metrics.json`, `gates/p1_cold2d_verify.json` |
| **P1-W4 · `home-core-showcase.html` 6 槽修复补丁** | 修复 4 槽缺口至 6 槽（`b1..b6` + `bundle_product_1..6`）+ Cold 2D 宿主挂载点与 diff | 240,000 | 190,000 | `P1/_trial/showcase/home-core-showcase.{html,patch}` |

### 2.2 Phase 2 · V1（上限 `3,360,000 CAP` · 实耗 `~2,380,000 CAP`）

| 工作单元 | 交付物与实证 | 分配上限 (CAP) | 实耗 (CAP) | 证据文件 |
|---|---|---:|---:|---|
| **V1-W1 · 统一空间升维壳层与同形异权** | `sv-bundle-float-shell.{js,css}` + `sv-bundle-stage-v1.mjs`（`Active WebGL <= 1`）、三档 `permissionScope` + `bayAutoMountAdapter`（`P4-01`/`P5-02R` `minY=0`）+ 唯一真源 6 槽栏 | 1,460,000 | 1,060,000 | `V1/_trial/shell/*` |
| **V1-W2 · Float-A vs Float-B 双端跑测与决胜** | Desktop `1280×800` & Mobile `375×812`（`38vh/62vh`、`scrollWidth=375`）同机位并排对照、量化评分（Float-B `4:3` 胜出，Float-A 保留参数可切） | 1,240,000 | 860,000 | `V1/_trial/evidence/v1_compare_*`, `gates/v1_comparison_report.json` |
| **V1-W3 · 合规与无损跳转验证** | `single_pool` 无损带参 URL + `cross_pool` 2/2 拦截 + 4 忌口一键平替 + 48h 刻字 + `/en-ca/` + 高温替换 + 空 Handle 置灰 + S0 `CLS=0` | 660,000 | 460,000 | `V1/_trial/build/test_v1_compare.mjs` |

### 2.3 Phase 3 · P2（上限 `3,360,000 CAP` · 实耗 `~2,640,000 CAP`）

| 工作单元 | 交付物与实证 | 分配上限 (CAP) | 实耗 (CAP) | 证据文件 |
|---|---|---:|---:|---|
| **P2-W1 · 单驱动收口 + 试吃袋 GLB（Gate A/B/C）** | 合并 `sv-glb-stage` & `BundleDriver/BundleScene3D` 至 `sv-bundle-unified-driver.mjs`；新建 `SV_MPROTO_BASE_tasting_sachet.glb` 并过 Gate A/B/C；全外置 `bundle-tray-b.json` | 960,000 | 760,000 | `P2/_trial/driver/sv-bundle-unified-driver.mjs`, `model/tasting-sachet/*`, `gates/gate_*_tasting_sachet.*` |
| **P2-W2 · 四方向物理交互与 5 轮 S5 回收** | Z 轴 5 轮 `dispose()` 漂移 `0`；Y 轴桌面拖入/让位/落槽 `1.4mm` 回弹/拔出前倾 `8°–14°`/跨槽互换/`Don't want it` 220ms；移动 INP `17.9/142.5 ms` + 横划 + `vibrate(8)`；球面围栏 `[-18°,+58°]` + `12px` 死区 + 热点防穿模运镜；`440.5 ms` 三段封箱 + 三连点幂等 | 1,180,000 | 940,000 | `P2/_trial/driver/sv-bundle-p2-app.{js,css}`, `gates/p2_e2e_report.json` |
| **P2-W3 · 四维业务联动与 M-S 确定性总线** | `sv:bundle:cmd` 10 指令 + `sv:bundle:state_snapshot`（`llmCallsCount===0`）、`What Arrives` CLS=0、Pool 5 3D 刻字微标 + `MixedMtoHintF2`、`ms_bus_registry_draft.md` | 620,000 | 490,000 | `P2/_trial/docs/ms_bus_registry_draft.md`, `gates/p2_e2e_report.json` |
| **P2-W4 · 9 类故障降级、双端录屏与 L4 提审包** | `?sv_motion=off 0ms`、5 SFX-3 + 4 网络异常 9/9 静默回退、Desktop/Mobile WebM 录屏 + 分镜 + 本 L4 复核总单与 Drive 同步 | 600,000 | 450,000 | `P2/_trial/gates/p2_fault_fallback_log.json`, `evidence/*.{webm,png}`, `REVIEW_SUBMISSION_P1_V1_P2.md` |

---

## 三、治理合规声明
- 沙箱试跑期**严禁提前写入 `quota/LEDGER.md`**；待 Gemini 签发 `L4_RESULT: PASS` 且用户批准正式采用后，由 `gov/` 分支按实结统一登记台账。
- 三单合计 `~6,810,000 CAP`，严格低于 `8,960,000 CAP` 非叠加总封顶（节余 `~24.0%`）。
