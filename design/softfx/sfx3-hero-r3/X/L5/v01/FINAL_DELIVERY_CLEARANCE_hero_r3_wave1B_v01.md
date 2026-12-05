# 正式批复提交三端交付指令书 · 空间 1 Wave 1B（`ag/hero-r3-wave1B-v01` · `L5@v01`）

- **签发状态**：模型侧（`hero-r3-wave1B`）与软特效侧（`sfx3-hero-r3`）双线工程终态 **`L4_RESULT: PASS`** 均已签发，**正式批准进入清场、`FINAL.md` 签发与三端同步封盘**
- **定型双路径**：
  - 模型主树：`sv-models/商品模型/hero-r3-wave1B/X/X/L5@v01/正式交付/`
  - 软特效主树：`sv-softfx/sfx3-hero-r3/X/X/L5@v01/正式交付/`
- **关联分支推进顺序**：
  1. **Step 1 · 终态 L4 入 Base 解锁 CI**：建独立 `design/hero-r3-wave1B-l4-pass` 分支，将本包内两份终态 `L4_REVIEW_*_L5v01_FINAL.md` 与本指令书原字未改落盘至 `sv-models/`、`sv-softfx/`、`design/model-product/`、`design/softfx/` 合入 `main`，并同步 Google Drive 对应目录。
  2. **Step 2 · 配额台账登记（`gov/` 分支）**：由治理分支向 `quota/LEDGER.md` 追加本次实测消耗（均未超 Standard 单次封顶）：
     - `ag/hero-r3-wave1B-v01 | B | B-r3 (hero-r3-wave1B)`：`~1.05% / 9 步`（计入 AB 共享周池 30%，累计已用 `~7.85%`，余量 `>= 22.15%`）；
     - `ag/hero-r3-wave1B-v01 | F | F-softfx (sfx3-hero-r3)`：`~0.85% / 8 步`（独立计入 F 软特效周池 12%，余量 `> 9.15%`）。
  3. **Step 3 · 清场与 `FINAL.md` 封盘**：在 `ag/hero-r3-wave1B-v01` 变基对齐上述 `main`，核验 `SCOPE` 内零 `_trial/`、零临时残留、历史 `L5@vNN` 完整保留；签发 `delivery/ag-hero-r3-wave1B-v01/FINAL.md`，生成 Drive 归档包与对话增量包并过 `delivery_final.py check`（`EXIT=0`）。
  4. **Step 4 · Cloudflare R2 双前缀落桶与 Custom Purge**：将 Wave 1B 全部 6 个 `.glb`（`lod0 / lod1 / lod2`）上传至 R2 桶 `sv-models` 的规范键（`sv-model/product/p4-01/...`、`sv-model/product/p5-02r/...`）与兼容覆盖键（`product/prod_scene_*`）并更新 `MODEL_MANIFEST.json`，随后对照 `R2_PURGE_URLS.txt` 在 Cloudflare 控制台执行精确 **Custom Purge**，防止边缘旧缓存命中。
  5. **Step 5 · 真机抽检提醒（`17 §5 T05`）**：部署至预览环境后，由用户在 iOS Safari 与 Android Chrome 真机复核随行杯 4800K 流线高光、巧礼盒 12 颗单颗升坛流畅度及 `/en-ca/` 只读工艺态无食饮 CTA。
- **排期锁定备注**：Wave 1B 预留的第 3 款重度 `r3` 模型（`scene_bundle_hero_r3` / `RESERVED_SLOT_3`）明确暂停排队，**须待 Wave 1C 完成工程终审复核后再启动立项**。
