# 施工派单通知 · 空间 1 Wave 1A（`ag/mproto-wave1A-v01` · Standard 封顶内直跑指令）

- **目标分支**：
  1. 先行设计落盘分支：`design/mproto-wave1A-v01-docs`（将 `Wave1A_mproto_L5v01_FULL_PACK.zip` 内 `sv-models/` 与 `design/` 受保护设计文件原字未改合入 `main`，并同步 Google Drive 对应目录）
  2. 工程施工分支：`ag/mproto-wave1A-v01`（基于已合入上述 `L4/L5@v01` 及 Bundle `L3r2-B` / MTO `L3r2-A` 底座的 `main` 切出）
- **唯一施工依据**：`sv-models/商品模型/mproto-wave1/X/X/L5@v01/正式交付/L5_mproto_wave1A_v01_手册.md`
- **配额与立项判定（`15 v5.0 §5–§6`）**：
  - `ASSET: B-r1` · `CLASS: PRECISION` · 包干上限 **`<= 1.80%`（`7,560,000` token）/ `<= 16` 步**
  - 因 `QUOTA_PCT <= 2.00%` 且 `STEPS <= 20`，属 **Standard 单次封顶内（`OVER_STANDARD: 否`）**，无需走超额 `PROJECT` 立项豁免；用户下达「批准施工」口令后即可直接开跑，完工如实记入 `quota/LEDGER.md`。

## 执行四步曲（给 Antigravity）
1. **Step 1 · 设计基线入库**：代建 `design/mproto-wave1A-v01-docs` 原字未改落入 `L1 ~ L5@v01` 全部文件（核对 `SHA256SUMS.txt`）并代传 Google Drive `sv-models/商品模型/mproto-wave1/`。
2. **Step 2 · 建模与冷图重烘（`T08`）**：完成 `5+1` 套 `v1.1` 参数化基底（新增 `SV_MPROTO_BASE_tasting_sachet.glb`）与 `6` 款核心器物真立体化重塑（`P4-06 / P4-04 / P5-08 / P5-04 / P2-09 / P5-02R`），产出 `7` 张 `320×320` 无白边 `Cold P2` RGBA WebP，写入 `l5_budget_bytes` 与 `MODEL_MANIFEST.json`。
3. **Step 3 · 驱动与合规门控对齐**：在 `schema.v1.json` 与 `sv-glb-stage.js` 注册 `"tasting_sachet"` 并重编 `sv-glb-stage.bundle.js`；在 `CatalogFeedAdapter.js` 锁死 `/en-ca/` 首月 `!item.edible && (pool_4 || pool_5)` 精确 `16` 款非食饮过滤；全仓清零 Pool 2 旧版挤压蜂蜜残留词改为 `low-GI coconut sugar`。
4. **Step 4 · 十闸实测与交付**：跑通全池 `40` 个 `.glb` 的 Gate A / Gate B / Gate C、闭盖 `0°` `144` 帧零穿模、正方形白底图盲插、`/en-ca/` 16 款断言及双端 Playwright `1440/375` 实测，提交 `verify/ag/VERIFY_mproto_wave1A_v01.md` 核验后清理 `_trial/` 并签发 `FINAL.md` 完成三端交付。
