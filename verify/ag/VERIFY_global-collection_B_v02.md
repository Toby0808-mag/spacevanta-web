# VERIFY · `global-collection` · `B/X/L5@v02` (`ag/global-collection-b-v02`)

- **分支：** `ag/global-collection-b-v02`（基于合入 Track 1 的 `main@c8d5a80`）
- **设计基线：** `design/theme/global-collection/B/X/L5/L5_global-collection_B_v02_手册.md`
- **交付范围：**
  - `web/sections/sv-global-collection/sv-global-collection.html`
  - `web/public/sv-global-collection/sv-global-collection.css`
  - `web/public/sv-global-collection/sv-global-collection.js`
  - `delivery/ag-global-collection-b-v02/{GLOBAL_SCAN,TOOLS,MANIFEST}.md`

## 1. 功能与规范核对
1. **CA Phase-1 隔离：** `/en-ca/collections/*` 下自动展示 `[data-sv-ca-banner]` 合规横幅，隐藏 `[data-sv-edible-tab="true"]` 与 `[data-sv-edible-pill="true"]` 及 `pool-1/2/3/food/edible` 商品卡（已修复 `non-food` 连字符误匹配）。
2. **A5 四系列导轨与第二轨快筛胶囊：** 支持 `all` / `regular` / `mto_48h` / `nut-free` / `caffeine-free` / `zero-added-sugar` / `plant-based` / `fits-30cm`，点击 `mto_48h` 同步写入 `?filter=mto_48h` 并过滤卡片。
3. **全局复用与合规：** 卡片复用 `sv-driver/sv-tagcard`（`22px` 高度、`CLS = 0`）；保留 `Regular` 与 `MTO · 48h` 双态 CTA 分流、Per-SKU `Lab Report` 守卫、脏标签（`honey` / `meat` / `dairy-short-life` / `uncertified-lithium`）屏蔽、集单 Warm-Paper 条及品牌词 `translate="no" class="notranslate"` 包裹。
4. **未触碰受保护资产：** 未修改 `Checkout`、`protected-data.json`、`web-paths.json` 及旧版 `product-collection-scene-showcase`；不做主题模板合并上传测试。

## 2. 自动化与 Playwright 双端实测
- `node --check web/public/sv-global-collection/sv-global-collection.js`：PASS
- `sv-global-collection.html` `#schema` JSON 校验 & 零 `{{!--`：PASS
- Playwright 无头 Chromium 实测（`errors=[]`）：
  - `/en-us/collections/all @1440x900`：`scrollWidth=1440`, `ca_banner=False`, `edible_visible=6`, `pool1_visible=1`, `dirty_visible=0`, `tagcard_h=22`；点击 `mto_48h` 后 URL 同步为 `?filter=mto_48h` 且仅显示 `mto_express` 卡片 `['p3']`。
  - `/en-us/collections/all @375x812`：`scrollWidth=375`, `ca_banner=False`, `edible_visible=6`, `pool1_visible=1`, `dirty_visible=0`, `tagcard_h=22`。
  - `/en-ca/collections/all @1440x900`：`scrollWidth=1440`, `ca_banner=True`, `edible_visible=0`, `pool1_visible=0`, `dirty_visible=0`, `tagcard_h=22`。
  - `/en-ca/collections/all @375x812`：`scrollWidth=375`, `ca_banner=True`, `edible_visible=0`, `pool1_visible=0`, `dirty_visible=0`, `tagcard_h=22`。
- 门禁：`STRICT_HEX=1 bash scripts/check_gates.sh main HEAD ag/global-collection-b-v02` PASS。
