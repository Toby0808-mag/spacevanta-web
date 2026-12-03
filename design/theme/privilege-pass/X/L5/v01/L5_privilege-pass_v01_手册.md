# L5@v01 不可变施工对齐手册 · `sv-theme/privilege-pass`（`/{market}/pages/privilege`）

- **文档地位（`11 v2.0` & `RES-06`）**：本手册为 `Space Vanta` 机制驱动型会员权益独立页 **`sv-theme/privilege-pass`** 的**唯一不可变施工依据（`L5@v01`）**，签发后永久封存不修改；后续参数或版式微调须在验收封盘后按 `06` 号协议走 `V1/V2/P1/P2` 或新增 `v02`。
- **三端权威路径**：
  - Google Drive / 三端主树：`sv-theme/privilege-pass/X/X/L5@v01/正式交付/L5_privilege-pass_v01_手册.md`
  - GitHub 仓库保护区：`design/theme/privilege-pass/X/L5/v01/L5_privilege-pass_v01_手册.md`
- **对象类型与分级（`17 v1.0 §1–§2`）**：`KIND: W`（网页模版，不占用 AB 模型周池与 F 软特效周池）· 目标呈现档 **`r2`**（完整实现 `r2 -> r1` 降级链，`0 WebGL / 0 GLB`）。
- **关联后端真源**：`design/workers/promotion/L5/v02/L5_worker_promotion_v02.md`（对外品牌词 `Privilege`，D1 表 `sv_promotion_db`）。
- **建议施工分支**：`ag/theme-privilege-pass-v01`（前置须先将本包 `L3/L4/L5@v01` 文档原字未改合入 `main`）。

---

## 一、 不可变硬红线（零容忍熔断项）

1. **禁区零触碰**：严禁触碰 `checkout*`（`Z0`）、`protected-data.json`、任何历史已封存 `L5` 目录。
2. **商业与主体合规**：
   - 唯一运营主体锁死「广东空间跨境电商物流有限公司（Guangdong Kongjian Cross-border E-commerce Logistics Co., Ltd.）」，香港实体（CHINA SHIPPING GROUPS LIMITED）仅作 Stripe 收款通道，页底披露完整且零模糊卖方措辞；
   - 禁用未授权外部承运商名称、零自有工厂制造/排产承诺、零禁限品类（清退蜂蜜、猴头菇、肉蛋乳、锂电及带电小家电）。
3. **存储红线（KV 五禁）**：席位额度、印章累计、金额门槛、核销幂等与留资状态 100% 由 `workers/promotion` 落 Cloudflare D1，前端仅通过只读状态与签名软凭证 `_sv_priv_token` 交互，严禁在前端或 KV 中保存可篡改的真实额度。
4. **代码与多语言纯净度**：
   - 全量样式仅使用 `RES-01` 语义变量（`var(--sv-*)`），`:root` 之外裸色值 **`bareHex = 0`**（`STRICT_HEX=1`）；
   - 严禁使用任何 DOM 字符串注入接口（全程使用 `document.createElement`、`textContent`、`replaceChildren`）；
   - 严禁外链 CDN、严禁 `WebGL` / `.glb`、严禁生产环境暴露 `r2.dev`；
   - 全部品牌锁词（`Space Vanta`、`Privilege`、`Bundle`、`MTO`、`Scene`）无论静态模板还是 JS 动态渲染，均须自动包裹 `<span translate="no" class="notranslate">...</span>`。

---

## 二、 Shopline OS 3.0 实机目录与文件交付清单

严格对齐本仓 Shopline OS 3.0 实机架构（严禁自创平行目录）：

| 文件路径 | 职责与核心约束 |
| :--- | :--- |
| `web/sections/sv-privilege-pass/sv-privilege-pass.html` | 页面主区块模板（Handlebars/Shopline OS 3.0 Section），输出 SSR 静态骨架（面包屑、DDP 公告条、Split Passbook Vault 容器、Mechanism Deck 挂载点、Fair-Use Charter 原生 `<details>`、唯一运营主体法律页脚）及合法 Schema（走多语言 locale 键）；首屏零阻塞、`CLS = 0.000` |
| `web/public/sv-privilege-pass/sv-privilege-pass.css` | 锁定 `C-02` 样式表：全量消费全局 `RES-01` 令牌（`var(--sv-paper)`、`var(--sv-gunmetal-*)`、`var(--sv-seam)`、`var(--sv-seam-aura)` 等）；Desktop `alpha = 28.0% <= 35%`、Mobile 375px `alpha = 19.5%`、`W/C = 2.21 >= 1.60`；`Z1` 按钮与 `.sv-num` 数字强锁 `transition: none; animation: none; font-variant-numeric: tabular-nums;`；`r2` 轻量 CSS 各向异性微反射在 `r1` / `prefers-reduced-motion` / `?sv_motion=off` 下自动归零 |
| `web/public/sv-privilege-pass/sv-privilege-pass.js` | 轻量零依赖运行时（压缩后 `<= 12 KB gz`）：市场路由识别、Shopline 客户登录态读取、对接 `workers/promotion` `GET /privilege/hub` 与 `POST /privilege/preselect`（`AbortController` 3000ms 硬超时熔断）、Bento Mechanism Deck 动态槽位渲染器、CA `edible=0` 过滤守卫、`sv_routine_draft_v1` 草稿桥接、双刺静默回退 |
| `web/i18n/en.json` & `web/i18n/en.schema.json` | 英文前台文案与区块配置 Schema 多语言键（品牌锁词保持原词） |
| `web/i18n/zh-CN.json` & `web/i18n/zh-CN.schema.json` | 中文后台 Schema 与对应多语言键（与英文键 100% 对齐） |
| `web/templates/page.privilege.json` | 独立页路由模板绑定 `sv-privilege-pass` 区块（映射 `/{market}/pages/privilege`） |

---

## 三、 视觉 DNA 与 `r1 / r2` 分档规范（锁定 `C-02`）

1. **三段式信息架构**：
   - **Section 1 · Split Passbook Vault Hero**：左 1.25fr 金属主舞台（深枪灰五阶拉丝渐变，亮银仅占末 `18%`）+ 中轴 `3px` 主蓝缝撕裂线（`2px var(--sv-seam) + 1px var(--sv-seam-aura)`，光晕 `<= 2.1%`）+ 右 0.95fr 会员实时钱包票根（展示 `PM-01` 席位、`PM-02` 货运等级、`PM-03` 实付印章）。Mobile `<= 860px` 自动折为上下双段配横向 `3px` 蓝缝，零横向滚动。
   - **Section 2 · Dynamic Bento Mechanism Deck**：2 列自适应 Bento 网格，`PM-01` 占通栏首卡（顶部 `3px var(--sv-seam)` 辅缝 #1），其余机制按实际下发数（`1/2/3/4+`）自动收拢排布，零空列、`CLS = 0.000`。
   - **Section 3 · Verified Passbook Ledger & Fair-Use Charter**：左栏展示 D1 实付核销流水（Guest 态引导免费注册），右栏使用原生 `<details>` 折叠展示 4 条透明规则，页底附唯一运营主体披露与跨生态锚点链接（普通文字链接强制 `var(--sv-ink)` + 下划线，禁用蓝缝色）。
2. **食物试吃标本窗纯净度**：`PM-01` 内全部试吃标本卡背景严格锁死暖纸色（`var(--sv-paper)` / `var(--sv-paper-subtle)`），**`0.0%` 蓝光污染**。
3. **`r1 / r2` 与双旁路**：
   - `r1`（`P-C` / `prefers-reduced-motion: reduce` / `?sv_motion=off`）：`--sv-fx-dur: 0ms`，关闭金属伪元素微反射，全部业务功能 100% 可用；
   - `r2`（`P-A / P-B` · `ZONE: Z3 × INTENSITY: I3`）：仅允许 CSS `transform / opacity` 轻量微反射与蓝缝揭示（`<= 420ms`）；
   - `?sv_season=off`：一键旁路季节装饰边框，退回常驻枪灰暖纸态；
   - `Z1` 冻结区：所有按钮（注册、预装 Bay 6、加购/跳转、集章操作）与所有数字指标严格 `0ms` 无动效。

---

## 四、 三源机制交互与跨服务连接契约（`L-A` / `L-B`）

### 4.1 `GET /privilege/hub?market={us|gb|ca|hk}`（`workers/promotion v02`）
- **连接策略**：在 `workers/promotion v02` 尚未于线上正式激活前，前端默认按 `L-B (DEFERRED)` 兼容模式运行——3000ms 超时或接口未返回 v02 schema 时自动回退至本地内置静态 Charter 与市场只读配置，**绝不抛出未捕获异常或阻塞 Bundle / Cart**；待 `workers/promotion v02` 沙盒验收通过并上线后切为 `LINKED`。
- **Guest vs Member 双态**：
  - 未登录（`Only Preview`）：完整展示所有试吃标本、实验室报告编号（CNAS / ISO 17025 / PONY）及各市场免运门槛，按钮锁为 `Only Preview · Register Free to Claim Seat`，点击时先将意向 SKU 写入 `localStorage['sv_privilege_intent_v1']` 再跳转免费注册页，注册回跳后自动恢复。
  - 已登录（Shopline Customer HMAC 校验通过）：解锁实时席位（默认 `3/3`）、点击 `Pre-Load to Bay 6 ($0)` 调用 `POST /privilege/preselect` 获取 `_sv_priv_token` 并同步写入 `localStorage['sv_routine_draft_v1']`，一键跳转 `/{market}/pages/bundles` 预装第 6 格。

### 4.2 四市场本币、货运与合规门控
- **`/en-us/`（USD `$`）**：`PM-02` 展示 `Sea`（折前 `$55 -> $45`）与 `Air`（折前 `$130 -> $109`）双轨，Level 2 自动进入快线优先排序且额外差价由 SV 承担（`$0 Extra`）。
- **`/en-gb/`（GBP `£`）**：`PM-02` 展示 `Air` 单轨（`£65 -> £52`）+ Level 2（`£0 Extra`）+ 英国 `<= £135` 免关税护栏提示。
- **`/en-ca/`（CAD `CA$`）**：强制激活 **CA Phase-1 Non-Food Gate（`edible=0`）**——顶部展示合规横幅，`PM-01` 在查询与渲染双层彻底屏蔽食饮试吃，仅展示 Pool 4/5 合规非食饮器物小样；`PM-02` 展示 `Air` 单轨（`CA$89 -> CA$72`）+ Level 2（`CA$0 Extra`）。
- **`/en-hk/`（HKD `HK$`）**：`PM-02` 展示近程直发单轨（`HK$320 -> HK$250`）+ Level 2（`HK$0 Extra`）。

### 4.3 `PM-01` 完整性守卫与双刺降级
- **5+1 删品 `<5` 联动**：页面清晰披露并与 `workers/bundle v02` 共享同一规则——付费正装满 5 件即激活 Bay 6 免费试吃并直享 6 件档 `10%`；若在 Bundle 或 Cart 中删减付费正装至 `<5` 件，Bay 6 试吃项自动剥离并降回对应档位（如 4 件 `8%`）；席位仅在 `orders/paid` 原子扣减，全额取消 `orders/cancelled` 自动回退。
- **Spike 1（Worker `> 3000ms` 超时 / 503）**：`AbortController` 触发熔断，渲染非阻塞静态 Charter 提示条，控制台 `0` 未捕获异常。
- **Spike 2（商品缺 Shopline Handle / `checkout_ready === 0`）**：标本卡正常渲染品名与实验室编号，CTA 自动置灰为 `Preview Only · Handle Syncing`，零 404 跳转。

---

## 五、 工程终审必测验收单（写入 `verify/ag/VERIFY_privilege_pass_v01.md`）

施工完成后必须提报以下 8 项实机验收证据，方予签发工程终态 `L4_RESULT: PASS`：
1. **仓内全闸门**：`STRICT_HEX=1 check_gates.sh` 全绿；`:root` 外 `bareHex = 0`、DOM 字符串注入 `= 0`、外链 CDN `= 0`、`0 WebGL / 0 GLB`、禁词 `= 0`、锁词 `notranslate` 100% 覆盖。
2. **双态鉴权实测**：Playwright 实机验证 Guest（`Only Preview` 意向暂存）与 Member（HMAC 态解锁席位、写入 `sv_routine_draft_v1` 跳 Bundle）闭环。
3. **四市场与 CA 门控**：实机访问 `/en-us/`、`/en-gb/`、`/en-ca/`、`/en-hk/` 校验本币、海空单/双轨与 `/en-ca/` `edible=0`（确认食饮试吃节点 `count === 0`）。
4. **机制热插拔重构**：Mock 注入 `1 / 2 / 3 / 4` 条机制配置（含 `+ PM-03B`），验证零 HTML 改码、`CLS === 0.000`。
5. **`r1 / r2` 与 `Z1` 冻结**：实机验证 `?sv_motion=off`、`?sv_season=off`、`prefers-reduced-motion` 及所有 `Z1` 按钮/数字 `transition = 0s, animation = none`。
6. **双刺故障注入**：实机验证 Worker `> 3000ms` 超时与空 Handle 均静默降级、`uncaughtPageErrors === 0`。
7. **双端视口与 CWV**：Desktop `1440×900` 与 Mobile `375×812` 实测 `CLS === 0.000`、`scrollWidth === 375`、`LCP` 增量 `<= 100 ms`、所有交互触控目标 `>= 44×44 px`。
8. **禁区零触碰与零残留**：`git diff` 证明零触碰 `checkout*`、`protected-data.json` 与历史封存 `L5`；`SCOPE` 内零 `_trial/` 残留。
