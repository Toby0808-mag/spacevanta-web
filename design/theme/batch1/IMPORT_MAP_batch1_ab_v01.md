# IMPORT_MAP.md（Batch 1A + 1B · L1–L5 全套三端导入映射与四方向并行开工矩阵）

- **交付批次**：`sv-theme/` 关联模版补齐分支 · Batch 1A（`scene-hub` / `scene-detail`）+ Batch 1B（`bundle-workspace` / `mto`）**`L1 -> L2 -> L3 -> L4 + L5@v01` 全套签发完毕**
- **交付通道状态（`11 §1-5`）**：`GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES`
- **一键还原命令**：`python3 scripts/gemini_unpack.py --flat <文件夹路径> batch1_L1_to_L5_out.zip`（自动将 `__` 还原为标准 `sv-theme/...` 层级同步 Drive 与 GitHub `design/` 分支）

---

## 一、 本轮新增：L4 九维复核 + L5@v01 正式施工对齐稿（4 份独立合订件）

> **双路径归档说明**：每份合订件同时包含完整的 **第一部分 L4 九维复核（`DESIGN_L4_AUDIT: PASS` + 旧模版四向裁决）** 与 **第二部分 `L5@v01` 不可变施工对齐稿**；导入仓库时以 `L5@v01/对齐事项/` 为主落位，并在 `L4/对齐事项/` 同步留存同源副本（待施工方提交 `VERIFY_*.md` 实机数据后再补入终态 `L4_RESULT: PASS`）。

| 扁平输出文件名 | 还原后的标准三端主路径（`11 §2`） | 设计复核状态 |
| :--- | :--- | :--- |
| `sv-theme__scene-hub__X__X__L5@v01__对齐事项__L4_L5_复核与施工对齐稿_scene-hub_v01.md` | `sv-theme/scene-hub/X/X/L5@v01/对齐事项/L4_L5_复核与施工对齐稿_scene-hub_v01.md`<br>*(同步映射 `.../L4/对齐事项/`)* | `DESIGN_L4_AUDIT: PASS`<br>`L5@v01 SIGNED` |
| `sv-theme__scene-detail__X__X__L5@v01__对齐事项__L4_L5_复核与施工对齐稿_scene-detail_v01.md` | `sv-theme/scene-detail/X/X/L5@v01/对齐事项/L4_L5_复核与施工对齐稿_scene-detail_v01.md`<br>*(同步映射 `.../L4/对齐事项/`)* | `DESIGN_L4_AUDIT: PASS`<br>`L5@v01 SIGNED` |
| `sv-theme__bundle-workspace__X__X__L5@v01__对齐事项__L4_L5_复核与施工对齐稿_bundle-workspace_v01.md` | `sv-theme/bundle-workspace/X/X/L5@v01/对齐事项/L4_L5_复核与施工对齐稿_bundle-workspace_v01.md`<br>*(同步映射 `.../L4/对齐事项/`)* | `DESIGN_L4_AUDIT: PASS`<br>`L5@v01 SIGNED` |
| `sv-theme__mto__X__X__L5@v01__对齐事项__L4_L5_复核与施工对齐稿_mto_v01.md` | `sv-theme/mto/X/X/L5@v01/对齐事项/L4_L5_复核与施工对齐稿_mto_v01.md`<br>*(同步映射 `.../L4/对齐事项/`)* | `DESIGN_L4_AUDIT: PASS`<br>`L5@v01 SIGNED` |

---

## 二、 多方向并行开工派单矩阵（零文件冲突 `SCOPE` 物理隔离）

当你在 `gov/` 下达 **「批准施工」** 后，Antigravity（及在 `STATUS: HANDOVER` 时辅助的 Cursor）可同时拉起 **4 条网页模版施工线 + 已批复的 2 条生态模型施工线** 并行推进，各线写权限物理隔离如下：

| 并行工作流 | 建议施工分支名 | 独占可写文件范围（`SCOPE` · 零交叉冲突） | 只读共享全局依赖（禁重复造轮子） | 重点风控验收卡点 |
| :--- | :--- | :--- | :--- | :--- |
| **方向 1A-1**<br>`scene-hub` | `ag/theme-scene-hub-v01` | `web/templates/page.routines.json`<br>`web/sections/sv-routine-hub-*.html`<br>`web/assets/sv-scene-hub.{css,js}` | `public/sv-dna/`<br>`public/sv-driver/catalog-adapter/`<br>`public/sv-bundle/BundleDriver.js` | `0 WebGL`；`/en-ca/` 首月器物门控；M4 右轨 MTO 导流写明「72h 可行性评估请求，非必做承诺」；旧 `scene-showcase` 标 Retire+301 |
| **方向 1A-2**<br>`scene-detail` | `ag/theme-scene-detail-v01` | `web/templates/page.routine-detail.json`<br>`web/sections/sv-scene-*.html`<br>`web/assets/sv-scene-detail.{css,js}` | 同上 + `sv-glb-stage.bundle.js`<br>`SpaceVanta.models.mto.mountCornerCard` | `S0->S3` 3000ms 回退；`CLS=0` 双态覆标抽屉；`Z1` 零动效；M4 `Complete the Corner` 锁死 `Request 72h Feasibility Review ($0)` |
| **方向 1B-1**<br>`bundle-workspace` | `ag/theme-bundle-workspace-v01` | `web/templates/page.bundles.json`<br>`web/sections/sv-bundle-atelier-desk.html`<br>`web/assets/sv-bundle-workspace.{css,js}` | 同上 + 模型侧 `bundle/B/V1/L5@v02` (`Hero 3D + Auto M-Proto`) | 剥离五步集团图；修正 H1 笔误；Mobile 38/62 `Tap-to-Snap`；Pool 5 随箱仅限标准安全区模板，超界导流 `/mto` 评估 |
| **方向 1B-2**<br>`mto` | `ag/theme-mto-v01` | `web/templates/page.mto.json`<br>`web/sections/sv-mto-spine-studio.html`<br>`web/assets/sv-mto-studio.css`<br>`web/public/sv-model/mto/` | `public/sv-dna/`<br>`workers/mto-status` (L-A)<br>模型侧 `mto/A/V1/L5@v02` | **四道防线锁死「Request $\neq$ 必做承诺」**（禁 `Order/Buy Custom`、前置公差锁与拒批红线并列、三向结局含 `Declined`、动态 `hold_hours`） |

> **多语言 `locales/*.json` 防冲突约定**：并行分支新增多语言词条时，各自挂在专属命名空间键下（`sv_scene_hub.*`、`sv_scene_detail.*`、`sv_bundle_desk.*`、`sv_mto_spine.*`），合入主干零键名碰撞。

---

## 三、 前序已过闸归档索引（L1–L3）

- **L1 测试任务单（4 份）**：`sv-theme/{scene-hub,scene-detail,bundle-workspace,mto}/X/X/L1/对齐事项/L1_测试任务单_*_v01.md`
- **L2 初稿与五概念变体（4 份）**：`sv-theme/{scene-hub,scene-detail,bundle-workspace,mto}/X/X/L2/对齐事项/L2_初稿与概念变体_*_v01.md`
- **L3 交互式预演工作台与核验单（5 份）**：`sv-theme/batch1/L3/交互预演工作台_v01.html` + 4 份 `L3_交互预演核验单_*_v01.md`