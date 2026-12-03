# 实机工程验收报告 · `sv-theme/privilege-pass`（`/{market}/pages/privilege` · `L5@v01`）

- **施工分支**：`ag/theme-privilege-pass-v01`
- **唯一权威施工依据**：`design/theme/privilege-pass/X/L5/v01/L5_privilege-pass_v01_手册.md`（PR #91 `design/privilege-pass-v01-docs` 已原字未改入库并同步 Google Drive `sv-theme/privilege-pass/X/X/{L3,L4,L5@v01}/`）
- **对象类型与分级**：`KIND: W`（网页模版，不占 AB 模型周池与 F 软特效周池）· 目标呈现档 **`r2 -> r1`**（`0 WebGL / 0 GLB`）
- **关联后端协同**：`workers/promotion` v02（对外名 `Privilege`，PR #76/#77/#78 已完成 `V-PR-01..12` 12/12 PASS，PR #79 已签 `L4_RESULT: PASS`）；在生产切流前，本独立页按 `L5@v01 §4.1` 以 `L-B (DEFERRED)`（`def-priv-pass-promotion-v02`）兼容运行并已通过真实 `workers/promotion` v02 Schema 联调验证。
- **验收日期**：`2026-12-03`

---

## 一、 交付文件清单（Shopline OS 3.0 实机落位）

| 文件路径 | 职责与实测指标 |
| :--- | :--- |
| `web/sections/sv-privilege-pass/sv-privilege-pass.html` | Shopline OS 3.0 Section 主区块模板（SSR 零阻塞骨架 + 唯一运营主体法律披露 + 合法 `{{#schema}}`） |
| `web/public/sv-privilege-pass/sv-privilege-pass.css` | `C-02` Split Passbook Vault + Bento Mechanism Deck 样式表（全消费 `RES-01` 令牌、`bareHex = 0`、`Z1` 强制 `0ms`） |
| `web/public/sv-privilege-pass/sv-privilege-pass.js` | 零依赖轻量运行时（`11,168 B` gzipped = **`10.91 KB gz <= 12 KB gz`**；纯 DOM API 零字符串注入） |
| `web/templates/page.privilege.json` | 路由模板绑定 `sv-privilege-pass`（映射 `/{market}/pages/privilege`） |
| `web/i18n/en.json` & `web/i18n/zh-hans-cn.json` & `web/i18n/*.schema.json` | 中英文前台文案及 8 语言后台 Schema 键（品牌锁词 100% 保持原词） |
| `links/LINKS.md` & `deferred/def-priv-pass-promotion-v02/PROPOSAL.md` | 登记 `priv-pass-tpl` (`LINKED`) 与 `priv-pass-wk-promotion-v02` (`DEFERRED`) |

---

## 二、 `L5@v01 §五` 8 项必测实机验收结果（Headless Chromium Playwright 实测）

| 序号 | 验收项 | 实测证据 | 判定 |
| :---: | :--- | :--- | :---: |
| **1** | **仓内全闸门与代码纯净度** | `STRICT_HEX=1 bash scripts/check_gates.sh` 全绿（`OK: gates passed (ag)`）；`bareHex = 0`、DOM 字符串注入 `= 0`、外链 CDN `= 0`、`0 WebGL / 0 GLB`、禁词 `= 0`、全部可见节点（含按钮）锁词 `notranslate` 漏包数 `= 0`；JS 压缩体积 `11,168 B`（`10.91 KB gz <= 12 KB gz`）。 | **PASS** |
| **2** | **双态鉴权与草稿桥接** | Guest 态锁定 `Only Preview · Locked`（`0 / 3`），点击试吃标本自动写入 `localStorage['sv_privilege_intent_v1']`（`skuId: "TST-P1-05R", market: "us"`）；Member 态（`Member Active · HMAC OK`，`3 / 3`）自动恢复意向并调用 `POST /privilege/preselect` 签发 `_sv_priv_token`（`sv_hmac_tok_verified_001`）写入 `localStorage['sv_routine_draft_v1'].bays[5]`；模拟删品 `<5` 件即刻触发 `AUTO-STRIPPED` 并降档 `10% -> 8%`、`btnDisabledAt4 = true`。 | **PASS** |
| **3** | **四市场本币与 CA 非食饮门控** | `/en-us/` 渲染 USD Sea（`$55 -> $45`）+ Air 双轨与 Level 2 `$0 Extra`；`/en-gb/` 渲染 GBP Air 单轨 + `≤ £135` 免关税护栏（零 Sea 行）；`/en-ca/` 激活顶部 `CA Phase-1 Gate: edible=0` 横幅且食饮标本 DOM 节点 `[data-sv-edible="1"] === 0`、非食饮标本 `[data-sv-edible="0"] === 3`；`/en-hk/` 渲染 HKD 近程单轨（`HK$320 -> HK$250`）。 | **PASS** |
| **4** | **D1 机制热插拔重构 (`1/2/3/4`)** | 动态注入 `1 / 2 / 3 / 4` 条机制配置（含热插拔 `PM-03B`），Bento Deck 零改写 HTML 实时渲染 `1 / 2 / 3 / 4` 张卡片，末卡宽度占比 `[1.0, 1.0, 0.49, 1.0]` 零空洞，实测 **`CLS === 0.0000`**（`shiftLog = []`）。 | **PASS** |
| **5** | **`r1 / r2` 分档与 `Z1` 冻结** | `?sv_motion=off&sv_season=off` 实测 `data-sv-tier="r1"`、`data-sv-season="off"`、金属微反射 `::after opacity === "0"`；`prefers-reduced-motion: reduce` 实测 `--sv-priv-fx-dur === "0ms"`；全页 `24` 个 `.sv-z1-btn` / `.sv-num` 节点 `badZ1 === 0`（全部 `transitionDuration = 0s, animationName = none`）。 | **PASS** |
| **6** | **双刺故障注入** | Spike 1（模拟 `workers/promotion` > 3000ms 超时）：`AbortController` 于 `3464 ms` 自动熔断，显示非阻塞静态 Charter 提示条，**`uncaughtPageErrors === 0`**；Spike 2（空 Handle / `checkoutReady: false`）：CTA 置灰锁定为 `Preview Only · Handle Syncing`（`disabled = true`），零 404。 | **PASS** |
| **7** | **双端视口与 CWV** | Desktop `1440×900`：**`CLS = 0.0000`**、`LCP = 108 ms`、`scrollWidth = 1440`、最小触控高度 `44 px`；Mobile `375×812`：**`CLS = 0.0000`**、`LCP = 156 ms`、`scrollWidth = 375`（零横向溢出）、最小触控高度 `44 px`。 | **PASS** |
| **8** | **禁区零触碰与零残留** | `git diff` 证明零触碰 `checkout*`、`protected-data.json`、`workers/shipping-intelligence/*` 及封存 `L5`；`SCOPE` 内零 `_trial/`、`.bak` 或临时文件残留；唯一运营主体完整披露为「广东空间跨境电商物流有限公司（香港实体仅作 Stripe 收款）」。 | **PASS** |

---

## 三、 与 `workers/promotion` v02 后端契约对齐核验结论

1. **后端现况核对**：`workers/promotion` v02 已于 PR #76（规格书）、PR #77（BACKEND/CFOPS 申请）、PR #78（完整代码 + T07 12/12 PASS）及 PR #79（三 Worker 终审 `L4_RESULT: PASS` 与切流清关单）就绪，待用户 `gov/` 审批票合入 `main` 并完成生产切流。
2. **前后端契约一致**：本独立页运行时原生对接 `GET /privilege/hub?market={mkt}&season={auto|off}`（消费 `PM_01_SLOT_BOOST`、`PM_02_FREIGHT_TIER`、`PM_03_STAMP_RESERVE` 及任意热插拔扩展机制）与 `POST /privilege/preselect`（签发 `_sv_priv_token` 桥接 `sv_routine_draft_v1`），在 `workers/promotion` v02 尚未切流前以 `L-B (DEFERRED)` 静态 Charter 无缝兼容，上线后零改码即刻切入实时 D1 驱动。
3. **提请签发**：全部 8 项必测实机指标均已 **PASS**，现提报 Gemini 复核签发工程终态 **`L4_RESULT: PASS`**。
