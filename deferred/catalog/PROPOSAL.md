# DEFERRED：space-vanta-catalog（未开放）
状态：未开放，已登记于 `links/LINKS.md`。批准前只登记与提案，不施工。更新于 2026-11-29（含你的回答与草稿源码核对）。

## 你的回答
- 目标：做**自动商品识别和归属判断**，这样 shipping / mto / bundle 的职责会变干净，**只做机制**。
- 现状：**未正式进入开发，由施工方接手**。

## 已有：一份完整的草稿源码（你发来的 `CATALOG-WORKER-001`，放在 `deferred/catalog/BASELINE/catalog-worker-001.js`）
- 把 Shopline 的商品、变体、选项、metafield（`sv_core`、`sv_ship`、`sv_pool`、`sv_pick`、`sv_link`）和集合归属同步进自己的 D1（`space-vanta-catalog-db`），Cron 每 30 分钟，webhook 实时更新单品。
- 自动算出分类：`mode`（mto/regular）、`airOnly`、`bundlePool`、`mtoCustomizable`、车道标签；优先级 **手动规则 > metafield > 集合角色 > template_suffix**。
- 公共只读路由：`/catalog/product(s)`、`/catalog/mto`、`/catalog/bundle-pool`、`/catalog/classes`（`{air,mto,bundle,mtoCustomizable}`，形状可直接替代 shipping 现在从 bundle 的 `ship_classes` 读的两张表）。

## 衔接现状（重要）
现在 shipping 与 mto-status 仍读 **bundle 的 D1**（`ship_classes`，由 bundle 每天从两个 Shopline 集合同步）。catalog 与它们**还没有衔接**；两边分类口径不同（catalog 以 metafield/规则为先，bundle 以集合为准），直接切换可能让个别商品的"空运专属/MTO"归属变化，进而影响运费。

## 建议的开放路径（意见）
1. **影子对比**：catalog 只同步、不被任何人调用；定期对比 `/catalog/classes` 与 bundle 的 `ship_classes`，列出差异，由你逐项裁定以谁为准。
2. 差异清零后，**shipping 改读 catalog**——这是对**受保护的 shipping** 的 major 变更：只有你（gov）能改，先真实下单测一单（US 先行），留一行开关回滚。
3. 再让 mto-status / bundle 的商品池也读 catalog，最后才废除 bundle 的 `ship_classes` 同步。

## 草稿源码里我看到的问题（施工前要处理）
1. **metafield 只刷新前 35 个商品**：每次同步最多读 35 个商品的 metafield（子请求预算），其余沿用 D1 里旧值（新商品为空）——商品超过 35 个后，靠 metafield 的判断会过期。需要分批/游标。
2. **集合成员最多扫 25 个集合**，其余集合的归属不更新。
3. **webhook 验签有缺口**：只有请求头带签名时才验证，**没带签名的请求会被直接接受**。上线前必须改为必须验签。
4. 管理路由用 `?k=ADMIN_KEY`（URL 里带密钥），与协议 14 §3-4 的要求不符。
5. `AIR`/`MTO` 的 metafield 键名（`sv_ship.air_only` 等）是否已在 Shopline 里建好，需要你确认。

## 请你回答
1. 以谁的口径为准：集合（bundle 现状）还是 metafield/规则（catalog 设计）？
2. 谁来维护 metafield/手动规则：你在后台，还是需要一个管理页？
3. 是否同意上面"影子对比 → 切换"的路径？

## 开发任务单（批准后，按 `docs/protocols/14`）
BACKEND 申请 → Gemini 复核 → 你批准 → 在 `deferred/catalog/` 施工 → 开放后改 LINKED；`protected-data.json` 里的数据不得改。
