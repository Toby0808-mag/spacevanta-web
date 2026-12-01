# VERIFY_hero-bridge_v04.md（Hero Bridge 最终结项自验 · L5@v04 · V11 胜出变体落位）

> **模块：** `hero-bridge` ｜ **手稿版本：** `L5@v04`（采纳 V11，CAP `64,800 / 75,000`）｜ **分支：** `ag/hero-bridge-L5v04`
> **协议依据：** 总协议 v3.0（00）· 施工协议 v3.0（04）· 变体协议 v1.0（06）· 全局协议 v2.0（10）· 交付协议 v1.0（11）
> **结项清理：** 已彻底清理 `u-runs/ag/VP/V1/hero-bridge-L5v03-v1/_trial/` 及临时测试产物；`FINAL.md` 已按协议 11 同步生成。

## 一、V11 落位实测结果（Chromium 1440×900 & 375×812）
| 验收项 | 结果 | 实测数据证据 |
|---|---|---|
| **V-01..V-05** | ✅ PASS | 3 条带齐备、Plan B 3 锚点 + `Esc` 归位、DQ 7 态、2500ms 幂等单次派发、全局 `SVRootPortal` + `Esc` 归位 |
| **V-06（375×812）** | ✅ PASS | `scrollWidth === 375`（0px 横滚）、`bandABot = 484px`（≤1 屏）、主次 CTA 高 `44px`、SEO `<details>` 留 DOM |
| **V-07 / V-08（1440×900）** | ✅ PASS | `h1 = 1`、`canvas = 0`、`bandAH = 339px`、`bandBTop = 435px`（↑108px 首屏露出 Band B），严格 D-09 顺序 |
| **V-09（PALETTE）** | ✅ PASS | `STRICT_HEX=1 scripts/check_gates.sh` 裸 Hex = `0`，深金属接缝 `aura=true` |
| **V-10..V-12** | ✅ PASS | 六总闸、`hk` 默认市场 + US-EN 口径、`SpaceVanta` `translate="no" class="notranslate"`、`code_checklist.py dep` 登记 |
| **V-13（Shopline OS 3.0）** | ✅ PASS | 零二进制 `.webp`/`.svg` 依赖、原生 `{{#stylesheet}}` + `{{#var}}`/`{{#set}}` + Shopline 商品引用（实机 `$68.00`） |
