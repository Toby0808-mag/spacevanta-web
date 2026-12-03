# CHANGELOG · space-vanta-bundle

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
