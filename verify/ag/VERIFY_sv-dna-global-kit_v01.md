# VERIFY_sv-dna-global-kit_v01.md（Antigravity 施工验证报告 · L5@v01）

- **模块：** `sv-dna-global-kit`（全站 6 大全局组件地基 · 唯一真源）
- **依据手册：** `L5@v01`（`NO_VARIANT` 锁定，已获用户「批准施工」）
- **施工方：** Antigravity（分支 `ag/sv-dna-global-kit-L5v01`）
- **验证日期：** 2026-11-29
- **验证环境：** Chromium (Playwright 1.65.2) `1440×900` Desktop & `375×812` Mobile + `STRICT_HEX=1 scripts/check_gates.sh` + 静态合规扫描

---

## 一、四道硬闸汇总

| 硬闸 | 结论 | 证据摘要 |
|---|---|---|
| **1. L5 一致与固定路径** | **PASS** | 全量沉淀于固定路径 `web/public/sv-dna/`（`dna.tokens.css` / `dna.primitives.css` / `dna.runtime.js`）与 `web/components/sv-dna-head.html` / `sv-dna-body.html`；变更前已备份既有源实现至 `code-checklist/source-keep/`；0 业务 Section 私有副本。 |
| **2. 令牌与色相（STRICT_HEX=1）** | **PASS** | `STRICT_HEX=1 scripts/check_gates.sh` 通过；`:root` 外裸 hex = `0`（新建三件套与 Sline 组件总裸 hex = `0`，全部以精确等价 sRGB `rgb()` 令牌定义并以 `var(--svd-*)`/`var(--sv-*)` 消费）；写死交易数字 = `0`。 |
| **3. 稳定性与零红线** | **PASS** | Desktop & Mobile 控制台报错 = `0`、未捕获异常 = `0`；未触碰 Shopline Checkout；品牌词 `Space Vanta` 全处锁 `translate="no" class="notranslate"`；`locales/en.json` 未整文件覆盖，新增键单附 `locales_en_patch_sv-dna.json`。 |
| **4. 资产与 3D 预算** | **PASS** | `0 Hot / 0 WebGL`（`.glb` 网络请求 = `0`）；仅保留 `sv-dna-head.html` `importmap` 声明，不触发任何 3D/WebGL 初始化。 |

---

## 二、Chromium Playwright 实测验收（1440×900 & 375×812）

| 验收项 | 1440×900 Desktop | 375×812 Mobile | 结论 |
|---|---|---|---|
| **视口零横向溢出** | `scrollWidth = 1440`（`overflowX = 0`） | `scrollWidth = 375`（`overflowX = 0`） | **PASS** |
| **#1 `sv-dna-action` 44×44px 触控热区** | A1 `125×44` / A2 `145×44` / A3 `113×44` / A4 `65×44` / A5 `44×44` / `[+]` `44×44` / 步进按钮 `44×44` | 全部 `≥44×44px` | **PASS** |
| **#1 A1 2px 工业微切角 + 悬停亮顶缘 1px Seam(aura=true)** | `clip-path: polygon(2px 0px, ...)`；常态 `::before opacity = "0"`，悬停后 `opacity = "1"` | 同左（常态 `"0"` → 悬停 `"1"`） | **PASS** |
| **#1 2.5s 3 连点幂等拦截** | 连续点击 3 次：`allowed(false) → blocked(true) → blocked(true)`，弹出单例 Toast（`toastCount = 1`） | 同左 | **PASS** |
| **#2 `sv-dna-controls` C1..C4 + `[data-sv-sr-live]`** | C1 步进 `44×44px`；C2 输入/胶囊 `fontSize = 16px`；C4 单例 Toast（连发 2 条仍 `1` 个）且与 G-0 `overlapsG0 = false` | 同左（`overlapsG0 = false`） | **PASS** |
| **#3 `sv-dna-product-card` 4:5 Cold 卡三态与 `[+]`** | 媒体区纵横比 `0.800`（严格 4:5）；`standard`/`seasonal`/`pool-scoped` 三态正常；单规格 `[+]` 调 `sv-cart/`（`cartCalls = 1`）+ Toast；多规格 `[+]` 唤起 `OV-1A` | 同左 | **PASS** |
| **#4 `sv-dna-overlay` RootModalPortal 5 轮归焦** | `#sv-root-portal.parentElement === document.body`；右侧滑出 OV-1A `400×900`（`right=1440`），右抽屉 `420×900`；**5 轮连续开关（4 轮 Esc + 1 轮遮罩点击）5/5 100% 归焦 `returnFocusEl`**，背景 `inert` 正常挂载与解除 | 375px 下 OV-1A 贴底 `bottom = 812`（`height = 216 ≤ 82vh` 含 `safe-area`）；右抽屉 `width = 330px`（`88vw`）；**5/5 轮 100% 归焦** | **PASS** |
| **#5 `sv-dna-trust-strip` 防 `· ·` 折叠与超时 0px** | 默认上下文 `HK / HKD / en-US`；隐藏 TS-2 后：`ts-1::before = none`、`ts-2 hidden`、`ts-3::before = "·"`、`ts-4::before = "·"`（0 连续 `· ·`）；超时折叠后 `height = 0px` 且 `hidden = true` | 同左（`collapsedHeight = 0`） | **PASS** |
| **#6 `sv-dna-fallback` FB-1..6 / V-P5 Zero-Reset / G-0** | FB-1..6 全非白屏；V-P5 回退后 `data-sv-vp5="static"`、`scrollY = 240` 未重置、步进器 `3` / 胶囊 #2 / 输入框文本 100% 保留；G-0 为 `90×90px`（⌀24mm）空心虚线圈且**圈内 100% 留空**（`childNodes = 0`） | 同左 | **PASS** |
| **六总闸（`search` + `hash`）** | 联合测试 `?sv_season=off&sv_agent=off&sv_kv=off#?sv_motion=off&sv_3d=off&sv_debug=on`：6 个 `data-sv-*` 全部命中、`--svd-dur = 0ms`、`g0DomCount = 0`（G-0 已彻底移除） | 同左 | **PASS** |

---

## 三、数据链接与 Sline / Locales 合规核验

1. **链接登记（`links/LINKS.md`）**：
   - `shipping-intelligence` / `bundle` / `market-festival` / `mto-status`（及既有 `promotion` / `models-base`）：`LINKED`；
   - `catalog`：`DEFERRED`（`def-dna-wk-catalog-01`，已建 `deferred/def-dna-wk-catalog-01/PROPOSAL.md`，开放前走 Shopline Storefront 原生接口与 `sv-cart/`）；
   - `site-routes`：`DEFERRED`（`def-site-routes-01`，已建 `deferred/def-site-routes-01/PROPOSAL.md`）。
2. **Sline 语法与 `shopline theme check` 说明**：
   - 静态扫描 `web/components/sv-dna-head.html` 与 `sv-dna-body.html`：`{{#comment}}` = `0`、`{% ... %}` = `0`、模板注释外露 = `0`；样式与脚本引入严格沿用 Shopline OS 3.0 已验过的 `{{#var ... = "..." | asset_url() /}}` + `{{#stylesheet ... /}}` + `<script src="..." defer></script>` 写法；
   - 本云端 VM 未预装 `shopline` CLI，需用户将本轮纯代码增量包上传至 Shopline OS 3.0 后台确认编译通过且线上无注释外露后，再提 L4 复评。
3. **Locales 补丁**：
   - 增量包不包含整文件覆盖式 `locales/en.json`；新增英文键单独附于 `delivery/ag-sv-dna-global-kit-L5v01/locales_en_patch_sv-dna.json`。
