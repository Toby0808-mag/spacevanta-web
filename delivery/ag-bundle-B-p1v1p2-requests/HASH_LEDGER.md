# 双哈希对照表（Bundle 序列 B · P1 / V1 / P2）

两种口径：
- **BODY**：去掉末行 `SHA256:` 后的正文 SHA-256（= 申请文件内自声明的 `SHA256:` 字段）
- **FILE**：整文件 SHA-256（`sha256sum <file>`）

| REQUEST_ID | 申请自声明 SHA256 (BODY) | 整文件 SHA256 (FILE) | review/approval 引用 | 引用口径 | 校验 |
|---|---|---|---|---|---|
| bundle-B-cold2d-realcard-mapping-p1 | fa3299f72f9a0aaac3e80d72f2e8a55f62f074d888264bf24adacdf4d7693607 | fa1597bb97ebd99f54f06a67e5219caa1599559d6ee889e70272b0a73d53ab91 | fa3299f7…7693607 | BODY | ✅ |
| bundle-B-spatial-float-unified-authority-v1 | 192751e2020f39495a726ad0638a6c25cb7f941b023c3271cfad015edfaf4b27 | c464df4b3a5470cdcdb7bfa25dc11b4536ea79264e421cf7f9f7ace3ca1f11e3 | 192751e2…edfaf4b27 | BODY | ✅ |
| bundle-B-multidim-interactive-float-p2 | 76ddab25de3655632febd68f871bb366b91aa1cc3fdf0b4ea9245c5b838a033c | 054112fc2fc4695497a3a3de8a52010120a18936c1243488ea75e0f95f2a46f5 | 054112fc…a2f46f5 | FILE | ✅ |

- 复核单 / 签批单按原文逐字落盘（用户 2026-12-03 选择），不做口径统一改写；两种口径均指向同一份不可变申请文件。
- 来源包：`bundle_B_P1_V1_P2_reviews_and_approvals_v01.zip`，包内 `SHA256SUMS.txt` 8/8 OK。
