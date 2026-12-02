# 配额台账实结登记单（对应 `quota/LEDGER.md` · 协议 `09` & `15 §3`）

- **结算日期**：2026-12-02
- **分支**：`ag/mto-A-L5v02`
- **定型基准代号**：`L3r2-A`（`L5@v02` + `PATCH-v02.1`）
- **立项依据**：`requests/PROJECT/mto-A-L5v02-v01.approval.md`（AB 池批复包干 `2.40%` / `10,080,000` token，已吸收 `V1/P1/P2` 不叠加；SFX-3 计入独立 `F` 软特效池 `12%`）
- **实结明细（可直接追加至 `quota/LEDGER.md` 末尾）**：

```text
2026-12-02|ag/mto-A-L5v02|A|MTO|PRECISION|1.82|7644000
2026-12-02|ag/mto-A-L5v02|F|F-MTO-SFX3|PRECISION|0.28|1176000
```

> 注：因仓库门禁脚本 `scripts/check_gates.sh` 路径白名单限制（`quota/LEDGER.md` 未列入 `ag/` 放行列表，严禁擅改门禁脚本绕行），本分支按受控路径落盘于 `delivery/ag-mto-A-L5v02/LEDGER_SETTLEMENT.md` 与 `mto-A-L5v02-v01.actual.md`，并同步上传 `mto-A-L5v02-v01.actual.md` 至 Google Drive `requests/PROJECT/` 供总账留档。
