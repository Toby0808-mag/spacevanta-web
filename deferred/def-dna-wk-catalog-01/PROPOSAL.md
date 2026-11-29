# DEFERRED：def-dna-wk-catalog-01（sv-dna-global-kit 对接 catalog Worker）

- **状态**：未开放（`DEFERRED`），已登记于 `links/LINKS.md`。批准前只登记与提案，不在本专项区施工。
- **关联模块**：`sv-dna-global-kit`（`L5@v01`）
- **原因**：`space-vanta-catalog` Worker 尚未正式开放上线（原草案见 `deferred/catalog/PROPOSAL.md`）。
- **开放前降级与承接路径**：
  - `#3 sv-dna-product-card` 快捷加购 `[+]` 与 `#4 OV-1A` 规格选择全部走 **Shopline Storefront 原生接口（`/cart/add.js`）与 `sv-cart/`**，不依赖未开放的 `catalog` Worker；
  - 绝不修改 Shopline Checkout；
  - 待 `catalog` Worker 获用户批准并开放后，再于普通分支将 `links/LINKS.md` 状态切为 `LINKED`。
