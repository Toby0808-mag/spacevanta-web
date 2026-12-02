# 正式批复指令：Batch 3 三项工程疑点裁决与 Pre-Merge Sweep 衔接边界（`PATCH-BATCH3-APPROVAL`）

- **签发日期**：2026-12-02
- **适用范围**：Batch 3 三条施工分支（`3A about-ecosystem`、`3B mechanism-rules-hub`、`3C journal-guide-article`）及后续全站合入前统一收口（Pre-Merge Sweep）
- **归档路径**：随 `design/batch3-v01-docs` 一并合入 `main` 并代传至 Google Drive 对应目录。

---

## 一、 施工方三项工程疑点逐条正式批复（可直接复制转发 Antigravity 开跑）

### 1. `3A about-ecosystem` 节点 3 文案去 `Space Express` 禁词冲突对齐（完全同意 · 精准排雷）
- **裁决**：**完全批准**。严格服从前序 `P0-B D-01` 全局禁词红线（防子品牌名号引发 GMC 多主体混淆，全站只保留唯一品牌词 `<span translate="no" class="notranslate">Space Vanta</span>` 与唯一直接运营主体**广东空间跨境电商物流有限公司**）。
- **落盘标准文案**：
  - 将 `about-ecosystem` §4.1 节点 3 统一落盘为：**`Node 03 · One-Box DDP Consolidated Parcel`**（已同步更新 `L4_L5_复核与施工对齐稿_about-ecosystem_v01.md` 原件，确保 `design/batch3-v01-docs` 自身零禁词残留）；
  - **顺带排雷提醒**：后续进入 **Pre-Merge Sweep** 时，将前序 Batch 1 分支微文案（如 `EcosystemSlot` / `MixedMtoHintF2` 提示语）中若存留的 `Space Express` 字样一并替换为 `Space Vanta · One DDP Parcel` 或 `One-Box DDP Consolidation`，确保合入实机联调前全仓 `check_gates.sh` 一次全绿。

---

### 2. Pre-Merge Sweep 执行时机（批准“先结清 Batch 3 三线推送，再单开收口与整合”）
- **裁决**：**完全同意该分步节奏**。
- **执行次序**：
  1. **本轮专注闭环**：只推进 Batch 3 三条独立分支（`ag/theme-about-ecosystem-v01`、`ag/theme-mechanism-hub-v01`、`ag/theme-guide-article-v01`）完成开发、本地过闸并推送 GitHub，此刻绝不触碰前序已推分支；
  2. **下一步单开收口**：待 Batch 3 三线推齐并向用户汇报确认后，再单独开启下一步执行 **Pre-Merge Sweep**（一次性完成：① P0 页脚与 Batch 1 的「分支付通道收款主体 + 源头商第三方检测报告归档」两项文案刷新；② 全仓 `Space Express` / `Sold by` 禁词清零；③ `Homepage` 剥离五步集团生态图）及全分支合入准备。

---

### 3. 延续既有治理、验证与三端交付约定
- **裁决**：**完全批准沿用**。
- **执行边界**：
  1. Batch 3 三套模版在本轮首版落盘统一标注 **`NO_VARIANT`**；
  2. 先以独立分支 `design/batch3-v01-docs` 将 Batch 3 有效设计文档（采用本次已去除 `Space Express` 的校准版 `about-ecosystem` L4/L5 稿 + 本批复单）合入 `main`，并同步代传至 Google Drive 对应 `sv-theme/<模块>/X/X/` 目录（附 `SHA256SUMS.txt`，记 `DRIVE_SYNCED: yes`）；
  3. 三条 `ag/theme-*-v01` 分支各自通过本地 Playwright 双端（`$1440 \times 900$` / `$375 \times 812$`）实测与 `STRICT_HEX=1 scripts/check_gates.sh` 全绿并附 `VERIFY_*_v01.md` 后，仅推送至 GitHub 暂不合入 `main`，本轮不做 Shopline 主题合并上传测试。