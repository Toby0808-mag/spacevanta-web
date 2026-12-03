# CHANGELOG · space-vanta-bundle

## bundle-r004 (2026-12-03)
- 完成 Privilege 区三 Worker（`catalog-r002` × `bundle-r004` × `promotion-r003`）深度对齐：
  - `src/ports/promotionPort.ts` 从 `GET /internal/privilege/seat` 透传 `preselectedSku` 与 `expressPassesRemaining`。
  - `POST /bundle/evaluate` 与 `POST /bundle/match-cart` 均优先回填会员在 `Privilege` 页预选的 `preselectedSku`（严守市场合规过滤，`/en-ca/` 绝不泄漏食饮），并在 `PROMOTION_V2_LIVE="true"` 时于 `match-cart` 同步透出 `bay6Privilege`（`promotion_v2_live`）与 `shippingContext.privilegeFreight`（`PM-02` Level 1/2 权益）。
  - `wrangler.toml` 正式声明 `PROMOTION` Service Binding（默认保持 `PROMOTION_V2_LIVE="false"` 零中断灰度开关），并通过 4-Worker 隔离 T07 全量沙盒 **37/37 PASS**。

## bundle-r003 (2026-12-03)
- 落地「D1 规则驱动后台自动建码 + 购买事件智能判档核销」全闭环机制（`bundle-discount-autosync-v01`，零 KV、Checkout 零改动）：
  - 新增只增迁移 `0003_bundle_discount_autosync.sql`（`bundle_shopline_discounts` 与 `bundle_discount_sync_logs` 表，附 `console/*.console.sql` 单行版）。
  - 新增 `src/engine/discountSync.js`：从 D1 `bundle_tier_rules` 与 `env.CATALOG` `/internal/discount-entitled-pool` 读取四档规则及参折商品白名单，通过 Shopline Admin OpenAPI `v20260901` 幂等创建与漂移自愈 `SV-ROUTINE-5` / `SV-ROUTINE-8` / `SV-ROUTINE-10` / `SV-ROUTINE-10-PRIV`（内置正负号自适应重试、半程失败自动 `DELETE` 孤儿规则回滚、空池防全店误折守卫、`dryRun` 只读预演、`retireAll` 一键撤回及每日 `15 4 * * *` 错峰对账 Cron）。
  - 新增实时购物车事件智能判档路由 `POST /bundle/match-cart` 并在 `POST /bundle/evaluate` 透出 `discountResolution`：支持按 `sku` / `variant_id` / `product_id` 识别车内商品、自动剔除 `discountEligible=false` 单品、校验 `maxPerSku<=2` 与 `scene_standalone_only`、执行 `<3` 件清码与 `<5` 件剥离 `$0` 试吃降档防套利，返回在线核实的原生免改 Checkout 带码路径 `/discount/{code}?redirect=%2Fcheckout`。

## bundle-r002 (2026-12-02)
- 按 `L5_worker_bundle_v02.md` 完成三态合一机制引擎升级（零固定商品池、零硬编码运费门槛、零 KV 交易键）：
  - 新增 D1 迁移 `0001_init_bundle_v02.sql` 与 Plan 1-A 阶梯种子 `0002_seed_bundle_rules_v02.sql`（附 `migrations/console/*.console.sql` 单行版）。
  - 彻底剥离静态商品池，改走 `env.CATALOG` Service Binding；运费免邮与美区 Air Co-Pay 改走只读 `env.SHIPPING` Service Binding（强制传折前原价 `S_pre`，`gb`/`ca`/`hk` 严格隔离美区空运提示，英区折后 `>£135` 输出温和拆箱提醒）。
  - 统一实现 `scene_standalone`（整套折后价 + `individualPieces` 0% 拆买表 + OOS/高温自愈）、`scene_hybrid`（本池快换 + 越池/改槽 `handoffRequired` + 48h 刻字）、`bundle_standalone`（`3..6` 件、`maxPerSku<=2`、`crossPoolLimit<=2`、4 忌口胶囊同池平替）。
  - 实现第 6 格注册 3 次免费试吃席位机制（`PREVIEW_GUEST` / `CLAIMABLE_MEMBER` / `CLAIMED_ACTIVE` 满 5 件享 10% `SV-ROUTINE-10-PRIV` / `EXHAUSTED_OR_PAID_6TH`），加购零扣次、车内付费 `<5` 件自动剥离降档、`orders/paid` 原子幂等扣次。
  - 新增 `src/ports/promotionPort.ts`（`PromotionEntitlementPort`），默认 `PROMOTION_V2_LIVE="false"`（`Privilege` Worker 暂缓期独立无依赖运行，未来开启仅需翻转开关并绑定 `PROMOTION`）。
  - 完整保留 `/bundle/pool`、`/bundle/featured`、`/bundle/offer`、`/bundle/set`、`/scene/items`（兼容 `sv-driver-hub.js`）、`/bundle/signal` 向下兼容路由并新增标准 `/health` 与 `/version`；履约提示统一采用 `Consolidated DDP Parcel`（零禁词）。
  - 通过 T07 本地三 Worker 联调沙盒 `V-WK-01 .. V-WK-12` 全部 12 项验收（含 L4 对齐复测与 Cloudflare Dashboard 单文件预编译直传验通）。

## bundle-r001 / BUNDLE-WORKER-010K (2026-11-29 baseline)
- 初始基线入库（单文件 `src/index.js`，已保留源实现于 `code-checklist/source-keep/`）。
