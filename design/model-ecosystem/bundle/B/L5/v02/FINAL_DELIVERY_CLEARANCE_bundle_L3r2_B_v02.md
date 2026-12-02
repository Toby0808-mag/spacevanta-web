# 正式批复提交三端交付指令书：Bundle 生态业务模型（定型代号 `L3r2-B` · `ag/bundle-B-L5v02`）

- **签发日期**：2026-12-02
- **定型基准代号**：**`L3r2-B`**（生态业务模型 `KIND: M-E` · 呈现精度档 `L3 r2` · 序列 `B` · `L5@v02`）
- **前置通过依据**：`L4_REVIEW_bundle_L3r2_B_L5v02_FINAL.md`（`L4_RESULT: PASS`）及用户立项批准 `requests/PROJECT/bundle-B-L5v02-v01.approval.md`
- **执行目标**：按协议 `11_交付与对接协议_三端_v2.0.md` §4–§6 完成清场、配额实结、`FINAL.md` 签发及 GitHub / Google Drive / 对话框增量包三端同步封盘。

---

## 一、 三端交付前必做清场与归正步骤（严格按序执行）

### Step 1 · 设计侧 L4 通过件前置落库（满足 CI `delivery_final.py check`）
- 将本次签发的 `L4_REVIEW_bundle_L3r2_B_L5v02_FINAL.md` 通过 `design/` 分支原字未改同步落入以下双路径并合入 `base`（`ag/*` 分支严禁直接写 `design/*`）：
  1. `sv-models/生态业务模型/bundle/B/V1/L4/对齐事项/L4_REVIEW_bundle_L3r2_B_L5v02_FINAL.md`
  2. `design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_L3r2_B_L5v02_FINAL.md`

### Step 2 · `SCOPE` 彻底清场与 `L3r2-B` 标签核对（协议 `11 §4.4`）
- 删除本分支 `SCOPE` 范围内全部 `_trial/` 目录、验证过程临时模拟服务脚本、失败试验件及 `*.bak / *.old / *~ / .DS_Store` 残留文件。
- **严禁清理项**：序列 A `L5@v01..v03`、序列 B `L5@v01`、本版 `L5@v02` 设计手册与正式资产永久保留。
- 核对 `assets/3d/ecosystem/ag/Child_Tray_B/asset.json`、`MODEL_MANIFEST.json` 与 `web/public/sv-driver/fx/REGISTRY.json`：确认主托盘活跃档位统一标定为 `r2`（基准代号 `L3r2-B`），`LOD2`、`Bundle_MOTHER` 及 35 款槽位子件/基底标定为 `r1`；同步将 `links/LINKS.md` 中 Bundle 相关条目说明刷新对齐至 `L3r2-B (L5@v02)`。

### Step 3 · 配额实结回写与施工台账封口（协议 `09` & `15 §3/§5`）
- 据实回写 `requests/PROJECT/bundle-B-L5v02-v01.actual.md`（填写 `ACTUAL_PCT`、`ACTUAL_TOKENS`、`ESTIMATED_PCT: 2.60`）。
- 在 `quota/LEDGER.md` 追加本分支实际结算行（模型主体计入 `AB` 共享池 `30%`，`SFX-3` 外置配置与运行时计入独立 `F` 软特效池 `12%`，已吸收合并的 `V1/P1/P2` 严禁重复叠加记账）。
- 确认 `delivery/ag-bundle-B-L5v02/MANIFEST.md` 包含状态记录行 `GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES`，且 `TOOLS.md`、`GLOBAL_SCAN.md`、`code-checklist` 与 `learning` 记录齐全。

### Step 4 · 签发 `delivery/ag-bundle-B-L5v02/FINAL.md` 标准规格
在清场完毕且全部闸门脚本复跑全绿后，按以下固定字段写入 `delivery/ag-bundle-B-L5v02/FINAL.md`：

    ITEM: model-ecosystem/bundle-L3r2-B
    TREE_PATH: sv-models/生态业务模型/bundle/B/V1/L5@v02/正式交付/
    SCOPE: assets/3d/ecosystem/ag/Child_Tray_B/
    SCOPE: assets/3d/products/bundle_B_mproto/
    SCOPE: web/public/sv-bundle-workspace/
    SCOPE: web/sections/sv-bundle-workspace/
    SCOPE: web/public/bundle-mproto-cold/
    L4_REF: design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_L3r2_B_L5v02_FINAL.md
    DRIVE_SYNCED: yes
    DRIVE_PACK_ZIP: drivepack_bundle_L3r2_B_L5v02.zip
    INCREMENT_ZIP: chat_increment_bundle_L3r2_B_L5v02.zip
    INCREMENT_SHA256: <运行 delivery_final.py pack 后填入实算 64 位 SHA-256>

### Step 5 · 三端同步打包与 CI 终检指令
1. 生成 Google Drive 归档包（仅含各层 `对齐事项/` 与 `L5@v02/正式交付/` 完整文件 + `SHA256SUMS.txt`）：
   - 运行 `python3 scripts/delivery_final.py drivepack HEAD sv-models/生态业务模型/bundle/B/V1 drivepack_bundle_L3r2_B_L5v02.zip`
2. 生成对话框代码增量包（剥离 `web/` 前缀供直接导入 Shopline 主题根，并附 R2 待传 `.glb` 映射清单）：
   - 运行 `python3 scripts/delivery_final.py pack <base> HEAD chat_increment_bundle_L3r2_B_L5v02.zip --strip web/ --kind chat`
3. 执行终态总闸校验并优先合入主干（作为后续 `ag/mto-A-L5v02` 共享驱动层变基并流的基准）：
   - 运行 `STRICT_HEX=1 bash scripts/check_gates.sh <base> HEAD ag/bundle-B-L5v02` 与 `python3 scripts/delivery_final.py check <base> HEAD ag/bundle-B-L5v02`，确认输出 `EXIT=0` 后提交最终 PR 合入。

---

## 二、 本分支封板边界与下游转交声明
- `ag/bundle-B-L5v02` 完成上述三端同步交付后，**Bundle 生态母模型（`L3r2-B`）在本模型迭代分支正式封板止盈**。
- 下游 **`workers/catalog`（商品池 Worker）+ `workers/bundle`（纯机制化 Worker）正式后端开发**（届时仅需对 `CatalogFeedAdapter` 切换 1 行真实端点配置）以及 **空间 1（门面 `r3` 商品模型 `SFX-3` 解耦与高频场景单品 `M-P` 精雕）** 均移交各自独立专项分支启动，不在本分支混跑。