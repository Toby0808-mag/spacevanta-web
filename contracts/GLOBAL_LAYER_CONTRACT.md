# SpaceVanta 全局驱动层与共有静态资源唯一契约（Global Layer Contract v1.0）

> **原则**：先固定全局驱动层（模型数据 + 页面交互）与共有静态资源，所有页面模版（Section）**严格只消费此契约，不得自建私有副本、不得绕过入口直连 Worker 或 R2**。

---

## 一、全局加载顺序（`web/layout/theme.html` 强制冻结）

1. **`<head>` 唯一全局入口**：`{{#component "sv-dna-head" /}}`（全站唯一公共资源与驱动层入口，**严禁任何 Section 重复加载下述公共 CSS/JS**）
   - **共有静态样式（CSS）**：
     1. `public/sv-dna/dna.tokens.css`（全站唯一色板 `--svd-*` / `--sv-*`、间距、字号、层级、动效时长、6 大总闸）
     2. `public/sv-dna/dna.primitives.css`（全站唯一 `[hidden]` / `[data-sv-open="false"]` 防炸开硬规则、Portal 浮层、Toast、SR 播报、按钮、信任带、V-P5 降级壳、G-0 安全区、Seam Aura）
     3. `public/sv-dna/sv-tagcard.css`（B 代统一 SV-TagCard 样式）
     4. `public/sv-driver/sv-driver.css` + `public/sv-driver/sv-motion.css`（3D 舞台容器、V-P5 静帧与全站统一动效样式）
   - **公共第三方依赖**：`public/sv-vendor/three/` 通过 `<script type="importmap">` 统一映射（`three`、`GLTFLoader.js`、`BufferGeometryUtils.js`、`SkeletonUtils.js`）。
   - **全局驱动层脚本（`<head>` 内严格按序 `defer`，确保早于所有模版脚本执行）**：
     1. `public/sv-dna/sv-core.js` → 挂载 `window.SpaceVanta`（`config` / `market` / `season` / `api` 含并发去重 + 跨页 `sessionStorage` SWR 缓存 / `slots`）
     2. `public/sv-dna/sv-tagcard.js` → 挂载统一 SV-TagCard 渲染器
     3. `public/sv-dna/dna.runtime.js` → 挂载 `window.SpaceVanta.kit` + 统一桥接 `window.SVRootPortal`（浮层互斥、Esc、焦点归还、inert、Toast、SR、2.5s 防重锁、G-0 守卫、6 大总闸）
     4. `public/sv-cart/sv-cart.js` → 挂载 `window.SVCart`（2.5s 幂等加购 + `addBatch` + 顶栏角标/抽屉同步，绝不触碰 Checkout）
     5. `public/sv-driver/catalog-adapter/CatalogFeedAdapter.js` → 挂载统一商品目录适配器 `window.SpaceVanta.catalog`（45 SKU + MTO 双轨 + 盲插新 SKU 适配）
     6. `public/sv-driver/fx/model/sv-fx-model.js` + `sv-sfx3-runtime.js` → 挂载统一模型软特效驱动 SFX-3
     7. `public/sv-driver/sv-driver-hub.js`（`v1.5.0`）→ 挂载 `window.SpaceVanta.models`（统一收拢 MTO `L5@v02.1` / Bundle `L5@v02` / Scene 三条模型与 Worker 链路，0-WebGL 页零加载 + `models.stats()`）
     8. `public/sv-routine-fusion/sv-routine-draft.js` → 挂载全站跨页 6-bay 统一草稿总线 `window.SVRoutineDraft`（`localStorage['sv_routine_draft_v1']`）
     9. `public/sv-routine-fusion/sv-ddp-passport.js` → 挂载全站 DDP 通关护照控制器 `window.SVDDPPassport`
     10. `components/sv-driver/sv-seam-field-mount.html`（`public/sv-driver/sv-seam-field.{css,js}`）→ 挂载 SoftFX 1.0 `window.SV.seamField`（全局潮汐微隙软特效，模板层 + 运行时双重 Checkout 零注入）
2. **`<body>` 顶部唯一 DOM 锚点**：`{{#component "sv-dna-body" /}}`（位于 `header-group` 之前）
   - `[data-sv-dna]`：全站唯一配置节点（Theme Settings 注入的 Worker 端点、R2 根路径、驱动模块 `asset_url()`）
   - `#sv-root-portal`：全站唯一浮层/抽屉根容器（`data-open="false"`）
   - `[data-sv-sr-live]` / `[data-sv-toast-region]` / `[data-sv-agent-slot="g0"]`

---

## 二、全局驱动层唯一 API（所有模版必须遵守）

| 能力域 | 唯一调用入口 | 严禁行为 |
| :--- | :--- | :--- |
| **Worker 数据通信** | `SpaceVanta.api.get(key, path, params)` 或 `[data-sv-slot]` + `sv:data` 事件 | 严禁模版内硬编码 `workers.dev` URL 或直连 `fetch` |
| **市场 / 节日状态** | `SpaceVanta.market.get()` / `SpaceVanta.season.get()` + 监听 `sv:market` / `sv:season` | 严禁直读 `accept-language` 或写死价格/运费/时效 |
| **浮层 / 抽屉 / 弹窗** | `SpaceVanta.kit.portal` 或 `SVRootPortal.create({ onOpen, onClose })`；默认 DOM 必须带 `hidden` | 严禁自建独立遮罩/z-index，严禁覆盖全局 `[hidden]` |
| **提示 / 无障碍播报** | `SpaceVanta.kit.toast(msg)` / `SpaceVanta.kit.sr(msg)` | 严禁模版内自建私有 toast DOM |
| **加购与幂等锁** | `SVCart.add({ skuId, variantId, qty })`（2.5s 防重） | 严禁改动 Shopline Checkout 源码/布局 |
| **1. MTO 模型与数据** | `SpaceVanta.models.mto`：`motherUrl()` / `coldUrl()` / `mountCold(el)` / `hotUrl(mode, lod)` / `productUrl(1..4, lod)` / `mountHot(el, mode, opts)` / `fetchStatus()` | 严禁使用 `r2.dev` 或静态写死 MTO 业务数据 |
| **2. Bundle 模型与数据** | `SpaceVanta.models.bundle`：`motherUrl()` / `coldUrl(1..6)` / `mountCold(el, 1..6)` / `hotUrl(lod)` / `mountHot(el, opts)` / `fetchPool()` / `fetchFeatured()` / `fetchOffer()` | 严禁使用旧 `/m/bundle` 路径或写死池内商品 |
| **3. Scene 3 个 Batch 商品** | `SpaceVanta.models.scene`：`coldUrl(sku)` / `mountCold(el, sku)` / `hotUrl(sku, lod)` / `mountHot(el, sku, opts)` / `fetchItems(collectionId)` | 严禁在 0-WebGL 页提前加载 Three.js / GLB |
| **4. SoftFX 1.0 潮汐微隙** | `window.SV.seamField`（别名 `SpaceVanta.driver.seamField`）：`init()` / `refresh()` / `setProfile()` / `yieldHotspot()` / `getState()` / `destroy()` | 严禁在 Checkout 页注入；严禁硬编码 hex |

---

## 三、模版接入规范（Step 2 & Step 3 强制顺序）

1. **Step 2（模版与全局层链接）**：每个 Section 只保留自身 Sline 结构 + `{{#schema}}`，所有跨区交互（抽屉、市场切换、加购、Toast、模型升维）必须通过上表唯一入口挂接。
2. **Step 3（模版私有静态资源）**：每个 Section 的私有样式与脚本统一放 `web/public/sv-<模版名>/`，仅通过 `{{#stylesheet ... | asset_url() /}}` 与 `<script src="{{ ... | asset_url() }}" defer>` 加载；严禁裸 hex、严禁 `/public/...` 硬编码路径、严禁 `{{else}}` 与单引号 Sline 表达式。

---

## 四、Shopline OS 3.0 Sline 已实机验证合法语法与红线（v01–v14 实机跑测沉淀）

1. **禁止空 `if` 分支（`is empty branch` 报错红线）**：
   - 严禁 `{{#if cond}}{{#else /}}...{{/if}}`（Shopline Sline 编译器报 `InvalidSyntaxInSline: if tag ... is empty branch`）。
   - **合法写法**：必须取反写为单分支 `{{#if !(cond)}}...{{/if}}`（例：`{{#if !(cart.item_count)}}hidden{{/if}}`）。
2. **禁止 `{{#for}}` 尾部 Liquid 修饰符（`build strict expression error` 红线）**：
   - 严禁 `{{#for item in list limit:4}}` / `offset:` / `reversed`（Shopline Sline 报 `tag for statement error: build strict expression error`）。
   - **合法写法**：`{{#for item in list}}` 后在循环体内使用 `{{#if forloop.index > 4}}{{#break/}}{{/if}}`（参照 Treat5 官方 `cart-coupon.html`），或使用 `collection | get_product_pagination(4)`。
3. **商品图片 / 变体 / 富文本描述 Sline 正确写法（v14 实机打回沉淀）**：
   - **严禁** `<img src="{{product.featured_image}}">`（对象输出破图）；必须使用 `{{#component "image" data=product.featured_media /}}` 或 `media.preview_image | image_url(width = 1200)`。
   - **严禁**直读 `product.variants`（Sline 中常为空）；必须使用 `{{#var variants = product | get_variants() /}}` 与 `variants | size()`。
   - **富文本描述**（`product.description` / `collection.description`）必须使用**三花括号** `{{{ ... }}}` 防 HTML 标签原文转义。
4. **分支与标签白名单红线（`tagParser doesn't exist` 实机沉淀）**：
   - 只用 `{{#if ...}}...{{#else /}}...{{/if}}` 或 `{{#else/}}`；**严禁** Liquid 风格的 `{{else}}`、`{% ... %}`、`{{#unless}}...{{/unless}}`（Shopline Sline 无 `unless` tagParser，必须写为 `{{#if !(cond)}}...{{/if}}`）。
   - **严禁 `{{#script ... /}}`**（Treat5 官方无 `script` tagParser，必须写为 `<script src="{{ ... }}" defer></script>`）。
   - **严禁 Liquid 过滤器 `| img_url(...)`**（Treat5 官方过滤器为 `| image_url(width = 1280)`）；任何新模板合入前必须通过 Treat5 官方 Sline 标签与过滤器白名单扫描。
5. **字符串与 `default()` 传参**：
   - 表达式内字符串**必须用双引号 `"..."`**，**严禁单引号 `'...'`** 与反斜杠转义。
   - 默认值**必须用函数调用** `| default("...")`，**严禁** Liquid 过滤参数 `| default: "..."`。
   - **严禁嵌套管道**：`| default("a" | asset_url())` 会报 `missing ',' separator`；必须先用 `{{#var def = "a" | asset_url() /}}` 赋值，再 `| default(def)`。
6. **注释与打包路径**：
   - **严禁** `{{!-- ... --}}` 或 `{{#comment}}` 模板注释。
   - **严禁**在主题 `.zip` 根目录放置 `README.md` 或 `.DS_Store`（`InvalidFilePath`）。
7. **CDN 脚本加载（Three.js / ES Module）**：
   - Shopline `asset_url()` 会为文件名追加内容哈希，导致静态 `import './three.core.js'` 相对路径 404。
   - 3D 渲染引擎必须使用单文件 `esbuild` bundle（`sv-glb-stage.bundle.js`），Draco 解码器 URL 通过 `sv-dna-body` 的 `asset_url()` 注入。
8. **R2 模型路径对齐（`https://assets.spacevanta.com`，不含桶名 `sv-model/` 前缀）**：
   - **MTO**：`assets/mto/MODEL_MANIFEST.json`（200）、`assets/mto/SV_MOTHER_MTO_v01.glb`（200）、`assets/mto/SV_MP_MTO_STAGE_V1C_v01[_lod1|_lod2].glb`（v14 已升级为 1 中心独立主方块 + 4 四周对齐独立小方块，且驱动层含同源保底）、`product/mto/SV_MTO_PROD_01..04_v01[_lod1|_lod2].glb`（200）。
   - **Bundle**：`assets/bundle/Bundle_MOTHER.glb`（200）、`assets/bundle/child/lod0/Child_Tray.glb`（200）、`assets/bundle/child/lod1/Child_Tray_lod1.glb`（200）、`assets/bundle/child/lod2/Child_Tray_lod2.glb`（200）；驱动层同步隐藏 `d8_bay*_item_mat_mproto_*` 与 `mproto_*` 消除双层穿模。
   - **Scene**：`product/prod_scene_tumbler_v01.glb`（200）、`product/prod_scene_choco_v01.glb`（200）；`Matcha Nut Crisps` 已永久取消。

