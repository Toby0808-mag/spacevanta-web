# L4 联调终审复核报告：三 Worker 机制与架构补全（`catalog` v01 × `bundle` v02 × `promotion / Privilege` v02）

- **L4_RESULT: PASS**
- **REVIEW_SCOPE**:
  1. 商品池与场景集合 SSOT Worker：`workers/catalog`（`catalog-r001` · 分支 `ag/workers-catalog-bundle-v02`）
  2. 三态合一凑箱机制 Worker：`workers/bundle`（`bundle-r002` · 分支 `ag/workers-catalog-bundle-v02` + `ag/worker-promotion-privilege-v02` 联调对齐补丁）
  3. 会员通行证与双阶货运 Worker：`workers/promotion`（对外品牌词 `Privilege` · `promotion-r002` · 分支 `ag/worker-promotion-privilege-v02`）
  4. 只读协同基线：`workers/shipping-intelligence`（零修改只读挂载）
- **L5_SPEC_REFS**:
  - `design/workers/catalog/L5/v01/L5_worker_catalog_v01.md`（SHA256: `a662e36bcdb3b1f62fee0731ed7c70b451303a91374b397c1fbfae9f027ef82d`）
  - `design/workers/bundle/L5/v02/L5_worker_bundle_v02.md`（SHA256: `19f0efaa451979b4ea693b821c3c6dca40d019103dd4f9bb6ae27127bdd41457`）
  - `design/workers/promotion/L5/v02/L5_worker_promotion_v02.md`（SHA256: `0feda43edab33750ebf82981b0af6c9c86e963575fd8a477bde0f67ad66289f7`）
- **VERIFY_REFS**:
  - `verify/ag/VERIFY_workers_catalog_bundle_v02.md`（`V-WK-01 .. V-WK-12`：`12 / 12 PASS`）
  - `verify/ag/VERIFY_worker_promotion_v02.md`（`V-PR-01 .. V-PR-12`：`12 / 12 PASS` + 四 Worker 实时联调回归）
- **REVIEWER**: Gemini（架构设计终审与九维/后端协议门禁复核）
- **REVIEWED_AT**: 2026-12-03

---

## 一、 总体复核裁决（`L4_RESULT: PASS` · 24/24 必测用例全绿）

经交叉核验两份 `T07` 本地隔离沙盒实测报告与对应的 `BACKEND / CFOPS` 申请单，`workers/catalog`（商品池 SSOT）、`workers/bundle`（三态合一凑箱引擎）与 `workers/promotion`（Privilege 三源机制与双阶货运引擎）在四进程 `wrangler dev --local` 真实 Cloudflare Service Binding 拓扑下已实现全链路打通，**24 项强制验收用例（`V-WK-01..12` + `V-PR-01..12`）100% 达标，四大一票否决红线零违规，正式签发 `L4_RESULT: PASS`**。

---

## 二、 四大绝对红线与协议 `14 / T07` 沙盒纪律核验

1. **T07 本地隔离沙盒与首轮未通过项诚实披露（PASS · 符合协议 `04 §6` & `14`）**：
   - 全程使用独立本地持久化目录（`--persist-to`）与本地 D1 迁移，开发测试期零接触生产 D1 与线上 Shopline 写接口；
   - 施工方如实上报并闭环修复了首轮沙盒发现的问题：① 将单行控制台 SQL 移入 `migrations/console/` 子目录，消除 `wrangler d1 migrations apply` 顶层重复扫描隐患；② 零改动 `CatalogFeedAdapter.js` 生产代码修正 Node VM 测试夹具 `window` 绑定；③ 查明并彻底修复了现网旧版 `workers/promotion`（`2026-10-30.5`）缺失 CORS 头（`OPTIONS 405`）、首页访客留资强校验 App Proxy 签名阻塞以及旧转盘抽奖架构代差三项顽疾。
2. **KV 五禁铁律（PASS）**：三座 Worker 的 KV 命名空间绑定均为 `0`；商品价格、库存、免运门槛抵扣、会员席位账本、订单核销流水与幂等键 100% 存入独立 D1 事务表（`sv_catalog_db` 7 表、`sv_bundle_db` 5 表、`sv_promotion_db` 4 表），且 `?sv_kv=off` 返回 `Cache-Control: no-store` 静默旁路。
3. **受保护源数据只读与 Checkout 零侵入（PASS）**：`protected-data.json`、`workers/shipping-intelligence/*` 与 `checkout*` 改动行数为 `0`；公网直连 `/internal/*` 全部返回 `403 Forbidden`。
4. **D-01 真实买手身份与主体/禁词合规（PASS）**：源码零自有制造/排产承诺词、零 `Sold by` 香港卖方误标、零违规外部承运商措辞，唯一运营主体锁定「广东空间跨境电商物流有限公司」。

---

## 三、 三 Worker 核心机制逐项核验结论

### 1. 商品池 Worker（`workers/catalog` · `catalog-r001`）
- **Shopline 元字段 Auto 抓获与状态翻转（`V-WK-01 ~ V-WK-03` PASS）**：Bearer 鉴权与 HMAC Webhook 验签生效；已有种子 `P1-05R` 抓到真实 `handle/variant` 后自动完成 `checkoutReady: false -> true` 翻转；未建模新商品 `P1-NEW-01` 自动识别为 `renderTier: "auto_mproto"` 并匹配 `formFactor: "tin_jar"`；新增集合自动生成第 5 个场景并即时输出报价。
- **禁限品熔断与多国/季节门控（`V-WK-04 ~ V-WK-06` PASS）**：荔枝蜜、猴头菇、30 天短保含乳生巧、无证内置锂电、洗碗机 5 类违禁品 100% 自动打入 `quarantined` 隔离（公网泄漏 `0` 条）；美区卧室木柜自动改路由至合规款 `MTO-PANT-01`；`/en-ca/` 首月精确放行 `16` 款纯非食饮器物（100% 拦截 `Pool 1..3` 及 `Pool 5` 内的 `P5-02R` 黑巧与 `P5-06` 咖啡豆，隐藏纯食饮场景）；5–9 月高温季 `P3-03 -> P3-06` 自动换品且 `?sv_season=off` 可逆恢复。
- **前端零改码接管（`V-WK-12` PASS）**：`CatalogFeedAdapter.js` 零改源码调用 `setEndpoint()` 即切换为 `worker_catalog_live` 拉通全量活跃 SKU。

### 2. 三态凑箱机制 Worker（`workers/bundle` · `bundle-r002`）
- **三态合一与动态平替（`V-WK-07` PASS）**：`scene_standalone` 同时输出整套 `8%` 折后一口价与 `individualPieces`（`T0` `0%` 拆买单品表）；`scene_hybrid` 越池替换精准返回 `handoffRequired: true` 与跨页草稿载荷；`bundle_standalone` 严格执行 `crossPoolLimit <= 2` 并对 `caffeine-free` 冲突槽 `P1-01` 推荐同池平替 `P1-05R`。
- **阶梯算账、防拆单套利与跨国护栏（`V-WK-08 ~ V-WK-11` PASS）**：未登录锁死 `PREVIEW_GUEST (onlyPreview: true)`；已登录满 5 件付费 + 1 件 `$0` 试吃直出 `SV-ROUTINE-10-PRIV (10%)`；车内删品至 `<5` 件付费正装自动剥离试吃行并降回 `8%`；折前原价 `$56.00`（折后 `$51.52`）直连 `shipping-intelligence` 准确判免海运达标；英/加严格隐藏美区空运阈值，英区折后 `> £135` 触发免关税拆箱温和提醒。

### 3. 会员通行证与双阶货运 Worker（`workers/promotion` · `Privilege` `promotion-r002`）
- **三源原语参数化与留资归并（`V-PR-01 ~ V-PR-05` PASS）**：D1 热改 `min_paid_count` 零改代码即时生效；首页邮箱留资与同邮箱注册登录自动归并（`leadMerged: true`）并初始化 `3` 试吃席 + `1` 快线席；`PROMOTION_V2_LIVE="true"` 下四 Worker 穿透耗时 `264 ms`；`/en-ca/` 试吃池严格仅返回非食饮 `PRIV-TASTE-CA-01`（强选食饮返 `400`）。
- **双阶跨境货运与实付集章闭环（`V-PR-06 ~ V-PR-11` PASS）**：`PM-02 Level 1` 美区海运 `$55 -> $45`、空运 `$130 -> $105` 准确降槛，英区无海运自动单轨输出空运降槛零孤点；`PM-02 Level 2` 美区满 5 件自动排入快线（`AUTO_ENROLLED`、豁免 `$6.90` Air Co-Pay、`customerCoPayCents: 0`、打标 `SV_PRIV_L2_EXPRESS_COVERED`），港站无独立快线如实返回 `ROUTE_STANDARD_OPTIMAL`；`orders/paid` 3× 重放幂等扣 1 次，`orders/cancelled` 未发货退单幂等回退，满 3 章自动触发 `Cycle 1 -> 2` 续席；下游超时降级 `39 ms` 返回 HTTP `200` 零崩页。

---

## 四、 合入主干与上线切流前必做的 4 项收口护栏

详见同包《`MERGE_AND_CUTOVER_CLEARANCE_3workers_v02.md`》：
1. **严格按变基顺序合流 `workers/bundle`**：先合入 PR #70（`ag/workers-catalog-bundle-v02`），再将 `ag/worker-promotion-privilege-v02` 变基至最新 `main`，无损叠加 `promotionPort.ts` 与 `evaluator.js` 联调补丁并同树复验 `V-WK-12`。
2. **对齐空间 1 Wave 1A 新增枚举与禁词**：确认 `workers/catalog` 的 `form_factor` 支持 `"tasting_sachet"`（映射试吃样品 `P3-01-TASTE`），且 `workers/bundle` 返回的 `oneParcelNote` 采用无禁词口径（`Consolidated DDP Parcel`，零 `Space Express` 字面量）。
3. **`PM-03` 集章防微单套利守卫与 Webhook 归一**：确认 `orders/paid` 累加 `PM-03` 印章要求订单满足有效套组/最低实付门槛（防 `$5` 单件刷章）；生产开启 `PROMOTION_V2_LIVE="true"` 后，Shopline `orders/paid` Webhook 统一指向 `/privilege/webhook/orders-paid`。
4. **四步渐进式灰度上线**：按 `catalog -> promotion -> bundle (PROMOTION_V2_LIVE: false -> true) -> 主题 sv_endpoint_catalog 切流` 顺序上线，确保两端 `PRIV_TOKEN_SIGNING_SECRET` 逐字一致。
