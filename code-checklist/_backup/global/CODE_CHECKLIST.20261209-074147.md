# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: d9f29f2904cc92796f9d493cdaba0802cdf4b26f
UPDATED_AT: 2026-12-09 07:27
UPDATED_BY: ag/theme-v2-bedrock-deep

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/theme-v2-clean|web/layout/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/components/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/public/sv-dna/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/public/sv-core/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/public/sv-driver/|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/theme.config.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/theme.schema.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/sections/header-group.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-clean|web/sections/footer-group.json|fe170eaa9f|2026-12-05 06:28|DONE
LOCK|ag/theme-v2-stage2|web/public/sv-copy/copy-v2.json|3898a60725|2026-12-05 13:51|DONE
LOCK|ag/theme-v2-stage2|web/public/sv-templates/sv-tpl-wave.css|3898a60725|2026-12-05 13:51|DONE
LOCK|ag/theme-v2-stage2|web/public/sv-templates/sv-tpl-runtime.js|3898a60725|2026-12-05 13:51|DONE
LOCK|ag/theme-v2-stage3|web/public/sv-copy/media-v3.json|3ddb257814|2026-12-06 04:15|DONE
LOCK|ag/theme-v2-stage4a|web/public/sv-copy|d9f29f2904|2026-12-07 12:28|DONE
LOCK|ag/theme-v2-stage4a|web/public/sv-templates|d9f29f2904|2026-12-07 12:28|DONE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-templates/sv-surface-debox-v2.css|d9f29f2904|2026-12-09 07:27|ACTIVE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-templates/sv-tpl-runtime.js|d9f29f2904|2026-12-09 07:27|ACTIVE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-driver/fx/component/sv-fx-sfx2-components.css|d9f29f2904|2026-12-09 07:27|ACTIVE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-templates/sv-tpl-cart.js|d9f29f2904|2026-12-09 07:27|ACTIVE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-templates/sv-tpl-cart.css|d9f29f2904|2026-12-09 07:27|ACTIVE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-templates/sv-tpl-home.js|d9f29f2904|2026-12-09 07:27|ACTIVE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-templates/sv-tpl-peripheral.js|d9f29f2904|2026-12-09 07:27|ACTIVE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-templates/sv-tpl-peripheral.css|d9f29f2904|2026-12-09 07:27|ACTIVE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|4427640|L5@v02|cx
FILE|web/components/sv-dna-body.html|91203dc9c5a9|c887ff8|L5@v02|ag
FILE|web/components/sv-dna-head.html|24f3dc5d9a00|c887ff8|L5@v02|ag
FILE|web/components/sv-fulfillment-tag.html|55a4288e5398|b1165a8|L5@v02|ag
FILE|web/components/sv-seo-head.html|6b8ac199d769|ffa5a73|L5@v02|ag
FILE|web/components/sv-seo-jsonld.html|57eca344c75e|ffa5a73|L5@v02|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|L5@v02|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|L5@v02|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|L5@v02|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|L5@v02|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|L5@v02|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|L5@v02|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|L5@v02|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|L5@v02|ag
FILE|web/layout/theme.html|d48132e0526a|c887ff8|L5@v02|ag
FILE|web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json|38670479ed29|f4ab274|L5@v02|ag
FILE|web/public/sv-brand/sv-favicon-sv.svg|b4c656cda041|f4ab274|L5@v02|ag
FILE|web/public/sv-brand/sv-logo-mono-ink.svg|f3aea0538069|f4ab274|L5@v02|ag
FILE|web/public/sv-brand/sv-logo-primary-transparent.png|5c4ee0417bc7|f4ab274|L5@v02|ag
FILE|web/public/sv-brand/sv-logo-primary.svg|2cf496e7d48e|f4ab274|L5@v02|ag
FILE|web/public/sv-brand/sv-logo-reversed-paper.svg|51575af8a281|f4ab274|L5@v02|ag
FILE|web/public/sv-copy/copy-v2.json|3db6f81a8698|ffa5a73|L5@v02|ag
FILE|web/public/sv-copy/hero-and-trust-copy-v2.json|5be72d5def43|ffa5a73|L5@v02|ag
FILE|web/public/sv-copy/media-v3.json|7d24d6ac6d1c|af15eb0|L5@v02|ag
FILE|web/public/sv-copy/metadata-c03-v1.json|aecc043552c3|bf50dec|L5@v02|ag
FILE|web/public/sv-copy/samples/home-hero-4000k.webp|9f2c2c39417b|8562e3e|L5@v02|ag
FILE|web/public/sv-copy/samples/mto-matcha-4000k.webp|8e1b465a2d71|8562e3e|L5@v02|ag
FILE|web/public/sv-copy/samples/pool1-coffee-4000k.webp|4d88ccd4989e|8562e3e|L5@v02|ag
FILE|web/public/sv-copy/samples/pool2-oats-4000k.webp|9d7a44766eaa|8562e3e|L5@v02|ag
FILE|web/public/sv-copy/samples/pool3-snack-4000k.webp|c454580e9222|8562e3e|L5@v02|ag
FILE|web/public/sv-copy/samples/pool4-tabletop-4000k.webp|6bc4a95d62c4|8562e3e|L5@v02|ag
FILE|web/public/sv-copy/samples/pool5-monogram-4000k.webp|bfcb31c756c6|8562e3e|L5@v02|ag
FILE|web/public/sv-copy/samples/scene-choco-4000k.webp|228b636d8406|8562e3e|L5@v02|ag
FILE|web/public/sv-copy/samples/scene-coffee-4000k.webp|735189cdc62c|8562e3e|L5@v02|ag
FILE|web/public/sv-core/sv-bedrock-v2.css|f265e5257fd3|c887ff8|L5@v02|ag
FILE|web/public/sv-core/sv-eco-store.js|e417b457ffd7|c4c88e0|L5@v02|ag
FILE|web/public/sv-core/sv-palette-v1.3.0.css|05416333d351|c887ff8|L5@v02|ag
FILE|web/public/sv-dna/dna.css|9e1a52e67e59|c887ff8|L5@v02|ag
FILE|web/public/sv-dna/sv-core.js|b2b0c7c51bb6|c887ff8|L5@v02|ag
FILE|web/public/sv-dna/sv-palette-v2-ext.css|d5c781a76bcb|ffa5a73|L5@v02|ag
FILE|web/public/sv-driver/fx/REGISTRY.json|4cd7e378364f|b1165a8|L5@v02|ag
FILE|web/public/sv-driver/fx/REGISTRY_EXT_v2.json|3d37478b9c96|2dca213|L5@v02|ag
FILE|web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js|013fa612c6dc|2dca213|L5@v02|ag
FILE|web/public/sv-driver/fx/component/sv-fx-sfx2-components.css|64939d56334f|2dca213|L5@v02|ag
FILE|web/public/sv-driver/fx/component/sv-fx-sfx2-components.js|dc89d7101414|2dca213|L5@v02|ag
FILE|web/public/sv-driver/fx/sv-fx-bedrock-v2.css|de7469d2e865|c887ff8|L5@v02|ag
FILE|web/public/sv-driver/fx/sv-fx-source-core.js|f6299192d270|bafabf5|L5@v02|ag
FILE|web/public/sv-driver/fx/sv-motion-dna-v2.css|f791d5d6d2d6|f4ab274|L5@v02|ag
FILE|web/public/sv-driver/sv-driver-core.js|1cf898fd6d57|c4c88e0|L5@v02|ag
FILE|web/public/sv-templates/sv-spatial-foundation-v2.js|4fcb3c4f2dcf|bafabf5|L5@v02|ag
FILE|web/public/sv-templates/sv-spatial-preset-registry.js|53b69393f7a7|bafabf5|L5@v02|ag
FILE|web/public/sv-templates/sv-spatial-render-kernel.js|bbc232b758cd|bafabf5|L5@v02|ag
FILE|web/public/sv-templates/sv-surface-debox-v2.css|469283176c09|7b25f17|L5@v02|ag
FILE|web/public/sv-templates/sv-tactile-physics-kernel.js|3a38984673c3|bafabf5|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-bundle.css|f99d88cff4d6|41c7ed3|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-bundle.js|c8d4d49d801e|ffa5a73|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-cart.css|e76900635a3a|23180e5|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-cart.js|8d54dcc793a5|ffa5a73|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-collection.css|ac4318ed3a3e|e3605c2|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-collection.js|69ca4a30457f|bdca0d2|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-home.css|02e6b7a43051|f4ab274|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-home.js|531489f46b42|ffa5a73|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-mto.css|8f8d35cbec3d|8562e3e|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-mto.js|03d17f796b7d|8562e3e|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-pdp.css|d9aa48496aa9|23180e5|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-pdp.js|a33e3e4e9c4e|23180e5|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-peripheral.css|1382702eed42|ffa5a73|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-peripheral.js|0f315b0cfb56|bdca0d2|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-privilege.css|d33ad9c13362|af15eb0|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-privilege.js|c778ad4f8cbd|23180e5|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-runtime.js|336376b3497e|2dca213|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-scene.css|1b7ad21d327a|8562e3e|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-scene.js|13bee8812656|f4ab274|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-spatial-ascension.css|9206ad0df513|f4ab274|L5@v02|ag
FILE|web/public/sv-templates/sv-tpl-wave.css|4e3180d69918|23180e5|L5@v02|ag
FILE|web/sections/footer-group.json|c955585290b8|b1165a8|L5@v02|ag
FILE|web/sections/header-group.json|f0c34a0536da|b1165a8|L5@v02|ag
FILE|web/theme.config.json|c959ade1a023|c887ff8|L5@v02|ag
FILE|web/theme.schema.json|16f0f2eff8db|c887ff8|L5@v02|ag
FILE|workers/README.md|bf0b4b12515e|24aad72|L5@v02|cx
FILE|workers/REGISTRY.md|57ab5428a8c2|24aad72|L5@v02|cx
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|24aad72|L5@v02|cx
FILE|workers/index.js|5cdca308a2ae|b1a93cc|L5@v02|cx
FILE|workers/market-festival/BRIEF.md|4cfa24096200|24aad72|L5@v02|cx
FILE|workers/market-festival/src/index.js|eafb48e6490e|24aad72|L5@v02|cx
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|24aad72|L5@v02|cx
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|24aad72|L5@v02|cx
FILE|workers/promotion/BRIEF.md|18ff8297ed62|24aad72|L5@v02|cx
FILE|workers/promotion/src/index.js|66bc5e29c89f|24aad72|L5@v02|cx
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|24aad72|L5@v02|cx
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-08 11:49|ag/theme-v2-bedrock-deep|L5@v02|A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-templates/sv-spatial-foundation-v2.js A:web/public/sv-templates/sv-tpl-bundle.css A:web/public/sv-templates/sv-tpl-bundle.js A:web/public/sv-templates/sv-tpl-cart.css A:web/public/sv-templates/sv-tpl-cart.js A:web/public/sv-templates/sv-tpl-collection.css A:web/public/sv-templates/sv-tpl-collection.js A:web/public/sv-templates/sv-tpl-home.css A:web/public/sv-templates/sv-tpl-home.js A:web/public/sv-templates/sv-tpl-mto.css A:web/public/sv-templates/sv-tpl-mto.js A:web/public/sv-templates/sv-tpl-pdp.css A:web/public/sv-templates/sv-tpl-pdp.js A:web/public/sv-templates/sv-tpl-peripheral.css A:web/public/sv-templates/sv-tpl-peripheral.js A:web/public/sv-templates/sv-tpl-privilege.css A:web/public/sv-templates/sv-tpl-privilege.js A:web/public/sv-templates/sv-tpl-runtime.js A:web/public/sv-templates/sv-tpl-scen
CHG|2026-12-08 13:38|ag/theme-v2-bedrock-deep|L5@v02|A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-templates/sv-spatial-foundation-v2.js A:web/public/sv-templates/sv-spatial-preset-registry.js A:web/public/sv-templates/sv-spatial-render-kernel.js A:web/public/sv-templates/sv-surface-debox-v2.css A:web/public/sv-templates/sv-tactile-physics-kernel.js A:web/public/sv-templates/sv-tpl-bundle.css A:web/public/sv-templates/sv-tpl-bundle.js A:web/public/sv-templates/sv-tpl-cart.css A:web/public/sv-templates/sv-tpl-cart.js A:web/public/sv-templates/sv-tpl-collection.css A:web/public/sv-templates/sv-tpl-collection.js A:web/public/sv-templates/sv-tpl-home.css A:web/public/sv-templates/sv-tpl-home.js A:web/public/sv-templates/sv-tpl-mto.css A:web/public/sv-templates/sv-tpl-mto.js A:web/public/sv-templates/sv-tpl-pdp.css A:web/public/sv-templates/sv-tpl-pdp.js A:web/public/sv-templates/sv-tpl-peripheral.css A:web/
CHG|2026-12-08 20:30|ag/theme-v2-bedrock-deep|L5@v02|A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.css A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.js A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-templates/sv-spatial-foundation-v2.js A:web/public/sv-templates/sv-spatial-preset-registry.js A:web/public/sv-templates/sv-spatial-render-kernel.js A:web/public/sv-templates/sv-surface-debox-v2.css A:web/public/sv-templates/sv-tactile-physics-kernel.js A:web/public/sv-templates/sv-tpl-bundle.css A:web/public/sv-templates/sv-tpl-bundle.js A:web/public/sv-templates/sv-tpl-cart.css A:web/public/sv-templates/sv-tpl-cart.js A:web/public/sv-templates/sv-tpl-collection.css A:web/public/sv-templates/sv-tpl-collection.js A:web/public/sv-templates/sv-tpl-home.css A:web/public/sv-templates/sv-tpl-home.js A:web/public/sv-templates/sv-tpl-mto.css A:web/public/sv-templates/sv-tpl-mto.js A:web/public
CHG|2026-12-08 20:40|ag/theme-v2-bedrock-deep|L5@v02|A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.css A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.js A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-templates/sv-spatial-foundation-v2.js A:web/public/sv-templates/sv-spatial-preset-registry.js A:web/public/sv-templates/sv-spatial-render-kernel.js A:web/public/sv-templates/sv-surface-debox-v2.css A:web/public/sv-templates/sv-tactile-physics-kernel.js A:web/public/sv-templates/sv-tpl-bundle.css A:web/public/sv-templates/sv-tpl-bundle.js A:web/public/sv-templates/sv-tpl-cart.css A:web/public/sv-templates/sv-tpl-cart.js A:web/public/sv-templates/sv-tpl-collection.css A:web/public/sv-templates/sv-tpl-collection.js A:web/public/sv-templates/sv-tpl-home.css A:web/public/sv-templates/sv-tpl-home.js A:web/public/sv-templates/sv-tpl-mto.css A:web/public/sv-templates/sv-tpl-mto.js A:web/public
CHG|2026-12-08 22:50|ag/theme-v2-bedrock-deep|L5@v02|A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.css A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.js A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-templates/sv-spatial-foundation-v2.js A:web/public/sv-templates/sv-spatial-preset-registry.js A:web/public/sv-templates/sv-spatial-render-kernel.js A:web/public/sv-templates/sv-surface-debox-v2.css A:web/public/sv-templates/sv-tactile-physics-kernel.js A:web/public/sv-templates/sv-tpl-bundle.css A:web/public/sv-templates/sv-tpl-bundle.js A:web/public/sv-templates/sv-tpl-cart.css A:web/public/sv-templates/sv-tpl-cart.js A:web/public/sv-templates/sv-tpl-collection.css A:web/public/sv-templates/sv-tpl-collection.js A:web/public/sv-templates/sv-tpl-home.css A:web/public/sv-templates/sv-tpl-home.js A:web/public/sv-templates/sv-t
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/theme-v2-bedrock-deep|d9f29f2904|2026-12-08 20:16|无重叠
PULL|ag/theme-v2-bedrock-deep|d9f29f2904|2026-12-08 20:33|无重叠
PULL|ag/theme-v2-bedrock-deep|d9f29f2904|2026-12-08 22:38|无重叠
PULL|ag/theme-v2-bedrock-deep|d9f29f2904|2026-12-08 22:43|无重叠
PULL|ag/theme-v2-bedrock-deep|d9f29f2904|2026-12-09 07:27|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
SRC|20261205-120658_ag-theme-v2-clean|ag/theme-v2-clean|web/components/sv-dna-body.html|fe170eaa9f|KEPT
SRC|20261205-120658_ag-theme-v2-clean|ag/theme-v2-clean|web/public/sv-dna/sv-core.js|fe170eaa9f|KEPT
SRC|20261205-120658_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.config.json|fe170eaa9f|KEPT
SRC|20261205-120658_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.schema.json|fe170eaa9f|KEPT
SRC|20261205-123433_ag-theme-v2-clean|ag/theme-v2-clean|web/components/sv-dna-body.html|fe170eaa9f|KEPT
SRC|20261205-123433_ag-theme-v2-clean|ag/theme-v2-clean|web/public/sv-dna/sv-core.js|fe170eaa9f|KEPT
SRC|20261205-123433_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.config.json|fe170eaa9f|KEPT
SRC|20261205-123433_ag-theme-v2-clean|ag/theme-v2-clean|web/theme.schema.json|fe170eaa9f|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_desktop.webp|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_mobile.webp|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_01.webp|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_02.webp|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_03.webp|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_04.webp|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/cold-p2-01.png|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/cold-p2-02.png|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/cold-p2-03.png|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/cold-p2-04.png|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/cold-p2-05.png|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/bundle-child-cold/cold-p2-06.png|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle-cold2d/bay-projection.desktop.json|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle-cold2d/bay-projection.mobile.json|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.css|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.js|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/README_P3_BASELINE.md|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/bundle-l5v03-baseline.html|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/serve-baseline.mjs|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sline-ref/home-core-showcase.html|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sline-ref/sv-bundle-workspace.html|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sv-bundle-float-shell.css|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sv-bundle-float-shell.js|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sv-bundle-p2-app.css|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sv-bundle-p2-app.js|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sv-bundle-tokens-bridge.css|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-bundle/sv-bundle-unified-driver.mjs|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-driver/catalog-adapter/schema.v1.json|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-driver/fx/model/profiles/bundle-tray-b.json|3ddb257814|KEPT
SRC|20261206-041543_ag-theme-v2-stage3|ag/theme-v2-stage3|web/public/sv-driver/fx/model/sv-fx-model.js|3ddb257814|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
