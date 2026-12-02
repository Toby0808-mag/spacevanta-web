# 正式批复指令：Batch 2 三项工程疑点裁决与全站文案收口计划（`PATCH-BATCH2-APPROVAL`）

- **签发日期**：2026-12-02
- **适用范围**：Batch 2 四条施工分支（`2A lab-reports-archive`、`2B legal-entity-disclosure`、`2C ddp-shipping-guarantee`、`2D contact-support`）及全站合入前收口准备
- **归档路径**：随 `design/batch2-v01-docs` 一并合入 `main` 并代传至 Google Drive 对应目录。

---

## 一、 施工方三项工程疑点逐条正式批复（可直接复制转发 Antigravity 执行）

### 1. P0 页脚与 Batch 1 已推分支的两项合规文案同步时机（批准按分步不打断方案执行）
- **裁决**：**完全同意建议方案**。
- **执行节奏**：
  1. **当下阶段**：不回改、不打断已推送的 P0-B 与 Batch 1 分支；专注推进 Batch 2 四条独立分支（`ag/theme-lab-reports-v01`、`ag/theme-legal-disclosure-v01`、`ag/theme-ddp-guarantee-v01`、`ag/theme-contact-support-v01`）及后续 Batch 3 分支，从源头 100% 实装最新核定的两项文案搭配。
  2. **合入进实机测试前统一收口（Pre-Merge Sweep）**：待 Batch 1、Batch 2、Batch 3 全部独立分支完工、准备与 P0-B 统一合入集成分支进实机沙盒联调前，单开一次轻量文案对齐收口（Sweep），一次性将 P0 全局页脚（Footer）、首页信任带及 Batch 1 抽屉/徽章微文案统一刷新为以下两条铁律并跑全仓 grep 清零检查：
     - **分支付通道收款口径**：唯一直接运营主体锁定**广东空间跨境电商物流有限公司**（`Space Vanta`）；当前 Credit/Debit Card（via Stripe）由香港非运营实体代收结算（全仓 `Sold by` 计数 $= 0$），后续开通的其他支付方式直接由广东空间跨境收款。
     - **源头检测报告真实口径**：全仓清零任何“我方送检 / 我方实验室测试 / 送检场合”表述，统一对齐为「核验并归档源头合作厂商提供的第三方资质检测报告 + 东莞仓随批单证核对与目标国英文/英法双语合规覆标」。

---

### 2. `page.contact.json` 模版切换与既有信任页旧资产留存策略
- **裁决**：**完全同意**。
- **执行边界**：将 `web/templates/page.contact.json` 切换绑定至新区块 `sv-contact-human-desk` + `sv-contact-selfservice-faq`；施工期间**原样保留** `web/sections/contact-form/` 以及既有 `page.trust.json`、`page.customer-care.json`、`sv-trust-hub`、`sv-policy-care-doc` 不删除，确保零引用断裂与零路径闸门报警（待全站终态 `L4_RESULT: PASS` 发布并配齐 301 映射后再按 `11 §4` 统一清理）。

---

### 3. 延续既有治理、验证与交付约定
- **裁决**：**完全批准沿用**。
- **执行边界**：
  1. Batch 2 四套模版在本轮首版落盘统一标注 **`NO_VARIANT`**；
  2. 先由独立分支 `design/batch2-v01-docs` 将 Batch 2 有效设计文档（含本批复单）原字未改合入 `main`，并同步代传至 Google Drive 对应 `sv-theme/<模块>/X/X/` 目录（附 `SHA256SUMS.txt`，记 `DRIVE_SYNCED: yes`）；
  3. 四条 `ag/theme-*-v01` 分支各自通过本地 Playwright 双端（`$1440 \times 900$` / `$375 \times 812$`）实测与 `STRICT_HEX=1 scripts/check_gates.sh` 全绿并附 `VERIFY_*_v01.md` 后，仅推送至 GitHub 暂不合入 `main`，本轮不做 Shopline 主题合并上传测试。