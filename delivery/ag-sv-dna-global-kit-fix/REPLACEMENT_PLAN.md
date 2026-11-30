# 最终交付统一链路替换映射表（`sv-dna-global-kit` · `L5@v01`）

- **施工原则**：为确保其他正在跑测的业务模版继续沿用初始版本不受影响，本次修复**零改动任何现有源文件**，所有修复候选均按协议 11 v2.0 试验期规范隔离放置于对应固定路径下的 `_trial/` 目录。
- **统一链路替换时机**：待全部业务模版跑测完毕、进入最终统一收口与 L4 复核通过后，一次性执行以下 3 处一对一替换并清理 `_trial/`：

| 序号 | 隔离修复候选路径（本次交付） | 最终统一替换目标（原路径，本次未改动） | 修复内容摘要 |
|---|---|---|---|
| 1 | `web/public/sv-dna/_trial/dna.runtime.fix.js` | `web/public/sv-dna/dna.runtime.js` | 修复 P0 #1（`SVRootPortal.create({onOpen,onClose})` 回调派发）、P0 #2（`postStorefront` 补 `credentials:'same-origin'` + `{ items:[{id,quantity}] }`）、P1 #3（打开槽位自动清理残留 `style.display='none'`）、P1 #4（共享 `#sv-root-portal.__svPortalState` 消除与旧 `sv-root-portal.js` 割裂） |
| 2 | `web/public/sv-cart/_trial/sv-cart.fix.js` | `web/public/sv-cart/sv-cart.js` | 修复 P0 #2（`isRealVariant` 守卫前置防预览 SKU 501/404、单向复用 `SV.kit.cart.postStorefront` 防递归、同步桥接 `window.SpaceVanta.cart` 使 `.sv-pcard [data-sv-quick-add]` 自动更新 `[data-sv-cart-count]` 与派发 `sv:cart-updated`） |
| 3 | `web/components/sv-cart/_trial/sv-cart-quick-select.fix.html` | `web/components/sv-cart/sv-cart-quick-select.html` | 修复 P1 #3（移除内联 `style="display: none;"` 与冗余 `.sv-qs-backdrop`、步进器按钮对齐 `.sv-stepper__btn` + `data-sv-stepper`/`data-sv-step`，保留原有 `data-sv-qs-*` 选择器兼容） |
