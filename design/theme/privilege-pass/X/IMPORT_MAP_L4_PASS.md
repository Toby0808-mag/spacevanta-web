# IMPORT_MAP · `sv-theme/privilege-pass` 工程终审通过（`L4_RESULT: PASS`）与三端交付放行包

- **终审结论**：**`L4_RESULT: PASS`**（`L5@v01 §五` 八道实机工程硬闸门 `8/8` 全绿通过）
- **状态**：`GEMINI_DRIVE_UPLOAD: TIMEOUT_FILES`（标准三端同树 `.zip` 包）
- **三端落盘方法**：
  1. **Google Drive**：解压后将 `sv-theme/` 合并拖入云端根目录对应路径；
  2. **GitHub 仓库**：经独立 `design/privilege-pass-v01-l4-pass` 分支将 `sv-theme/` 与 `design/` 原字未改合入 `main`（核对 `SHA256SUMS.txt`），解锁 `ag/theme-privilege-pass-v01` 签发 `FINAL.md` 并执行 `delivery_final.py check`。

| 包内三端同树路径 | 用途说明 |
| :--- | :--- |
| `sv-theme/privilege-pass/X/X/L4/对齐事项/L4_REVIEW_privilege-pass_L5v01_FINAL.md` | 三端权威主树：工程终态 `L4_RESULT: PASS` 复核报告 |
| `design/theme/privilege-pass/X/L4/L4_REVIEW_privilege-pass_L5v01_FINAL.md` | 仓库 `design/` 保护区同源镜像 |
| `sv-theme/privilege-pass/X/X/L5@v01/对齐事项/FINAL_DELIVERY_CLEARANCE_privilege-pass_v01.md` | 三端权威主树：正式批复提交三端交付与清场封盘指令 |
| `design/theme/privilege-pass/X/L5/v01/FINAL_DELIVERY_CLEARANCE_privilege-pass_v01.md` | 仓库 `design/` 保护区同源镜像 |
| `SHA256SUMS.txt` | 逐字节 SHA-256 校验清单（`bareHex = 0` · 禁词 `= 0`） |
