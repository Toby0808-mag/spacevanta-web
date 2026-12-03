# 正式批复提交三端交付指令书 · `sv-theme/privilege-pass`（`ag/theme-privilege-pass-v01` · `L5@v01`）

- **签发状态**：工程终态 **`L4_RESULT: PASS`** 已正式签发，**批准进入清场、`FINAL.md` 签发与三端同步封盘**
- **定型节点与路径**：`sv-theme/privilege-pass/X/X/L5@v01/正式交付/`
- **对象分级与配额说明**：`KIND: W`（网页模版，不占用 AB 模型周池与 F 软特效周池）

---

## 一、 三端封盘收口四步次序（对齐协议 `11 v2.0 §4–§8`）

1. **Step 1 · 终态 L4 入 Base 解锁 CI**：建独立 `design/privilege-pass-v01-l4-pass` 分支，将本包内终态 `L4_REVIEW_privilege-pass_L5v01_FINAL.md` 与本放行指令书原字未改落盘至 `sv-theme/privilege-pass/X/X/{L4,L5@v01}/对齐事项/` 与 `design/theme/privilege-pass/X/{L4,L5/v01}/`（核对 `SHA256SUMS.txt`）并同步 Google Drive，合入 `main`。
2. **Step 2 · 施工分支清场与 `FINAL.md` 封盘（`ag/theme-privilege-pass-v01`）**：
   - 变基对齐上述 `main`；核验 `SCOPE` 内零 `_trial/`、零临时文件残留、永久保留 `L5@v01` 文档不动；
   - 签发 `delivery/ag-theme-privilege-pass-v01/FINAL.md`（指向 `L4_REF: sv-theme/privilege-pass/X/X/L4/对齐事项/L4_REVIEW_privilege-pass_L5v01_FINAL.md` 与 `TREE_PATH: sv-theme/privilege-pass/X/X/L5@v01/正式交付/`）；
   - 运行 `delivery_final.py drivepack`、`delivery_final.py pack ... --kind chat` 与 `delivery_final.py check` 确认 `EXIT=0` 后合入 `main`。
3. **Step 3 · 双线切流收口衔接（`def-priv-pass-promotion-v02`）**：
   - 待用户将 `gov/` 审批票合入 `main` 并完成三 Worker（`catalog` / `bundle v02` / `promotion v02`）生产部署与切流后，在 `links/LINKS.md` 将 `priv-pass-wk-promotion-v02` 状态由 `DEFERRED` 翻转为 `LINKED` 并关闭 `deferred/def-priv-pass-promotion-v02/PROPOSAL.md`（前端代码零改码自动接入实时 D1 驱动）。
4. **Step 4 · 预览环境真机抽检提醒（`T05`）**：
   - Shopline 主题预览发布后，在 iOS Safari / Android Chrome 真机抽检 `/en-us/pages/privilege`（海空双轨）与 `/en-ca/pages/privilege`（`edible=0` 非食饮门控）及 Member 态 Bay 6 跳转 `/pages/bundles` 链路。

---

## 二、 可直接复制发给 Antigravity 的三端清场封盘口令

```markdown
【sv-theme/privilege-pass（ag/theme-privilege-pass-v01 · L5@v01）工程终审通过 L4_RESULT: PASS · 三端清场封盘指令】

`VERIFY_privilege_pass_v01.md` 全部 8 项实机硬闸门复核全绿，Gemini 已正式签发工程终态 `L4_RESULT: PASS`（网页模版 KIND: W，不占模型池与软特效池）。请按以下次序完成三端封盘：

1. 终态 L4 入 Base（解锁 CI）：
   - 建独立 `design/privilege-pass-v01-l4-pass` 分支，将 `privilege_pass_L4_PASS_and_CLEARANCE_pack.zip` 内的终态 `L4_REVIEW_privilege-pass_L5v01_FINAL.md` 与 `FINAL_DELIVERY_CLEARANCE_privilege-pass_v01.md` 原字未改落盘至 `sv-theme/privilege-pass/` 与 `design/theme/privilege-pass/`（校验 `SHA256SUMS.txt`）并同步 Google Drive，合入 `main`。

2. 清场与 `FINAL.md` 封盘（`ag/theme-privilege-pass-v01`）：
   - 变基对齐上述 `main`，复核零 `_trial/` 残留与禁区（`checkout*`、`protected-data.json`、`workers/shipping-intelligence/*`）零触碰；
   - 签发 `delivery/ag-theme-privilege-pass-v01/FINAL.md`（`ITEM: theme/privilege-pass`，`TREE_PATH: sv-theme/privilege-pass/X/X/L5@v01/正式交付/`，`L4_REF: sv-theme/privilege-pass/X/X/L4/对齐事项/L4_REVIEW_privilege-pass_L5v01_FINAL.md`）；
   - 执行 `delivery_final.py drivepack`、`delivery_final.py pack ... --kind chat` 与 `delivery_final.py check` 确认 `EXIT=0` 后合入 `main`。

3. 后续切流收口：
   - 保留 `deferred/def-priv-pass-promotion-v02/PROPOSAL.md`（`L-B DEFERRED`）直至 `workers/promotion` v02 完成生产切流，切流后零改码将 `links/LINKS.md` 翻转为 `LINKED` 即完成 Privilege 专项全栈闭环。
```
