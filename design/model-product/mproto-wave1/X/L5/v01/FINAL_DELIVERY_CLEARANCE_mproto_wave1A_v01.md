# 正式批复提交三端交付指令书 · 空间 1 Wave 1A（`ag/mproto-wave1A-v01` · `L5@v01`）

- **签发状态**：终态 `L4_RESULT: PASS` 已签发，**正式批准进入清场、`FINAL.md` 签发与三端同步封盘**
- **定型节点与路径**：`sv-models/商品模型/mproto-wave1/X/X/L5@v01/正式交付/`
- **关联分支**：
  1. 先落盘终态 L4 记录：`design/mproto-wave1A-l4-pass`（将 `L4_REVIEW_mproto_wave1A_L5v01_FINAL.md` 与本指令书原字未改合入 `main`，满足 `delivery_final.py check` 对 base 分支含 `L4_RESULT: PASS` 的前置校验）
  2. 施工封盘分支：`ag/mproto-wave1A-v01`（变基对齐上述 `main` 后生成 `FINAL.md` 并合入主干）

---

## 一、 三端交付收口必做五步清单（对齐协议 `11 v2.0 §4–§8` & `15 §3`）

1. **Step 1 · 终态 L4 入 Base**：由 `design/` 分支将同包 `L4_REVIEW_mproto_wave1A_L5v01_FINAL.md` 落入 `design/model-product/mproto-wave1/X/L4/` 与 `sv-models/商品模型/mproto-wave1/X/X/L4/对齐事项/` 并合入 `main`，同步代传 Google Drive 对应目录。
2. **Step 2 · 施工范围清场核验**：确认 `SCOPE` 内零 `_trial/`、零临时校验残留、零 `*.bak/*.old/.DS_Store`；所有历史与当期 `L5@vNN` 永久保留不清理。
3. **Step 3 · 配额台账登记（`15 §3`）**：在 `quota/LEDGER.md` 追加一行 `ag/mproto-wave1A-v01 | B | B-r1 (mproto-wave1)` 实际消耗记录（确认处于 Standard `<= 1.80% / <= 16 步` 内）。
4. **Step 4 · 签发 `delivery/ag-mproto-wave1A-v01/FINAL.md` 并生成双包**：
   - `ITEM: model-product/mproto-wave1`
   - `TREE_PATH: sv-models/商品模型/mproto-wave1/X/X/L5@v01/正式交付/`
   - `L4_REF: sv-models/商品模型/mproto-wave1/X/X/L4/对齐事项/L4_REVIEW_mproto_wave1A_L5v01_FINAL.md`
   - 运行 `delivery_final.py drivepack` 与 `delivery_final.py pack ... --kind chat` 生成 Drive 归档包与对话框主题增量包，执行 `delivery_final.py check` 确认 `EXIT=0`。
5. **Step 5 · Cloudflare R2 双前缀落桶与 `33` 条覆盖键精确清缓存（衔接 PR #72 `CFOPS`）**：
   - 将已核验通过的 `r2_upload_mproto_wave1A_v01.zip` 解压上传至 R2 存储桶 `sv-models`（同时覆盖规范前缀 `sv-model/...`、根映射 `assets/...`、`product/...` 及兼容键 `sv-model/assets/bundle/B/mproto/...`）；
   - **关键防旧缓存动作**：上传完成后，立即按包内 `R2_PURGE_URLS.txt` 所列全部 **`33` 条同名覆盖 URL**（含 5 套 `v1.1` 基底、6 款重塑立体 Hero、`SV_MPROTO_P5_02R_cold_p2.webp` 及对应 `MODEL_MANIFEST.json`）在 Cloudflare 控制台执行 **Custom Purge（按 URL 精确清除）**，确保边缘节点立即吐出新版立体模型而非 1 年 Immutable 旧缓存；
   - **真机抽检提醒（`T05`）**：上线预览后由用户在 iOS Safari 与 Android Chrome 真机完成 6 格立体剪影与移动端 Tap-to-Snap 最终抽检。
