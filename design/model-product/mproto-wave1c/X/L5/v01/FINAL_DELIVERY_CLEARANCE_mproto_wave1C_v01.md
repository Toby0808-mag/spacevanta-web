# 正式批复提交三端交付指令书 · 空间 1 Wave 1C（`ag/mproto-wave1C-v01` · `L5@v01`）

- **签发状态**：终态 **`L4_RESULT: PASS`** 已签发，**正式批准进入清场、`FINAL.md` 签发与三端同步封盘**
- **定型路径**：`sv-models/商品模型/mproto-wave1c/X/X/L5@v01/正式交付/`
- **三端收口必做五步**：
  1. **Step 1 · 终态 L4 入 Base 解锁 CI**：建独立 `design/mproto-wave1C-l4-pass` 分支，将 `L4_REVIEW_mproto_wave1C_L5v01_FINAL.md` 与本指令书原字未改合入 `main` 并同步 Google Drive。
  2. **Step 2 · 配额台账登记（`gov/` 分支）**：向 `quota/LEDGER.md` 追加一行 `ag/mproto-wave1C-v01 | B | B-r1 (mproto-wave1c)`：`~0.90% / 9 步`（AB 共享周池累计约 `~8.75% / 30%`，剩余可用 `>= 21.25%`；F 软特效周池未消耗，剩余 `> 9.15%`）。
  3. **Step 3 · 清场与 `FINAL.md` 封盘**：在 `ag/mproto-wave1C-v01` 变基对齐 `main`，确认零 `_trial/`、零临时残留且 Wave 1A 既有的 `40` 个受保护 `.glb` 零变动；签发 `delivery/ag-mproto-wave1C-v01/FINAL.md`，过 `delivery_final.py check`（`EXIT=0`）。
  4. **Step 4 · Cloudflare R2 双前缀落桶与 Custom Purge**：上传 `r2_upload_mproto_wave1C_v01.zip` 覆盖规范键、根映射键及 `MODEL_MANIFEST.json`，随后按 `R2_PURGE_URLS.txt` 在 Cloudflare 控制台执行精确 **Custom Purge**。
  5. **Step 5 · 真机抽检提醒（`17 §5 T05`）**：预览环境合入前，由用户在 iOS Safari / Android Chrome 真机复核 6 款新增器物入槽与 `/en-ca/` 精确 16 款呈现。
