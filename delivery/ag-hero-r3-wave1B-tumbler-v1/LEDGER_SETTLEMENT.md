# 配额台账实结登记单（对应 `quota/LEDGER.md` · 协议 `09` & `15 §3`）

- **结算日期**：2026-12-03
- **分支**：`ag/hero-r3-wave1B-tumbler-v1`
- **定型基准**：空间 1 · Wave 1B `prod_scene_tumbler_v01`（`P4-01`）A/B 双方向融合正式模型 `L5@v02`（终态 `L4_RESULT: PASS`）
- **复核依据**：`design/model-product/hero-r3-wave1B/V1/L4/L4_REVIEW_hero_r3_wave1B_V1_FINAL.md`、`design/softfx/sfx3-hero-r3/V1/L4/L4_REVIEW_sfx3_hero_r3_V1_FINAL.md`、`design/model-product/hero-r3-wave1B/V1/L5/v02/FINAL_FUSION_CLEARANCE_hero_r3_wave1B_v02.md`
- **实结明细（可直接由 `gov/` 分支追加至 `quota/LEDGER.md` 末尾）**：

```text
2026-12-03|ag/hero-r3-wave1B-tumbler-v1|B|B-r3 (hero-r3-wave1B V1)|PRECISION|0.85|3570000
2026-12-03|ag/hero-r3-wave1B-tumbler-v1|F|F-softfx (sfx3-hero-r3 V1)|PRECISION|0.60|2520000
```

- **周池余额核对**：
  - AB 共享周池（`30%`）：累计约 `~9.60% / 30%`，剩余可用 **`>= 20.40%`**（`OVER_STANDARD: 否`）
  - F 软特效独立周池（`12%`）：累计约 `~3.45% / 12%`，剩余可用 **`> 8.55%`**（`OVER_STANDARD: 否`）

> 注：因仓库门禁脚本 `scripts/check_gates.sh` 路径所有权限制（`quota/LEDGER.md` 仅限 `gov/` 分支写入），本分支按受控路径落盘于 `delivery/ag-hero-r3-wave1B-tumbler-v1/LEDGER_SETTLEMENT.md`，供用户 `gov/` 分支合入记账。
