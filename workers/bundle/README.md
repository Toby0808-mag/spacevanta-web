# space-vanta-bundle v02 (`workers/bundle`)

统一承载 **Scene 独立（`scene_standalone`）**、**Scene × Bundle 交融（`scene_hybrid`）** 与 **Bundle 独立工作台（`bundle_standalone`）** 的纯规则编排引擎，对齐 `design/workers/bundle/L5/v02/L5_worker_bundle_v02.md` 与协议 `14`。

## 用途与边界
- **彻底剥离静态商品池与硬编码运费门槛**：商品与场景事实全走内部 Service Binding `env.CATALOG`（`space-vanta-catalog`）；免邮门槛与美区 Air Co-Pay 差额全走只读 Service Binding `env.SHIPPING`（`space-vanta-shipping-intelligence`，固定传入折前原价小计 `S_pre`）。
- 落地 **1-A 阶梯折扣**（3 件 `5%` `SV-ROUTINE-5` / 4–5 件 `8%` `SV-ROUTINE-8` / 6 件 `10%` `SV-ROUTINE-10` / 5 付费 + 1 `$0` 会员试吃 `10%` `SV-ROUTINE-10-PRIV`）。
- 落地 **第 6 格注册 3 次免费试吃席位引擎**（未注册 `PREVIEW_GUEST` 仅预览；注册有席位且满 5 件付费勾选 1 件 `$0` 试吃即升享 10%；车内付费 `<5` 件自动剥离并降档；加购不扣次，仅 `orders/paid` Webhook 原子幂等扣减）。
- 通过 `src/ports/promotionPort.ts`（`PromotionEntitlementPort`）解耦未来 Promotion 专项分支，待其上线后仅需开启 `PROMOTION_V2_LIVE="true"` 并绑定 `env.PROMOTION` 即可零改码切流。
- 严守 **KV 五禁**（零 KV 绑定）、`protected-data.json` 零改动、Checkout 零触碰。

## 绑定、变量与密钥名（严禁在仓库写密钥值）
- **D1 绑定**：`DB` -> `sv_bundle_db`（存储 `bundle_tier_rules`、`bundle_cart_idempotency`、`bundle_privilege_sandbox_ledger`、`bundle_privilege_order_events`、`bundle_signals`）
- **Service Bindings（调用方向）**：
  - `CATALOG` -> `space-vanta-catalog`（调用 `/internal/resolve-skus`、`/internal/scenes`、`/internal/resolve-scene/:slug`）
  - `SHIPPING` -> `space-vanta-shipping-intelligence`（只读调用 `POST /quote`）
  - `PROMOTION` -> `space-vanta-promotion`（可选，受 `PROMOTION_V2_LIVE` 开关控制）
- **非密钥变量（`wrangler.toml`）**：`WORKER_VERSION`、`SCHEMA_VERSION`、`DEFAULT_MARKET`、`PROMOTION_V2_LIVE`、`MIXED_MTO_GATE_ENABLED`、`ALLOWED_ORIGINS`
- **密钥（仅在 Cloudflare 控制台或 `wrangler secret put` 设置）**：
  - `ADMIN_KEY`
  - `SHOPLINE_WEBHOOK_SECRET`
  - `PRIV_TOKEN_SIGNING_SECRET`
