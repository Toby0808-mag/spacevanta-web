# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: 9fa332377ad944303a2d410b74ec473ce53ab943
UPDATED_AT: 2026-12-11 07:19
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
LOCK|ag/theme-v2-bedrock-deep|web/components/|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-templates/|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-driver/fx/|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-model/space/|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-dna/sv-palette-v2-ext.css|9fa332377a|2026-12-10 22:34|DONE
LOCK|ag/theme-v2-bedrock-deep|web/public/sv-copy/hero-and-trust-copy-v2.json|9fa332377a|2026-12-10 22:34|DONE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|e014d7491779|4427640|Bedrock-V11-Production|cx
FILE|web/components/sv-brand-logo.html|3a9254089ada|c562c4c|Bedrock-V11-Production|ag
FILE|web/components/sv-cdn-asset-map.html|81912ca7d4e6|74f023f|Bedrock-V11-Production|ag
FILE|web/components/sv-dna-body.html|91203dc9c5a9|c887ff8|Bedrock-V11-Production|ag
FILE|web/components/sv-dna-head.html|24f3dc5d9a00|c887ff8|Bedrock-V11-Production|ag
FILE|web/components/sv-fulfillment-tag.html|55a4288e5398|b1165a8|Bedrock-V11-Production|ag
FILE|web/components/sv-seo-head.html|6b8ac199d769|ffa5a73|Bedrock-V11-Production|ag
FILE|web/components/sv-seo-jsonld.html|57eca344c75e|ffa5a73|Bedrock-V11-Production|ag
FILE|web/i18n/en.schema.json|0fc636c84028|24aad72|Bedrock-V11-Production|ag
FILE|web/i18n/id.schema.json|c97a0562400c|24aad72|Bedrock-V11-Production|ag
FILE|web/i18n/ja.schema.json|bbfc17ea436d|24aad72|Bedrock-V11-Production|ag
FILE|web/i18n/ms.schema.json|399603ac79f8|24aad72|Bedrock-V11-Production|ag
FILE|web/i18n/th.schema.json|9db3d3e59fd7|24aad72|Bedrock-V11-Production|ag
FILE|web/i18n/vi.schema.json|848cbf48da33|24aad72|Bedrock-V11-Production|ag
FILE|web/i18n/zh-hans-cn.schema.json|97244885cde3|24aad72|Bedrock-V11-Production|ag
FILE|web/i18n/zh-hant-tw.schema.json|c2865604c500|24aad72|Bedrock-V11-Production|ag
FILE|web/layout/theme.html|d48132e0526a|c887ff8|Bedrock-V11-Production|ag
FILE|web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json|38670479ed29|f4ab274|Bedrock-V11-Production|ag
FILE|web/public/sv-brand/sv-favicon-sv.svg|b4c656cda041|f4ab274|Bedrock-V11-Production|ag
FILE|web/public/sv-brand/sv-logo-mono-ink.svg|f3aea0538069|f4ab274|Bedrock-V11-Production|ag
FILE|web/public/sv-brand/sv-logo-primary-transparent.png|5c4ee0417bc7|f4ab274|Bedrock-V11-Production|ag
FILE|web/public/sv-brand/sv-logo-primary.svg|2cf496e7d48e|f4ab274|Bedrock-V11-Production|ag
FILE|web/public/sv-brand/sv-logo-reversed-paper.svg|51575af8a281|f4ab274|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/copy-v2.json|3db6f81a8698|2708439|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/hero-and-trust-copy-v2.json|449313de5a1c|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/media-v3.json|7d24d6ac6d1c|af15eb0|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/metadata-c03-v1.json|aecc043552c3|bf50dec|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/home-hero-4000k.webp|9f2c2c39417b|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/mto-matcha-4000k.webp|8e1b465a2d71|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/pool1-coffee-4000k.webp|4d88ccd4989e|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/pool2-oats-4000k.webp|9d7a44766eaa|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/pool3-snack-4000k.webp|c454580e9222|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/pool4-tabletop-4000k.webp|6bc4a95d62c4|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/pool5-monogram-4000k.webp|bfcb31c756c6|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/scene-choco-4000k.webp|228b636d8406|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-copy/samples/scene-coffee-4000k.webp|735189cdc62c|8562e3e|Bedrock-V11-Production|ag
FILE|web/public/sv-core/sv-bedrock-v2.css|f265e5257fd3|c887ff8|Bedrock-V11-Production|ag
FILE|web/public/sv-core/sv-eco-store.js|e8c184d3af1d|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-core/sv-palette-v1.3.0.css|05416333d351|c887ff8|Bedrock-V11-Production|ag
FILE|web/public/sv-dna/dna.css|9e1a52e67e59|c887ff8|Bedrock-V11-Production|ag
FILE|web/public/sv-dna/sv-core.js|b2b0c7c51bb6|c887ff8|Bedrock-V11-Production|ag
FILE|web/public/sv-dna/sv-palette-v2-ext.css|6102fc8c5ea7|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/REGISTRY.json|4cd7e378364f|b1165a8|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/REGISTRY_EXT_v2.json|c7d99d393f53|4c9af75|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js|fd38b70ac0f2|f7ab9fc|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/component/sv-fx-sfx2-components.css|a4b164ebf398|f7ab9fc|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/component/sv-fx-sfx2-components.js|9db229a26c94|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/component/sv-fx-tactile-v3.js|2b7bfa6609b3|4c9af75|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/model/profiles/bundle-tray-b.v2.json|ac568349b59c|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/model/profiles/mto-stage.v2.json|ae7ad2e67472|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/opening/sv-fx-opening-seam.js|175b6a522bfe|f7ab9fc|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.css|e775f04f395a|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.js|c1510f30f2a0|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/page/sv-fx-vision-journey-v3.js|8cf5b2a2decb|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/sv-fx-bedrock-v2.css|de7469d2e865|c887ff8|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/sv-fx-source-core.js|f6299192d270|bafabf5|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/fx/sv-motion-dna-v2.css|f791d5d6d2d6|f4ab274|Bedrock-V11-Production|ag
FILE|web/public/sv-driver/sv-driver-core.js|1cf898fd6d57|c4c88e0|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/bundle/B/v2/lod0/SV_MODEL_BUNDLE_B.glb|7eefd48060b1|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/bundle/B/v2/lod1/SV_MODEL_BUNDLE_B_lod1.glb|5462c4fca488|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/bundle/B/v2/lod2/SV_MODEL_BUNDLE_B_lod2.glb|f7dc00b1fbc9|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/bundle/card/SV_3D_CARD_BASE.glb|d0e8aceda565|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/lod0/SV_MODEL_MTO_STAGE.glb|5b73efbfb6f9|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/lod1/SV_MODEL_MTO_STAGE_lod1.glb|5822003c2b39|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/lod2/SV_MODEL_MTO_STAGE_lod2.glb|a3aec9a04f6b|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_CABINET_v02.glb|87664c650a0a|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_CABINET_v02_lod1.glb|c24cc6d4cc0e|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_CABINET_v02_lod2.glb|0d955444410a|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_CONSOLE_v02.glb|9f74da955d0a|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_CONSOLE_v02_lod1.glb|86abc2df1cab|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_CONSOLE_v02_lod2.glb|25947e73e0f3|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P504_v02.glb|cfc2bd131551|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P504_v02_lod1.glb|6a18d2687366|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P504_v02_lod2.glb|4d506fcc516a|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P505_v02.glb|5fff6100b911|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P505_v02_lod1.glb|a66739f5ea91|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P505_v02_lod2.glb|b97306a4c5da|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P508_v02.glb|0cfaf828d0b5|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P508_v02_lod1.glb|c4ef5e9db63c|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROD_P508_v02_lod2.glb|957a23d820eb|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/assets/mto/v3/products/SV_MTO_PROXY_PEDESTAL.glb|2bfd1d5dbda7|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/SV_MODEL_SPACE_SOURCE_CONTRACT_v1.0.json|981b1d1cf80b|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/mechanisms/sv-msp-bundle-tray.js|1ad884d82488|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/mechanisms/sv-msp-mto-stage.js|d8bca4d21db1|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/bundle-b-4000k-poster.png|038bb4ac0442|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/bundle-b-4000k-poster.webp|221bacdea1c0|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/mto-card-cabinet-4000k.png|54c9afa96e31|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/mto-card-cabinet-4000k.webp|4313a7b2a7c0|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/mto-card-console-4000k.png|85a83da326fb|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/mto-card-console-4000k.webp|cfddc5b4c7c4|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/mto-card-p504-4000k.png|fa0469ee8297|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/mto-card-p504-4000k.webp|ce25afec9a69|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/mto-stage-4000k-poster.png|bd484344da73|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/posters/mto-stage-4000k-poster.webp|03bb06bc0abe|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/presets/bundle-studio-v25.json|b3b26d46b41d|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/presets/mto-studio-v25.json|7a8b96887604|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/sv-model-space-renderer.js|751f313da364|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/sv-model-space-source-v1.css|aeffd50ad457|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/sv-model-space-source-v1.js|28826eb5334b|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/sv-msp-ambient-boot.js|43ddb79ae6d2|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-model/space/sv-mto-lazy.js|3ad09b16dd23|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-customer-help.css|00c1d9ea2cac|54b350d|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-customer-help.js|09276170e927|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-regions.css|7b8e54d0ee53|74f023f|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-regions.js|3c810792ac69|74f023f|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-spatial-foundation-v2.js|817e7bb7ee6b|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-spatial-preset-registry.js|53b69393f7a7|bafabf5|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-spatial-render-kernel.js|c424fc012d24|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-surface-debox-v2.css|bbed1f3f58b0|d6d6589|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tactile-physics-kernel.js|3a38984673c3|bafabf5|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-bundle.css|1a9bbe947a49|2d9709f|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-bundle.js|f0d6ab8b5f09|c562c4c|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-cart.css|834f13c05deb|8adf894|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-cart.js|e09789aaa2c2|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-collection.css|9ec53a3d70fb|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-collection.js|9e6cf1d61186|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-home.css|625bde12c2cd|54b350d|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-home.js|a2bb18c7e09f|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-mto.css|9b77fb1653ef|54b350d|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-mto.js|d05730ca75ce|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-pdp.css|4cad792a7165|2a8dba1|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-pdp.js|e14c0a25ac9e|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-peripheral.css|74afcfefc66d|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-peripheral.js|6dfc048afd47|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-privilege.css|5f12913e9596|8219459|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-privilege.js|9daa96ac5900|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-runtime-audit.js|8b5d013d35f8|003ce70|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-runtime-commerce.js|f748f7264d04|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-runtime.js|e9109929c1d9|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-scene.css|bf886abd7f3f|54b350d|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-scene.js|ca2b8de16546|f54c0d3|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-spatial-ascension.css|9206ad0df513|f4ab274|Bedrock-V11-Production|ag
FILE|web/public/sv-templates/sv-tpl-wave.css|4e3180d69918|23180e5|Bedrock-V11-Production|ag
FILE|web/sections/footer-group.json|c955585290b8|b1165a8|Bedrock-V11-Production|ag
FILE|web/sections/header-group.json|f0c34a0536da|b1165a8|Bedrock-V11-Production|ag
FILE|web/theme.config.json|2b5353c9c778|d7358e7|Bedrock-V11-Production|ag
FILE|web/theme.schema.json|16f0f2eff8db|c887ff8|Bedrock-V11-Production|ag
FILE|workers/README.md|bf0b4b12515e|24aad72|Bedrock-V11-Production|cx
FILE|workers/REGISTRY.md|57ab5428a8c2|24aad72|Bedrock-V11-Production|cx
FILE|workers/bundle/src/index.js|c3bbc5cf6f56|24aad72|Bedrock-V11-Production|cx
FILE|workers/index.js|5cdca308a2ae|b1a93cc|Bedrock-V11-Production|cx
FILE|workers/market-festival/BRIEF.md|4cfa24096200|24aad72|Bedrock-V11-Production|cx
FILE|workers/market-festival/src/index.js|eafb48e6490e|24aad72|Bedrock-V11-Production|cx
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|24aad72|Bedrock-V11-Production|cx
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|24aad72|Bedrock-V11-Production|cx
FILE|workers/promotion/BRIEF.md|18ff8297ed62|24aad72|Bedrock-V11-Production|cx
FILE|workers/promotion/src/index.js|66bc5e29c89f|24aad72|Bedrock-V11-Production|cx
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|24aad72|Bedrock-V11-Production|cx
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-10 23:12|ag/theme-v2-bedrock-deep|Phase1-Bedrock-Repair|M:contracts/ENDPOINTS.md A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp M:web/public/sv-core/sv-eco-store.js A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.css A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.js A:web/public/sv-driver/fx/component/sv-fx-tactile-v3.js A:web/public/sv-driver/fx/model/profiles/bundle-tray-b.v2.json A:web/public/sv-driver/fx/model/profiles/mto-stage.v2.json A:web/public/sv-driver/fx/opening/sv-fx-opening-seam.js A:web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.css A:web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.js A:web/public/sv-driver/fx/page/sv-fx-vision-journey-v3.js A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-model/space/SV_MODEL_SPACE_SOURCE_CONTRACT_v1.0.json A:web/public/sv-model/space/mechanisms/sv-msp-bundle-tray.js A:web/public/sv-model/space/mechanisms/sv-msp-mto-
CHG|2026-12-11 06:02|ag/theme-v2-bedrock-deep|Phase1-Bedrock-Repair|M:contracts/ENDPOINTS.md A:web/components/sv-cdn-asset-map.html A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp M:web/public/sv-core/sv-eco-store.js A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.css A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.js A:web/public/sv-driver/fx/component/sv-fx-tactile-v3.js A:web/public/sv-driver/fx/model/profiles/bundle-tray-b.v2.json A:web/public/sv-driver/fx/model/profiles/mto-stage.v2.json A:web/public/sv-driver/fx/opening/sv-fx-opening-seam.js A:web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.css A:web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.js A:web/public/sv-driver/fx/page/sv-fx-vision-journey-v3.js A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-model/space/SV_MODEL_SPACE_SOURCE_CONTRACT_v1.0.json A:web/public/sv-model/space/mechanisms/sv-msp-bundle-tray.js A:web/publi
CHG|2026-12-11 07:14|ag/theme-v2-bedrock-deep|Bedrock-V11-Production|M:contracts/ENDPOINTS.md A:web/components/sv-brand-logo.html A:web/components/sv-cdn-asset-map.html A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html D:web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_desktop.webp D:web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_mobile.webp D:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_01.webp D:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_02.webp D:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_03.webp D:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_04.webp D:web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp D:web/public/bundle-child-cold/cold-p2-01.png D:web/public/bundle-child-cold/cold-p2-02.png D:web/public/bundle-child-cold/cold-p2-03.png D:web/public/bundle-child-cold/cold-p2-04.png D:web/public/bundle-child-cold/cold-p2-05.png D:web/public/bundle-child-cold/cold-p2-06.png A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg D:web/public/sv-bundle-cold2d/bay-projection.desktop.json D:web/public/sv-bundle-cold2d/bay-projection.mobile.json D:web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.css D:web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.js D:web/public/sv-bundle/README_P3_BASELINE.md D:web/public/sv-bundle/bundle-l5v03-baseline.html D:web/public/sv-bundle/serve-baseline.mjs D:web/public/sv-bundle/sline-ref/home-core-showcase.html D:web/public/sv-bundle/sline-ref/sv-bundle-workspace.html D:web/public/sv-bundle/sv-bundle-float-shell.css D:web/public/sv-bundle/sv-bundle-float-shell.js D:web/public/sv-bundle/sv-bundle-p2-app.css D:web/public/sv-bundle/sv-bundle-p2-app.js D:web/public/sv-bundle/sv-bundle-tokens-bridge.css D:web/public/sv-bundle/sv-bundle-unifie
CHG|2026-12-11 07:18|ag/theme-v2-bedrock-deep|Bedrock-V11-Production|M:contracts/ENDPOINTS.md A:web/components/sv-brand-logo.html A:web/components/sv-cdn-asset-map.html A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp M:web/public/sv-core/sv-eco-store.js A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.css A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.js A:web/public/sv-driver/fx/component/sv-fx-tactile-v3.js A:web/public/sv-driver/fx/model/profiles/bundle-tray-b.v2.json A:web/public/sv-driver/fx/model/profiles/mto-stage.v2.json A:web/public/sv-driver/fx/opening/sv-fx-opening-seam.js A:web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.css A:web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.js A:web/public/sv-driver/fx/page/sv-fx-vision-journey-v3.js A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-model/assets/bundle/B/v2/lod0/SV_MODEL_BUNDLE_B.glb A:web/public/sv-model/assets/bundle/B
CHG|2026-12-11 07:19|ag/theme-v2-bedrock-deep|Bedrock-V11-Production|M:contracts/ENDPOINTS.md A:web/components/sv-brand-logo.html A:web/components/sv-cdn-asset-map.html A:web/components/sv-seo-head.html A:web/components/sv-seo-jsonld.html A:web/public/sv-brand/BRAND_MARK_ARCHITECTURE_v1.json A:web/public/sv-brand/sv-favicon-sv.svg A:web/public/sv-brand/sv-logo-mono-ink.svg A:web/public/sv-brand/sv-logo-primary-transparent.png A:web/public/sv-brand/sv-logo-primary.svg A:web/public/sv-brand/sv-logo-reversed-paper.svg A:web/public/sv-copy/copy-v2.json A:web/public/sv-copy/hero-and-trust-copy-v2.json A:web/public/sv-copy/media-v3.json A:web/public/sv-copy/metadata-c03-v1.json A:web/public/sv-copy/samples/home-hero-4000k.webp A:web/public/sv-copy/samples/mto-matcha-4000k.webp A:web/public/sv-copy/samples/pool1-coffee-4000k.webp A:web/public/sv-copy/samples/pool2-oats-4000k.webp A:web/public/sv-copy/samples/pool3-snack-4000k.webp A:web/public/sv-copy/samples/pool4-tabletop-4000k.webp A:web/public/sv-copy/samples/pool5-monogram-4000k.webp A:web/public/sv-copy/samples/scene-choco-4000k.webp A:web/public/sv-copy/samples/scene-coffee-4000k.webp M:web/public/sv-core/sv-eco-store.js A:web/public/sv-dna/sv-palette-v2-ext.css A:web/public/sv-driver/fx/REGISTRY_EXT_v2.json A:web/public/sv-driver/fx/component/sv-fx-editorial-stagger.js A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.css A:web/public/sv-driver/fx/component/sv-fx-sfx2-components.js A:web/public/sv-driver/fx/component/sv-fx-tactile-v3.js A:web/public/sv-driver/fx/model/profiles/bundle-tray-b.v2.json A:web/public/sv-driver/fx/model/profiles/mto-stage.v2.json A:web/public/sv-driver/fx/opening/sv-fx-opening-seam.js A:web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.css A:web/public/sv-driver/fx/page/sv-fx-page-spatial-v2.js A:web/public/sv-driver/fx/page/sv-fx-vision-journey-v3.js A:web/public/sv-driver/fx/sv-fx-source-core.js A:web/public/sv-driver/fx/sv-motion-dna-v2.css A:web/public/sv-model/assets/bundle/B/v2/lod0/SV_MODEL_BUNDLE_B.glb A:web/public/sv-model/assets/bundle/B
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/theme-v2-bedrock-deep|d9f29f2904|2026-12-09 14:37|无重叠
PULL|ag/theme-v2-bedrock-deep|d9f29f2904|2026-12-09 15:19|无重叠
PULL|ag/theme-v2-bedrock-deep|913775a923|2026-12-09 19:22|无重叠
PULL|ag/theme-v2-bedrock-deep|913775a923|2026-12-09 20:32|无重叠
PULL|ag/theme-v2-bedrock-deep|9fa332377a|2026-12-10 22:34|无重叠
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|contracts/ENDPOINTS.md|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_desktop.webp|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/SV_COLD_B_4000K_empty_tray_6bay_mobile.webp|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_01.webp|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_02.webp|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_03.webp|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_04.webp|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/SV_COLD_B_T1A_isometric_3q_scene_seasonal_warm.webp|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/cold-p2-01.png|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/cold-p2-02.png|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/cold-p2-03.png|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/cold-p2-04.png|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/cold-p2-05.png|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/bundle-child-cold/cold-p2-06.png|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle-cold2d/bay-projection.desktop.json|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle-cold2d/bay-projection.mobile.json|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.css|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle-cold2d/sv-bundle-cold2d-map.js|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/README_P3_BASELINE.md|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/bundle-l5v03-baseline.html|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/serve-baseline.mjs|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sline-ref/home-core-showcase.html|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sline-ref/sv-bundle-workspace.html|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sv-bundle-float-shell.css|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sv-bundle-float-shell.js|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sv-bundle-p2-app.css|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sv-bundle-p2-app.js|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sv-bundle-tokens-bridge.css|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-bundle/sv-bundle-unified-driver.mjs|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-core/sv-eco-store.js|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-driver/catalog-adapter/schema.v1.json|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-driver/fx/model/profiles/bundle-tray-b.json|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-driver/fx/model/sv-fx-model.js|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/theme.config.json|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/REGISTRY.md|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/bundle/src/index.js|9fa332377a|KEPT
SRC|20261211-071452_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/promotion/src/index.js|9fa332377a|KEPT
SRC|20261211-071848_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|contracts/ENDPOINTS.md|9fa332377a|KEPT
SRC|20261211-071848_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-core/sv-eco-store.js|9fa332377a|KEPT
SRC|20261211-071848_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/theme.config.json|9fa332377a|KEPT
SRC|20261211-071848_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/REGISTRY.md|9fa332377a|KEPT
SRC|20261211-071848_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/bundle/src/index.js|9fa332377a|KEPT
SRC|20261211-071848_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/promotion/src/index.js|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|contracts/ENDPOINTS.md|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/public/sv-core/sv-eco-store.js|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|web/theme.config.json|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/REGISTRY.md|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/bundle/src/index.js|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/bundle/src/privilege-claim.js|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/production/promotion/wrangler.toml|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/promotion/migrations/0001_privilege_v2_source_and_paid_reserve.sql|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/promotion/migrations/0002_seed_mvp_privilege_v2.sql|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/promotion/src/index.js|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/promotion/src/privilege-mechanisms.js|9fa332377a|KEPT
SRC|20261211-071938_ag-theme-v2-bedrock-deep|ag/theme-v2-bedrock-deep|workers/promotion/src/privilege-policy.js|9fa332377a|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
