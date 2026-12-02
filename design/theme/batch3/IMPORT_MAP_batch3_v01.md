# IMPORT_MAP.md（Batch 3 · L1–L5@v01 完整三端映射清单 + 三线并行派工与本分支收官总表）

- **签发日期**：2026-12-02
- **交付通道状态（`11 §1-5`）**：`GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES`（扁平化独立文件直出，零缩水）
- **一键还原标准目录树命令**：
  `python3 scripts/gemini_unpack.py --flat <下载文件夹路径> batch3_L1_to_L5_tree.zip`

---

## 一、 Batch 3 本次新增签发文件（`L4 + L5@v01` 合订独立文件）路径映射表

*注：按 `P0-B / Batch 1 / Batch 2` 同款入库方式，每份合订文件在还原入库 GitHub `design/` 与 Google Drive 时，同时落入对应模版的 `L4/对齐事项/` 与 `L5@v01/对齐事项/`（及 `L5@v01/正式交付/`），满足 `delivery_final.py check` 机器校验。*

| 扁平输出文件名 | 还原后的标准三端路径（`11 §2` · GitHub `design/` & Google Drive） | 关键修订与锁定内容 |
| :--- | :--- | :--- |
| `sv-theme__about-ecosystem__X__X__L5@v01__对齐事项__L4_L5_复核与施工对齐稿_about-ecosystem_v01.md` | • `sv-theme/about-ecosystem/X/X/L4/对齐事项/L4_九维复核_about-ecosystem_v01.md`<br>• `sv-theme/about-ecosystem/X/X/L5@v01/对齐事项/L5_about-ecosystem_v01_施工对齐稿.md` | **砍除五步集团“画大饼”路线** $\rightarrow$ 换装具象三步品控接缝流向动效槽（预留 `fx_seam_flow_config_url` 配置链接 + `links/LINKS.md` 标 `DEFERRED`，默认 `r1` 静态零阻塞）+ 弱 `r3` `prod_scene_choco_v01` + 两项最新合规披露 |
| `sv-theme__mechanism-rules-hub__X__X__L5@v01__对齐事项__L4_L5_复核与施工对齐稿_mechanism-rules-hub_v01.md` | • `sv-theme/mechanism-rules-hub/X/X/L4/对齐事项/L4_九维复核_mechanism-rules-hub_v01.md`<br>• `sv-theme/mechanism-rules-hub/X/X/L5@v01/对齐事项/L5_mechanism-rules-hub_v01_施工对齐稿.md` | 收编旧三张 `Statement`（固定 `#bundle-rules` / `#consolidation-rules` / `#mto-rules` 承接 `301`）+ 清零 `3%–7%` 旧规 + 锁死 `5/8/10%`、`Ship Together` 与 `MTO` 非必做预审 |
| `sv-theme__journal-guide-article__X__X__L5@v01__对齐事项__L4_L5_复核与施工对齐稿_journal-guide-article_v01.md` | • `sv-theme/journal-guide-article/X/X/L4/对齐事项/L4_九维复核_journal-guide-article_v01.md`<br>• `sv-theme/journal-guide-article/X/X/L5@v01/对齐事项/L5_journal-guide-article_v01_施工对齐稿.md` | 新建专用 `article.guide.json`（保留原 `article.json` 不删）+ `$68\text{ch}$` 8:4 编辑体 + `CatalogFeedAdapter` 动态套组草稿写入反哺 + 零医疗夸大词 |

---

## 二、 Batch 3 三方向零冲突同时开工矩阵（对齐本仓 Shopline OS 3.0 实机规范）

延续已批复的治理节奏：统一标注 **`NO_VARIANT`**，先以独立 `design/batch3-v01-docs` 合入设计文档并代传 Drive（附 `SHA256SUMS.txt`），随后三条 `ag/*` 分支零冲突并行完工、过本地 Playwright `$1440 / 375$` 与 `STRICT_HEX=1 scripts/check_gates.sh` 后推送 GitHub：

| 并行方向 | 建议施工分支 | 独占模版与 OS 3.0 同名子目录区块 (`web/sections/<name>/<name>.html`) | 独占静态资源 (`web/public/`) | 新增 `links/LINKS.md` 登记项 |
| :--- | :--- | :--- | :--- | :--- |
| **3A · 品牌与流向动效页** | `ag/theme-about-ecosystem-v01` | `web/templates/page.about.json`<br>`sv-about-curation-hero/sv-about-curation-hero.html`<br>`sv-about-seam-flow/sv-about-seam-flow.html` | `public/sv-about/sv-about.{css,js}` *(只读调 `public/sv-driver/`)* | `about-seam-flow` $\rightarrow$ **`DEFERRED`** (`sfx-about-flow`，预留动效配置链接 `fx_seam_flow_config_url`) |
| **3B · 机制收编备查页** | `ag/theme-mechanism-hub-v01` | `web/templates/page.how-routines-work.json`<br>`sv-mechanism-rules-hub/sv-mechanism-rules-hub.html` | `public/sv-mechanism-hub/sv-mechanism-hub.{css,js}` | `L-A LINKED` 只读消费 `shipping-intelligence` & `mto-status` |
| **3C · 实用指南文章页** | `ag/theme-guide-article-v01` | `web/templates/article.guide.json` *(保留 `article.json`)*<br>`sv-guide-article-main/sv-guide-article-main.html`<br>`sv-guide-routine-embed/sv-guide-routine-embed.html` | `public/sv-guide-article/sv-guide-article.{css,js}` | 消费 `CatalogFeedAdapter` (`catalog: DEFERRED`) + `BundleDriver` |

---

## 三、 本分支（缺失关联模版补齐通道）全梯队设计签发收官总览

至此，本分支规划的 **三大批次全部关联模版（共 11 套 `L1 -> L5@v01`）** 已 100% 完成设计复核与施工对齐稿签发：

1. **Batch 1A + 1B（双轨转化与双引擎宿主 · 4 套）**：`scene-hub`、`scene-detail`、`bundle-workspace`、`mto` —— 已签发 `L5@v01` 及 `PATCH-BATCH1-OS3` 批复。
2. **Batch 2（P2 信任王牌与 GMC 零容错合规 · 4 套）**：`lab-reports-archive`、`legal-entity-disclosure`、`ddp-shipping-guarantee`、`contact-support` —— 已签发 `L5@v01`（焊死双轨收款主体与源头报告口径）及 `PATCH-BATCH2-APPROVAL`。
3. **Batch 3（P3 叙事动效归口与 SEO 长尾 · 3 套）**：`about-ecosystem`（砍除五步大饼、预留 `SFX-4` 接缝流向动效配置链接）、`mechanism-rules-hub`、`journal-guide-article` —— 本轮全部签发完毕。

**下一步联调收口衔接**：待 Antigravity 推齐上述施工分支并执行 **Pre-Merge Sweep**（一次性刷新 P0 页脚与 Batch 1 微文案的两项合规细节 + 剥离 `Homepage` 残留五步集团图）后，即可提交各分支 `VERIFY_*.md` 进入统一终态 `L4_RESULT: PASS` 验收！