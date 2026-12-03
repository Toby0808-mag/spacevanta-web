# 双哈希对照表（MTO 序列 A · L3r2-A · P1 / P2 / 原 V1）

两种口径：
- **BODY**：去掉末行 `SHA256:` 后的正文 SHA-256（= 压缩包原 `.request.md` 与 `SHA256SUMS.txt` 实算值，亦即申请文件自声明的 `SHA256:` 字段与 `.review.md` / `.approval.md` 引用的 `REQUEST_SHA256`）
- **FILE**：回填末行 `SHA256:` 后的整文件 SHA-256（`sha256sum <file>`）

| REQUEST_ID | 申请自声明 SHA256 (BODY / 压缩包原文) | 整文件 SHA256 (FILE) | review/approval 引用 | 口径 | 校验 |
|---|---|---|---|---|---|
| mto-A-precision-anchors-detail-p1 | 27de0beff9fd567ab6014bc118ea1598bb10f7377fdce6cfd1ff7ca04a470bd9 | 6069fee06d342f14616f645f684e25f0b02b6575e6398eb5addebadd22213048 | 27de0bef…a470bd9 | BODY | PASS |
| mto-A-spatial-float-multidim-p2 | 0d06abe99ae6bae189948d7e8f8fd394da52c181db1ba67fb85c19b01ca1377c | 57e29f8a28570676e8558b7ed5c5edb73ba832c9a1095ea3cc7d86139d959a0c | 0d06abe9…1ca1377c | BODY | PASS |
| mto-A-spatial-float-selector-upgrade-v1 *(PR #95 · SUPERSEDED_BY_P2)* | fbf1d46b917065e7b238c24171b312bdb235a816127d6f35536d1d9f81273d20 | *(留存 PR #95 只读不改)* | fbf1d46b…81273d20 | BODY | PASS |

- 来源包：`mto_A_P1_P2_reviews_and_approvals_v01.zip`，包内 `SHA256SUMS.txt` 9/9 OK。
- 复核单（`design/`）与批复单（`gov/`）均逐字原样落盘。
