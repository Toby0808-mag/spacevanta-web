# 配额台账实结备忘 · MTO 序列 A（`L3r2-A · L5@v03` · P1+P2）

- **结算日期**：2026-12-04
- **批准方**：`APPROVED_BY: user`（已由 `gov/mto-A-L3r2-L5v03-settlement` / PR #115 正式回写 `quota/LEDGER.md` 与两份 `.actual.md`）
- **立项非叠加封顶**：`4,480,000 CAP`（P1 `1.68M` + P2 `2.80M`，AB 共享周池；原 PR #95 V1 记 `SUPERSEDED_BY_P2` / `0 CAP`）
- **实结明细（合计 `4,025,000 CAP` / 约 `0.96%`，较封顶节余 `+455,000 CAP` / `10.2%`）**：
  - `requests/P1/mto-A-precision-anchors-detail-p1.actual.md`：`1,468,000 / 1,680,000 CAP`（`0.35%`，节余 `12.6%`）
  - `requests/P2/mto-A-spatial-float-multidim-p2.actual.md`：`2,557,000 / 2,800,000 CAP`（含基线 `2,412,000` + L4 路径 A 补件 `145,000`，`0.61%`，节余 `8.7%`）
  - `requests/V1/mto-A-spatial-float-selector-upgrade-v1`：`SUPERSEDED_BY_P2`（`0 CAP`）
- **台账行（已入 `quota/LEDGER.md`）**：
```text
2026-12-04|ag/mto-A-L5v03|A|MTO|PRECISION|0.35|1468000
2026-12-04|ag/mto-A-L5v03|A|MTO|PRECISION|0.61|2557000
```
