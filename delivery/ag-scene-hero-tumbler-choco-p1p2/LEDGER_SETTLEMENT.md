# 配额台账实结登记单（对应 `quota/LEDGER.md` · 协议 `09` & `15 §3`）

- **结算日期**：`2026-12-03`
- **转正分支**：`ag/scene-hero-tumbler-choco-p1p2`（前置 `design/` PR #103 + #109 与 `gov/` PR #104 已合入 `main`）
- **核准依据**：`requests/P1/scene-hero-tumbler-choco-photoreal-p1.approval.md`（CAP `2,800,000`）+ `requests/P2/scene-hero-tumbler-choco-motion-light-p2.approval.md`（CAP `1,680,000`），合计 `4,480,000` 非叠加总封顶
- **已写入 `quota/LEDGER.md`（经 PR #104 `gov/` 合入 `main`）**：

```text
2026-12-03|ag/scene-hero-tumbler-choco-p1p2|B|B-P1|PRECISION|0.49|2050000
2026-12-03|ag/scene-hero-tumbler-choco-p1p2|B|B-P2|PRECISION|0.27|1120000
```

- **合计实耗**：`~3,170,000` token（`~0.75%` 整池），远低于 `4,480,000` CAP 封顶（节余 `~29.2%`）。
