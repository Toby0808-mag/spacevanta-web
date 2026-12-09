# RELEASE_APPROVAL_bundle_series_A_L3r2.md

- **SERIES_ID**: 序列A（第一代 Bundle 全生态 3D 模型）
- **MODEL_STATE**: L3 r2（已确认无误，准许放行）
- **L4_STATUS**: L4_RESULT: PASS
- **MARKET_AND_LANG**: 默认市场 HK，文案与语言内容对齐英文（English）
- **DRIVE_UPLOAD_MODE**: MANUAL_UPLOAD_AFTER_30S_TIMEOUT（暂停自动上传 Drive，直接在对话输出由用户手动上传）

## 一、放行与补齐确认
1. Bundle 模型 L3 r2 状态确认通过，准予放行进入协议 11「先清后交」三端交付。
2. 补齐核对项：品牌词 `translate="no" class="notranslate"` 保护、默认市场 HK + 英文文案、范围内 `_trial/` 清理、`FINAL.md` 过 `scripts/delivery_final.py check`、R2 `sv-models`（禁 `r2.dev`，键前缀 `sv-model/assets/bundle/` / `sv-model/product/<商品>/`，需改配置走 `requests/CFOPS/`）。
3. 三端交付落位：
   - ① GitHub：施工分支完整版 PR 合入主干（含 `FINAL.md` 与主干 `L4` 通过记录）。
   - ② Drive：完整版本备份于 `<类别>/<事项>/<角色>/…`（声明 `DRIVE_SYNCED: yes`；超时转对话手动上传）。
   - ③ 对话：增量可上传包（标明新增 / 替换 / 删除与 SHA-256，严格对齐主干差异）。
