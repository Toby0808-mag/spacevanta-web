# Antigravity 代码清单：全局/驱动层共用代码

PULLED_SHA: bc831173926732d92c4df8b3351c63f0ccd53519
UPDATED_AT: 2026-12-03 10:30
UPDATED_BY: ag/bundle-discount-autosync-v01

规则：开工前 pull、完工后 submit，随 PR 提交。其他模板要调用本模板内部组件，请先读本清单，并用 `dep` 登记依赖。

## 1. 在途施工锁
<!-- LOCKS -->
LOCK|ag/hero-bridge-L5v03|web/public/hero-bridge/|8b15969b7f|2026-11-28 22:53|DONE
LOCK|ag/sv-dna-global-kit-L5v01|web/public/sv-dna/|feaccea420|2026-11-29 13:14|DONE
LOCK|ag/sv-dna-global-kit-L5v01|web/components/|feaccea420|2026-11-29 13:14|DONE
LOCK|ag/home-catalog-shelf-L5v01|web/public/sv-cart/|da6632c158|2026-11-29 22:24|DONE
LOCK|ag/home-catalog-shelf-L5v01|web/components/sv-cart/|da6632c158|2026-11-29 22:24|DONE
LOCK|ag/bundle-B-L5v01|web/components/sv-dna-body.html|2cf3d5e2a6|2026-12-01 13:08|DONE
LOCK|ag/bundle-B-L5v01|web/public/sv-driver/sv-driver-hub.js|2cf3d5e2a6|2026-12-01 13:08|DONE
LOCK|ag/bundle-B-L5v01|web/public/sv-bundle/|2cf3d5e2a6|2026-12-01 13:08|DONE
LOCK|ag/bundle-B-L5v01|web/public/sv-bundle-pages/|2cf3d5e2a6|2026-12-01 13:08|DONE
LOCK|ag/bundle-B-L5v01|web/public/sv-home-core-showcase/|2cf3d5e2a6|2026-12-01 13:08|DONE
LOCK|ag/sv-dna-global-kit-b-v02|web/public/sv-dna|6b163d2cd1|2026-12-02 11:27|DONE
LOCK|ag/sv-dna-global-kit-b-v02|web/components/sv-driver/sv-tagcard.html|6b163d2cd1|2026-12-02 11:27|DONE
LOCK|ag/sv-dna-global-kit-b-v02|web/components/sv-dna-head.html|6b163d2cd1|2026-12-02 11:27|DONE
LOCK|ag/sv-dna-global-kit-b-v02|web/components/sv-dna-body.html|6b163d2cd1|2026-12-02 11:27|DONE
LOCK|ag/sv-dna-global-kit-b-v02|web/theme.schema.json|6b163d2cd1|2026-12-02 11:27|DONE
LOCK|ag/sv-dna-global-kit-b-v02|web/theme.config.json|6b163d2cd1|2026-12-02 11:27|DONE
LOCK|ag/bundle-B-L5v02|web/components/sv-dna-body.html|577a506dcf|2026-12-02 11:39|DONE
LOCK|ag/bundle-B-L5v02|web/components/sv-routine-fusion/|577a506dcf|2026-12-02 11:39|DONE
LOCK|ag/bundle-B-L5v02|web/public/sv-driver/|577a506dcf|2026-12-02 11:39|DONE
LOCK|ag/bundle-B-L5v02|web/public/sv-routine-fusion/|577a506dcf|2026-12-02 11:39|DONE
LOCK|ag/bundle-B-L5v02|web/public/bundle-mproto-cold/|577a506dcf|2026-12-02 11:39|DONE
LOCK|ag/mto-A-L5v02|web/components/sv-dna-head.html|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/components/sv-dna-body.html|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/public/sv-dna/dna.tokens.css|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/public/sv-dna/sv-core.js|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/public/sv-driver/|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/public/sv-model/|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/public/sv-mto-studio/|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/i18n/en.schema.json|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/i18n/id.schema.json|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/i18n/ja.schema.json|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/i18n/ms.schema.json|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/i18n/th.schema.json|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/i18n/vi.schema.json|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/i18n/zh-hans-cn.schema.json|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/mto-A-L5v02|web/i18n/zh-hant-tw.schema.json|f42e910c46|2026-12-02 12:35|DONE
LOCK|ag/workers-catalog-bundle-v02|workers/bundle/|ad0c26bd46|2026-12-03 01:28|DONE
LOCK|ag/bundle-discount-autosync-v01|workers/catalog/|4420612280|2026-12-03 07:52|DONE
LOCK|ag/bundle-discount-autosync-v01|workers/bundle/|4420612280|2026-12-03 07:52|DONE
LOCK|ag/bundle-discount-autosync-v01|contracts/|4420612280|2026-12-03 07:52|DONE
LOCK|ag/workers-3w-privilege-align-v03|workers/promotion/|bc83117392|2026-12-03 10:30|ACTIVE
LOCK|ag/workers-3w-privilege-align-v03|workers/bundle/|bc83117392|2026-12-03 10:30|ACTIVE
LOCK|ag/workers-3w-privilege-align-v03|workers/catalog/|bc83117392|2026-12-03 10:30|ACTIVE
LOCK|ag/workers-3w-privilege-align-v03|contracts/|bc83117392|2026-12-03 10:30|ACTIVE
<!-- /LOCKS -->

## 2. 文件台账
<!-- FILES -->
FILE|contracts/ENDPOINTS.md|2756eb044d3e|6defc42|L5v02|ag
FILE|contracts/GLOBAL_LAYER_CONTRACT.md|fb782c548995|3baf736|L5v02|ag
FILE|web/blocks/article/_cover.html|02d384a2cb80|98ab58e|L5v02|ag
FILE|web/blocks/article/_date-author.html|5c09a6b2e5ad|98ab58e|L5v02|ag
FILE|web/blocks/article/_excerpt.html|cf389f9a7d57|98ab58e|L5v02|ag
FILE|web/blocks/article/_info.html|7f70b6f96df9|98ab58e|L5v02|ag
FILE|web/blocks/article/_title.html|717e8816192a|98ab58e|L5v02|ag
FILE|web/blocks/article/_view-more-button.html|e1137c1e8d29|98ab58e|L5v02|ag
FILE|web/blocks/article/card.css|ee1b7c237f7f|98ab58e|L5v02|ag
FILE|web/blocks/article/card.html|f59137ec9b85|98ab58e|L5v02|ag
FILE|web/blocks/article/card.js|13c07482e6df|98ab58e|L5v02|ag
FILE|web/blocks/breadcrumb/breadcrumb.css|aa5d110367c3|98ab58e|L5v02|ag
FILE|web/blocks/breadcrumb/breadcrumb.html|9e10c48a53fa|98ab58e|L5v02|ag
FILE|web/blocks/breadcrumb/breadcrumb.js|30c9306a74ed|98ab58e|L5v02|ag
FILE|web/blocks/button-group.html|db115384e689|98ab58e|L5v02|ag
FILE|web/blocks/button.html|8063982da881|98ab58e|L5v02|ag
FILE|web/blocks/collection/_image.html|3517f6e62e8e|98ab58e|L5v02|ag
FILE|web/blocks/collection/_title.html|8b33fc8524d6|98ab58e|L5v02|ag
FILE|web/blocks/collection/card.css|64dae541135e|98ab58e|L5v02|ag
FILE|web/blocks/collection/card.html|66d90a251b57|98ab58e|L5v02|ag
FILE|web/blocks/custom-sline.html|effb0baea648|98ab58e|L5v02|ag
FILE|web/blocks/description.html|31635a6f8069|98ab58e|L5v02|ag
FILE|web/blocks/dividing-line/dividing-line.css|c3cc6dd7748a|98ab58e|L5v02|ag
FILE|web/blocks/dividing-line/dividing-line.html|155026877c56|98ab58e|L5v02|ag
FILE|web/blocks/email-subscription.css|c956500ff36f|98ab58e|L5v02|ag
FILE|web/blocks/email-subscription.html|157f2d4f99de|98ab58e|L5v02|ag
FILE|web/blocks/group.css|78e57b5a5f2f|98ab58e|L5v02|ag
FILE|web/blocks/group.html|3fd7c8275aee|98ab58e|L5v02|ag
FILE|web/blocks/heading-with-link/heading-with-link.css|d35ffa17a6aa|98ab58e|L5v02|ag
FILE|web/blocks/heading-with-link/heading-with-link.html|f2354f628c0f|98ab58e|L5v02|ag
FILE|web/blocks/heading.html|929759ec6fae|98ab58e|L5v02|ag
FILE|web/blocks/icon/icon.css|43125d202396|98ab58e|L5v02|ag
FILE|web/blocks/icon/icon.html|5162faa26313|98ab58e|L5v02|ag
FILE|web/blocks/image/image.css|a41fc7edc400|98ab58e|L5v02|ag
FILE|web/blocks/image/image.html|e6881506efdc|98ab58e|L5v02|ag
FILE|web/blocks/logo/logo.css|7495d61a7a82|98ab58e|L5v02|ag
FILE|web/blocks/logo/logo.html|73958bd05dfe|98ab58e|L5v02|ag
FILE|web/blocks/popup-with-link.css|f31848181a0b|98ab58e|L5v02|ag
FILE|web/blocks/popup-with-link.html|be185762d73d|98ab58e|L5v02|ag
FILE|web/blocks/popup-with-text/_dialog.html|6855735c531c|98ab58e|L5v02|ag
FILE|web/blocks/popup-with-text/_popover.html|e53eedaebf1e|98ab58e|L5v02|ag
FILE|web/blocks/popup-with-text/popup-with-text.css|3bc45ce2d3bc|98ab58e|L5v02|ag
FILE|web/blocks/popup-with-text/popup-with-text.html|34af1c53883e|98ab58e|L5v02|ag
FILE|web/blocks/product-buy-button-group/_bundle.html|d9857e6abc76|98ab58e|L5v02|ag
FILE|web/blocks/product-buy-button-group/_buy-button.html|7515f0f93d1b|98ab58e|L5v02|ag
FILE|web/blocks/product-buy-button-group/_payment-button.html|5bb265763615|98ab58e|L5v02|ag
FILE|web/blocks/product-buy-button-group/_quantity-selector.html|1be528cc43d8|98ab58e|L5v02|ag
FILE|web/blocks/product-buy-button-group/group.css|4f55e51aa2c2|98ab58e|L5v02|ag
FILE|web/blocks/product-buy-button-group/group.html|963b5fea7178|98ab58e|L5v02|ag
FILE|web/blocks/product-buy-button.html|e3abecc4bbfc|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_description.css|5eaaf43a87dc|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_description.html|730fc7a7f1a9|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_discount-tag.css|1273c99d2385|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_discount-tag.html|913501dd73b0|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_image.css|b33d2ce78eac|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_image.html|009b2f291f88|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_info.css|491f7e35f4d9|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_info.html|5efa4bb6f00a|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_layer.css|f14da6dfa427|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_layer.html|bc7f722be54d|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_quick-add.css|6f200ead9e0a|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_quick-add.html|1b4bab2d2cf2|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_top-layer.css|da27fa037891|98ab58e|L5v02|ag
FILE|web/blocks/product-card/_top-layer.html|3aa006d8ff99|98ab58e|L5v02|ag
FILE|web/blocks/product-card/card.css|ecf830f813ca|98ab58e|L5v02|ag
FILE|web/blocks/product-card/card.html|765a8c171ece|98ab58e|L5v02|ag
FILE|web/blocks/product-card/card.js|948612aa731b|98ab58e|L5v02|ag
FILE|web/blocks/product-description.html|1077e5971002|98ab58e|L5v02|ag
FILE|web/blocks/product-image.css|3990158f5963|98ab58e|L5v02|ag
FILE|web/blocks/product-image.html|c0b56f5101c6|98ab58e|L5v02|ag
FILE|web/blocks/product-inventory.css|7b90a76abc3c|98ab58e|L5v02|ag
FILE|web/blocks/product-inventory.html|1c8999c4b41c|98ab58e|L5v02|ag
FILE|web/blocks/product-list/list.css|561ff038ba40|98ab58e|L5v02|ag
FILE|web/blocks/product-list/list.html|8f7bf97fe556|98ab58e|L5v02|ag
FILE|web/blocks/product-price.css|9f0a249cee0f|98ab58e|L5v02|ag
FILE|web/blocks/product-price.html|39d27f0efe19|98ab58e|L5v02|ag
FILE|web/blocks/product-title.css|6435c3dc986b|98ab58e|L5v02|ag
FILE|web/blocks/product-title.html|1ff3937712b5|98ab58e|L5v02|ag
FILE|web/blocks/product-variant-picker.css|53d780e3bde8|98ab58e|L5v02|ag
FILE|web/blocks/product-variant-picker.html|96a1dc7ca0ff|98ab58e|L5v02|ag
FILE|web/blocks/product-variant-picker.js|da4e7961d257|98ab58e|L5v02|ag
FILE|web/blocks/product-variant-sku.html|e5c09c35ba74|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-additional-new.html|4c676d9ef249|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-additional.html|01e1d6c94e29|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-breadcrumb.html|2d9c416efce2|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-buy-button-group.html|7cf96760f116|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-buy-buttons.html|2218ebcf5375|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-dividing-line.html|a6884358102a|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-heading.html|90ad0fbdecf1|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-popup.html|4d182092f365|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-price.html|4f2a54c3522d|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-quantity-selector.html|c3d4bd3187e3|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-sell-info-row.html|f81a72e5accf|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-sell-info.html|1b1ecf4fdc2c|98ab58e|L5v02|ag
FILE|web/blocks/product/_detail-variant-picker.html|b77e34eaa4ce|98ab58e|L5v02|ag
FILE|web/blocks/rich-text.html|5a9ee87f6748|98ab58e|L5v02|ag
FILE|web/blocks/share.html|e177ff6dceee|98ab58e|L5v02|ag
FILE|web/blocks/subheading.html|5d1a89d2f1e8|98ab58e|L5v02|ag
FILE|web/blocks/text.html|8c185cec6ab7|98ab58e|L5v02|ag
FILE|web/blocks/video/video.css|9bb1634e2386|98ab58e|L5v02|ag
FILE|web/blocks/video/video.html|ffde3c4f0977|98ab58e|L5v02|ag
FILE|web/blocks/view-more.css|03a7a4f81988|98ab58e|L5v02|ag
FILE|web/blocks/view-more.html|201ceff54563|98ab58e|L5v02|ag
FILE|web/components/block-icons/chat-bubble.html|dd0b00835c2e|98ab58e|L5v02|ag
FILE|web/components/block-icons/checkbox.html|8991c10647c4|98ab58e|L5v02|ag
FILE|web/components/block-icons/clipboard.html|6fe4977b5497|98ab58e|L5v02|ag
FILE|web/components/block-icons/earth.html|7e1ca56ec1b6|98ab58e|L5v02|ag
FILE|web/components/block-icons/email.html|cf9c2aaf097d|98ab58e|L5v02|ag
FILE|web/components/block-icons/env-friendly.html|548a61e4de50|98ab58e|L5v02|ag
FILE|web/components/block-icons/facebook.html|76070eb60159|98ab58e|L5v02|ag
FILE|web/components/block-icons/gluten-free.html|20e6382533d5|98ab58e|L5v02|ag
FILE|web/components/block-icons/heart.html|0a881a1c1206|98ab58e|L5v02|ag
FILE|web/components/block-icons/instagram.html|0d4f6e6a357c|98ab58e|L5v02|ag
FILE|web/components/block-icons/iron.html|ca52dd381b3e|98ab58e|L5v02|ag
FILE|web/components/block-icons/kakao.html|e7c24c342817|98ab58e|L5v02|ag
FILE|web/components/block-icons/leaf.html|27329918f92c|98ab58e|L5v02|ag
FILE|web/components/block-icons/leather.html|1ba7178e4a8c|98ab58e|L5v02|ag
FILE|web/components/block-icons/lightning.html|ab3c1ae29b59|98ab58e|L5v02|ag
FILE|web/components/block-icons/line.html|bb8eecd95ee2|98ab58e|L5v02|ag
FILE|web/components/block-icons/linkedin.html|9f2ea4007d9a|98ab58e|L5v02|ag
FILE|web/components/block-icons/lipstick.html|9cfbfdc357b6|98ab58e|L5v02|ag
FILE|web/components/block-icons/location.html|f9364b7e4be8|98ab58e|L5v02|ag
FILE|web/components/block-icons/lock.html|f8049956e503|98ab58e|L5v02|ag
FILE|web/components/block-icons/mobile.html|05b04f7cdce9|98ab58e|L5v02|ag
FILE|web/components/block-icons/package.html|e33109bb8a7f|98ab58e|L5v02|ag
FILE|web/components/block-icons/pepper.html|23c7f105048c|98ab58e|L5v02|ag
FILE|web/components/block-icons/perfume.html|ceb7ca63c276|98ab58e|L5v02|ag
FILE|web/components/block-icons/phone.html|724001b0c379|98ab58e|L5v02|ag
FILE|web/components/block-icons/pinterest.html|f10ad38ec05e|98ab58e|L5v02|ag
FILE|web/components/block-icons/snapchat.html|06562db932ac|98ab58e|L5v02|ag
FILE|web/components/block-icons/tiktok.html|0aca92f9ae13|98ab58e|L5v02|ag
FILE|web/components/block-icons/tumblr.html|74d583650845|98ab58e|L5v02|ag
FILE|web/components/block-icons/van.html|d57275d14cf3|98ab58e|L5v02|ag
FILE|web/components/block-icons/vimeo.html|8974de912e03|98ab58e|L5v02|ag
FILE|web/components/block-icons/wechat.html|ec7b15598176|98ab58e|L5v02|ag
FILE|web/components/block-icons/whatsapp.html|e1130694c87d|98ab58e|L5v02|ag
FILE|web/components/block-icons/x.html|877c025c8171|98ab58e|L5v02|ag
FILE|web/components/block-icons/youtube.html|476cc200b052|98ab58e|L5v02|ag
FILE|web/components/breadcrumb/breadcrumb.css|341deab097c9|98ab58e|L5v02|ag
FILE|web/components/breadcrumb/breadcrumb.html|4b5616bc1ec6|98ab58e|L5v02|ag
FILE|web/components/button.html|154c7654961b|98ab58e|L5v02|ag
FILE|web/components/carousel-autoplay/arrow-icon.css|527322bd9151|98ab58e|L5v02|ag
FILE|web/components/carousel-autoplay/arrow-icon.html|63caf55ddb1f|98ab58e|L5v02|ag
FILE|web/components/carousel-autoplay/glyph.css|067d65d376d4|98ab58e|L5v02|ag
FILE|web/components/carousel-autoplay/glyph.html|6f2117d22b17|98ab58e|L5v02|ag
FILE|web/components/carousel-indicator/capsule.css|c6c57c8764fa|98ab58e|L5v02|ag
FILE|web/components/carousel-indicator/capsule.html|8cd03d5a5405|98ab58e|L5v02|ag
FILE|web/components/carousel-indicator/dot.css|c886774f2865|98ab58e|L5v02|ag
FILE|web/components/carousel-indicator/dot.html|49b292165b5b|98ab58e|L5v02|ag
FILE|web/components/carousel-indicator/progress.css|7e43e220d333|98ab58e|L5v02|ag
FILE|web/components/carousel-indicator/progress.html|2d332d852133|98ab58e|L5v02|ag
FILE|web/components/cart/cart-bubble.html|452a64e6ee57|98ab58e|L5v02|ag
FILE|web/components/cart/cart-bubble.js|0e38fdb070c5|98ab58e|L5v02|ag
FILE|web/components/cart/cart-drawer.css|3d31a73f886c|98ab58e|L5v02|ag
FILE|web/components/cart/cart-drawer.html|ba90d8851fca|98ab58e|L5v02|ag
FILE|web/components/cart/cart-drawer.js|2751255e77d6|98ab58e|L5v02|ag
FILE|web/components/cart/cart-notification.css|a13955977237|98ab58e|L5v02|ag
FILE|web/components/cart/cart-notification.html|33bd269f558f|98ab58e|L5v02|ag
FILE|web/components/cart/cart-notification.js|00914ce9d330|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-amount.html|f972ced226ef|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-checkout.html|dfa90b98c9bd|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-coupon.html|2af303478938|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-coupon.js|a8611e388d1d|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-drawer-item.html|84322bd8f61b|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-empty.html|2f2a9fd55f6a|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-fixed-checkout.html|0c9160a84083|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-fixed-checkout.js|5376874fd9b6|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-item-product.html|5fab91bc3c7f|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-item-quantity.html|db60e4de9255|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-item-remove.js|a959e8888dc8|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-item-total.html|e8749d32069e|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-item-volume-pricing.html|b2bd22f52122|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-items.html|799a88687efc|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-notification-item.html|7b926cce4ee6|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-page-item.html|7e3f7bfa1bd1|98ab58e|L5v02|ag
FILE|web/components/cart/widgets/cart-taxes.html|71e91a0fc819|98ab58e|L5v02|ag
FILE|web/components/collection-scroll-restoration.html|91de9387c6cc|98ab58e|L5v02|ag
FILE|web/components/color_value.html|4dd4e3b6ac05|98ab58e|L5v02|ag
FILE|web/components/customers/footer.html|ec8d97ad4685|98ab58e|L5v02|ag
FILE|web/components/customers/message-bar.css|0f47d4b66ea8|98ab58e|L5v02|ag
FILE|web/components/customers/message-bar.html|3cb59be90a61|98ab58e|L5v02|ag
FILE|web/components/customers/navbar.css|8758458752f1|98ab58e|L5v02|ag
FILE|web/components/customers/navbar.html|b00f016dd539|98ab58e|L5v02|ag
FILE|web/components/customers/provisions.html|8ca84d8e8a7c|98ab58e|L5v02|ag
FILE|web/components/facets/digital-value.html|722bcb472865|98ab58e|L5v02|ag
FILE|web/components/facets/facets.css|9406e9cb0ffc|98ab58e|L5v02|ag
FILE|web/components/facets/facets.js|3405e12ab895|98ab58e|L5v02|ag
FILE|web/components/facets/filter.html|a90bc86c55a3|98ab58e|L5v02|ag
FILE|web/components/facets/form.html|ee8ca3df3794|98ab58e|L5v02|ag
FILE|web/components/facets/sorts.html|11a1c415b0df|98ab58e|L5v02|ag
FILE|web/components/icons/accordion-checkbox.html|913b2a227ae9|98ab58e|L5v02|ag
FILE|web/components/icons/apple-official.html|5706c86f4d2f|98ab58e|L5v02|ag
FILE|web/components/icons/apple.html|2db8c8ec6fd8|98ab58e|L5v02|ag
FILE|web/components/icons/arrow-circle.html|63d1b2870398|98ab58e|L5v02|ag
FILE|web/components/icons/arrow-down.html|bd1a0c90a62d|98ab58e|L5v02|ag
FILE|web/components/icons/arrow-hyphen.html|74b47a9fa3b7|98ab58e|L5v02|ag
FILE|web/components/icons/arrow-large.html|e18f89b8ddea|98ab58e|L5v02|ag
FILE|web/components/icons/arrow-right.html|0c38cb04d59e|98ab58e|L5v02|ag
FILE|web/components/icons/arrow-thin.html|33bbd7cf6a74|98ab58e|L5v02|ag
FILE|web/components/icons/arrow-transparent-right.html|7dc06a2d8a98|98ab58e|L5v02|ag
FILE|web/components/icons/arrow.html|7294da8c266e|98ab58e|L5v02|ag
FILE|web/components/icons/autoplay_pause.html|2c84109ad2df|98ab58e|L5v02|ag
FILE|web/components/icons/autoplay_play.html|a45e8ca27cc3|98ab58e|L5v02|ag
FILE|web/components/icons/bag.html|b6dfc7b656c7|98ab58e|L5v02|ag
FILE|web/components/icons/banana.html|afd04714a428|98ab58e|L5v02|ag
FILE|web/components/icons/bookmark.html|1e0f5bedbd15|98ab58e|L5v02|ag
FILE|web/components/icons/bottle.html|b49b726f9054|98ab58e|L5v02|ag
FILE|web/components/icons/box.html|b6b00a9ac587|98ab58e|L5v02|ag
FILE|web/components/icons/caret-right.html|f161d03c61dc|98ab58e|L5v02|ag
FILE|web/components/icons/carousel_autoplay_pause.html|d00f12c958f3|98ab58e|L5v02|ag
FILE|web/components/icons/carousel_autoplay_play.html|669a36fc2d90|98ab58e|L5v02|ag
FILE|web/components/icons/carrot.html|911c92236df6|98ab58e|L5v02|ag
FILE|web/components/icons/chat.html|5a5a460ccf74|98ab58e|L5v02|ag
FILE|web/components/icons/chat_bubble.html|f453ad00b4a0|98ab58e|L5v02|ag
FILE|web/components/icons/check.html|e8235528ea48|98ab58e|L5v02|ag
FILE|web/components/icons/checkbox-2.html|a1cf3ccc9ed2|98ab58e|L5v02|ag
FILE|web/components/icons/checkbox.html|89d7c8552353|98ab58e|L5v02|ag
FILE|web/components/icons/checkmark.html|2f9eaf32a5fa|98ab58e|L5v02|ag
FILE|web/components/icons/clipboard.html|2451d6ec24c7|98ab58e|L5v02|ag
FILE|web/components/icons/close.html|0cb7242b9a93|98ab58e|L5v02|ag
FILE|web/components/icons/correct.html|a7ccca556616|98ab58e|L5v02|ag
FILE|web/components/icons/credit-card.html|59cfb1663a89|98ab58e|L5v02|ag
FILE|web/components/icons/customer.html|afaf77482492|98ab58e|L5v02|ag
FILE|web/components/icons/dairy.html|5aa7b38c7048|98ab58e|L5v02|ag
FILE|web/components/icons/date.html|e02709280e09|98ab58e|L5v02|ag
FILE|web/components/icons/delete.html|52308a61b618|98ab58e|L5v02|ag
FILE|web/components/icons/delivery.html|c7a2bb0cbc40|98ab58e|L5v02|ag
FILE|web/components/icons/discount-simple.html|da96e863dca4|98ab58e|L5v02|ag
FILE|web/components/icons/discount.html|d6fda878cb9c|98ab58e|L5v02|ag
FILE|web/components/icons/dropdown.html|a8e2d590ef85|98ab58e|L5v02|ag
FILE|web/components/icons/earth.html|501b60d833e9|98ab58e|L5v02|ag
FILE|web/components/icons/edit.html|89e0eca90c13|98ab58e|L5v02|ag
FILE|web/components/icons/email.html|612d0bb0e07e|98ab58e|L5v02|ag
FILE|web/components/icons/error.html|47719758f788|98ab58e|L5v02|ag
FILE|web/components/icons/eye-close.html|f338ea2e5567|98ab58e|L5v02|ag
FILE|web/components/icons/eye-open.html|6f19715b5dd3|98ab58e|L5v02|ag
FILE|web/components/icons/facebook-fill.html|4979fb4cb99f|98ab58e|L5v02|ag
FILE|web/components/icons/facebook-header-fill.html|79a471ae1873|98ab58e|L5v02|ag
FILE|web/components/icons/facebook-header-line.html|7aed54ec79c5|98ab58e|L5v02|ag
FILE|web/components/icons/facebook-header-official.html|b3eb62aefac9|98ab58e|L5v02|ag
FILE|web/components/icons/facebook-line.html|a86acca89059|98ab58e|L5v02|ag
FILE|web/components/icons/facebook-official.html|7c405b7fc9b8|98ab58e|L5v02|ag
FILE|web/components/icons/facebook-pdp-line.html|f1b74bd56ba4|98ab58e|L5v02|ag
FILE|web/components/icons/faq.html|58738bb26c5c|98ab58e|L5v02|ag
FILE|web/components/icons/filter.html|3f66f9dda823|98ab58e|L5v02|ag
FILE|web/components/icons/gift.html|eb1011fd92c0|98ab58e|L5v02|ag
FILE|web/components/icons/globe.html|8c17e93e0272|98ab58e|L5v02|ag
FILE|web/components/icons/google-official.html|42b6d3577136|98ab58e|L5v02|ag
FILE|web/components/icons/instagram-fill.html|2c59fe2e6867|98ab58e|L5v02|ag
FILE|web/components/icons/instagram-header-fill.html|e26989206c17|98ab58e|L5v02|ag
FILE|web/components/icons/instagram-header-line.html|6afc942b5d43|98ab58e|L5v02|ag
FILE|web/components/icons/instagram-header-official.html|e210aef529c8|98ab58e|L5v02|ag
FILE|web/components/icons/instagram-line.html|a1535f75eb6e|98ab58e|L5v02|ag
FILE|web/components/icons/instagram-official.html|32be87caa855|98ab58e|L5v02|ag
FILE|web/components/icons/instagram-pdp-line.html|6920c9c7bcd6|98ab58e|L5v02|ag
FILE|web/components/icons/leaf.html|3f44e2448f31|98ab58e|L5v02|ag
FILE|web/components/icons/line-fill.html|bb110d92d90e|98ab58e|L5v02|ag
FILE|web/components/icons/line-header-fill.html|a96f513fdc67|98ab58e|L5v02|ag
FILE|web/components/icons/line-header-line.html|03436bca6beb|98ab58e|L5v02|ag
FILE|web/components/icons/line-header-official.html|13690639d08e|98ab58e|L5v02|ag
FILE|web/components/icons/line-line.html|803f548b7668|98ab58e|L5v02|ag
FILE|web/components/icons/line-official.html|5394a652ec4d|98ab58e|L5v02|ag
FILE|web/components/icons/line-pdp-line.html|6ba75d01e471|98ab58e|L5v02|ag
FILE|web/components/icons/linkedin-fill.html|45241b35af61|98ab58e|L5v02|ag
FILE|web/components/icons/linkedin-header-fill.html|c73c9c1b61db|98ab58e|L5v02|ag
FILE|web/components/icons/linkedin-header-line.html|ca4b4cd40006|98ab58e|L5v02|ag
FILE|web/components/icons/linkedin-header-official.html|9ac3219b2c1c|98ab58e|L5v02|ag
FILE|web/components/icons/linkedin-line.html|1bece69462b9|98ab58e|L5v02|ag
FILE|web/components/icons/linkedin-official.html|308570fb0091|98ab58e|L5v02|ag
FILE|web/components/icons/linkedin-pdp-line.html|47070cfcf35d|98ab58e|L5v02|ag
FILE|web/components/icons/loading-spinner.html|c3419fbddccf|98ab58e|L5v02|ag
FILE|web/components/icons/loading.html|ffe240d7fb7a|98ab58e|L5v02|ag
FILE|web/components/icons/location.html|c4a7651fef9a|98ab58e|L5v02|ag
FILE|web/components/icons/lock.html|ef5e5d8da4cb|98ab58e|L5v02|ag
FILE|web/components/icons/logistics.html|f45d06ed6dd8|98ab58e|L5v02|ag
FILE|web/components/icons/magnifiers.html|0202246c2b82|98ab58e|L5v02|ag
FILE|web/components/icons/map-pushpin.html|5073920fc5ef|98ab58e|L5v02|ag
FILE|web/components/icons/menu.html|e5b250182948|98ab58e|L5v02|ag
FILE|web/components/icons/minus-circle.html|f83c7749e3b5|98ab58e|L5v02|ag
FILE|web/components/icons/minus.html|777ee8a566c4|98ab58e|L5v02|ag
FILE|web/components/icons/mute.html|d1cea9114eb9|98ab58e|L5v02|ag
FILE|web/components/icons/one-column.html|6428b7d730f3|98ab58e|L5v02|ag
FILE|web/components/icons/package.html|bebca3bd353c|98ab58e|L5v02|ag
FILE|web/components/icons/page-arrow.html|1c736c550947|98ab58e|L5v02|ag
FILE|web/components/icons/pay.html|ec4b9d184069|98ab58e|L5v02|ag
FILE|web/components/icons/phone-2.html|c56d5cd4f442|98ab58e|L5v02|ag
FILE|web/components/icons/phone.html|b62890f4215b|98ab58e|L5v02|ag
FILE|web/components/icons/pinterest-fill.html|eb798729d3c8|98ab58e|L5v02|ag
FILE|web/components/icons/pinterest-header-fill.html|49a51632c7fc|98ab58e|L5v02|ag
FILE|web/components/icons/pinterest-header-line.html|871e5589fbfc|98ab58e|L5v02|ag
FILE|web/components/icons/pinterest-header-official.html|458b2d2ebd40|98ab58e|L5v02|ag
FILE|web/components/icons/pinterest-line.html|f6402bc7ef01|98ab58e|L5v02|ag
FILE|web/components/icons/pinterest-official.html|410ee26c6a7c|98ab58e|L5v02|ag
FILE|web/components/icons/pinterest-pdp-line.html|d33e0115826d|98ab58e|L5v02|ag
FILE|web/components/icons/plus.html|9af15f3eba26|98ab58e|L5v02|ag
FILE|web/components/icons/position.html|fe6b313138b0|98ab58e|L5v02|ag
FILE|web/components/icons/quick-add.html|ea457e3fc990|98ab58e|L5v02|ag
FILE|web/components/icons/search.html|98eb4ff1d6ef|98ab58e|L5v02|ag
FILE|web/components/icons/share.html|569238d5f849|98ab58e|L5v02|ag
FILE|web/components/icons/snapchat-fill.html|d9b856334532|98ab58e|L5v02|ag
FILE|web/components/icons/snapchat-header-fill.html|2a5237b40c27|98ab58e|L5v02|ag
FILE|web/components/icons/snapchat-header-line.html|a0b6d0df3798|98ab58e|L5v02|ag
FILE|web/components/icons/snapchat-header-official.html|68a37db24f35|98ab58e|L5v02|ag
FILE|web/components/icons/snapchat-line.html|368aba5d4ee0|98ab58e|L5v02|ag
FILE|web/components/icons/snapchat-official.html|75766d0a4fc0|98ab58e|L5v02|ag
FILE|web/components/icons/snapchat-pdp-line.html|7fc0cd26c151|98ab58e|L5v02|ag
FILE|web/components/icons/sort.html|dc9b86750705|98ab58e|L5v02|ag
FILE|web/components/icons/success.html|a3c5c6ebe137|98ab58e|L5v02|ag
FILE|web/components/icons/tel.html|b53a11c4cd13|98ab58e|L5v02|ag
FILE|web/components/icons/tiktok-fill.html|f24acedfefe2|98ab58e|L5v02|ag
FILE|web/components/icons/tiktok-header-fill.html|d4de7618a7b4|98ab58e|L5v02|ag
FILE|web/components/icons/tiktok-header-line.html|b95a695f04d3|98ab58e|L5v02|ag
FILE|web/components/icons/tiktok-header-official.html|270e187d1049|98ab58e|L5v02|ag
FILE|web/components/icons/tiktok-line.html|a6c2d58e6600|98ab58e|L5v02|ag
FILE|web/components/icons/tiktok-official.html|20638f827ec7|98ab58e|L5v02|ag
FILE|web/components/icons/tiktok-pdp-line.html|b573d163e549|98ab58e|L5v02|ag
FILE|web/components/icons/truck.html|dcf78112dfcc|98ab58e|L5v02|ag
FILE|web/components/icons/tumblr-fill.html|3d49a3727e1d|98ab58e|L5v02|ag
FILE|web/components/icons/tumblr-header-fill.html|c724e4213b08|98ab58e|L5v02|ag
FILE|web/components/icons/tumblr-header-line.html|87acce399236|98ab58e|L5v02|ag
FILE|web/components/icons/tumblr-header-official.html|699077244812|98ab58e|L5v02|ag
FILE|web/components/icons/tumblr-line.html|77d624632cb4|98ab58e|L5v02|ag
FILE|web/components/icons/tumblr-official.html|53df8877d5ff|98ab58e|L5v02|ag
FILE|web/components/icons/tumblr-pdp-line.html|7a9c115703a0|98ab58e|L5v02|ag
FILE|web/components/icons/twitter-fill.html|0c3a34ecaf85|98ab58e|L5v02|ag
FILE|web/components/icons/twitter-header-fill.html|16e13214990a|98ab58e|L5v02|ag
FILE|web/components/icons/twitter-header-line.html|bbb7c7ed2d78|98ab58e|L5v02|ag
FILE|web/components/icons/twitter-header-official.html|f5c8d455817f|98ab58e|L5v02|ag
FILE|web/components/icons/twitter-line.html|2e8ed994fc1b|98ab58e|L5v02|ag
FILE|web/components/icons/twitter-official.html|8ea27dd3330c|98ab58e|L5v02|ag
FILE|web/components/icons/twitter-pdp-line.html|408b2614ddbe|98ab58e|L5v02|ag
FILE|web/components/icons/two-columns.html|bacc070e1454|98ab58e|L5v02|ag
FILE|web/components/icons/user.html|f6044664a573|98ab58e|L5v02|ag
FILE|web/components/icons/video-play.html|ccb6d5135616|98ab58e|L5v02|ag
FILE|web/components/icons/vimeo-fill.html|32740037c410|98ab58e|L5v02|ag
FILE|web/components/icons/vimeo-header-fill.html|d8f3114b62b3|98ab58e|L5v02|ag
FILE|web/components/icons/vimeo-header-line.html|4007c692297e|98ab58e|L5v02|ag
FILE|web/components/icons/vimeo-header-official.html|ea96e7aaf16b|98ab58e|L5v02|ag
FILE|web/components/icons/vimeo-line.html|edff41c51670|98ab58e|L5v02|ag
FILE|web/components/icons/vimeo-official.html|90337c556a09|98ab58e|L5v02|ag
FILE|web/components/icons/vimeo-pdp-line.html|5db396cc0444|98ab58e|L5v02|ag
FILE|web/components/icons/warning-circle.html|7450f69cedb6|98ab58e|L5v02|ag
FILE|web/components/icons/warning.html|e8a284cc624f|98ab58e|L5v02|ag
FILE|web/components/icons/wechat.html|6eadcd5b779e|98ab58e|L5v02|ag
FILE|web/components/icons/whatsapp-fill.html|f57b0d0a97e1|98ab58e|L5v02|ag
FILE|web/components/icons/whatsapp-header-fill.html|129b3d334d98|98ab58e|L5v02|ag
FILE|web/components/icons/whatsapp-header-line.html|330495bd1c62|98ab58e|L5v02|ag
FILE|web/components/icons/whatsapp-header-official.html|be26289f9b54|98ab58e|L5v02|ag
FILE|web/components/icons/whatsapp-line.html|1aa2246d6147|98ab58e|L5v02|ag
FILE|web/components/icons/whatsapp-official.html|f1bfa17707c1|98ab58e|L5v02|ag
FILE|web/components/icons/whatsapp-pdp-line.html|2e795bead712|98ab58e|L5v02|ag
FILE|web/components/icons/youtube-fill.html|61f9d2ba743b|98ab58e|L5v02|ag
FILE|web/components/icons/youtube-header-fill.html|8e0c035e4fb8|98ab58e|L5v02|ag
FILE|web/components/icons/youtube-header-line.html|627a4401efe1|98ab58e|L5v02|ag
FILE|web/components/icons/youtube-header-official.html|6f8469877b6c|98ab58e|L5v02|ag
FILE|web/components/icons/youtube-line.html|d1cde0f8c4a9|98ab58e|L5v02|ag
FILE|web/components/icons/youtube-official.html|4d00ced0ed97|98ab58e|L5v02|ag
FILE|web/components/icons/youtube-pdp-line.html|0986b1081c4c|98ab58e|L5v02|ag
FILE|web/components/image.html|aac5a179fd93|98ab58e|L5v02|ag
FILE|web/components/input/input-email.html|339613964c0a|98ab58e|L5v02|ag
FILE|web/components/input/input-number.html|b14dae016f22|98ab58e|L5v02|ag
FILE|web/components/input/input-number.js|5d98bf636173|98ab58e|L5v02|ag
FILE|web/components/input/input-password.html|c18b5185fcb0|98ab58e|L5v02|ag
FILE|web/components/input/input-password.js|5aa3596ac6e6|98ab58e|L5v02|ag
FILE|web/components/input/input-phone.html|112207782ab9|98ab58e|L5v02|ag
FILE|web/components/input/input-phone.js|0e2fa9696875|98ab58e|L5v02|ag
FILE|web/components/input/input-verify-code.html|cf52dae1540b|98ab58e|L5v02|ag
FILE|web/components/input/input-verify-code.js|4902ab0409c3|98ab58e|L5v02|ag
FILE|web/components/media/video-media.css|fd9db4a3c4df|98ab58e|L5v02|ag
FILE|web/components/media/video-media.html|56b262ccd3e5|98ab58e|L5v02|ag
FILE|web/components/media/video-media.js|60d4ecb56681|98ab58e|L5v02|ag
FILE|web/components/meta-tags.html|6206f7bcd484|98ab58e|L5v02|ag
FILE|web/components/page-head.html|45148ccc8584|98ab58e|L5v02|ag
FILE|web/components/pagination/simple.css|fd811bea9f7b|98ab58e|L5v02|ag
FILE|web/components/pagination/simple.html|8bd22f9c9b7b|98ab58e|L5v02|ag
FILE|web/components/pagination/standard.css|3e4925c09a60|98ab58e|L5v02|ag
FILE|web/components/pagination/standard.html|234eb7ea2742|98ab58e|L5v02|ag
FILE|web/components/product/additional-icon.html|3f072103f1e1|98ab58e|L5v02|ag
FILE|web/components/product/breadcrumb-item.html|84cdff539581|98ab58e|L5v02|ag
FILE|web/components/product/buy-button.css|1afa2cccbad9|98ab58e|L5v02|ag
FILE|web/components/product/buy-button.html|f971bf282e10|98ab58e|L5v02|ag
FILE|web/components/product/buy-buttons.html|44a61fd66e1a|98ab58e|L5v02|ag
FILE|web/components/product/detail.css|3508c4a4335f|98ab58e|L5v02|ag
FILE|web/components/product/detail.html|737ca1277ab9|98ab58e|L5v02|ag
FILE|web/components/product/detail.js|032f1cb4db5f|98ab58e|L5v02|ag
FILE|web/components/product/expander.html|a3c1ac6bfeae|98ab58e|L5v02|ag
FILE|web/components/product/expander.js|d7293d456189|98ab58e|L5v02|ag
FILE|web/components/product/form.html|cce71eacb59b|98ab58e|L5v02|ag
FILE|web/components/product/media-gallery.js|99a75841ce92|98ab58e|L5v02|ag
FILE|web/components/product/media-hover-preview.js|2f7cb5cf79bc|98ab58e|L5v02|ag
FILE|web/components/product/media-item.html|328d479489d8|98ab58e|L5v02|ag
FILE|web/components/product/media-preview.html|5c86ba721849|98ab58e|L5v02|ag
FILE|web/components/product/media-preview.js|fbfde8c9d4c3|98ab58e|L5v02|ag
FILE|web/components/product/media.html|a90d0bb511a6|98ab58e|L5v02|ag
FILE|web/components/product/price.html|47bcadb2beb5|98ab58e|L5v02|ag
FILE|web/components/product/variant-data.html|b4298578002d|98ab58e|L5v02|ag
FILE|web/components/quick-add-modal/quick-add-modal.css|a58799af3078|98ab58e|L5v02|ag
FILE|web/components/quick-add-modal/quick-add-modal.html|539e24bad4a4|98ab58e|L5v02|ag
FILE|web/components/quick-add-modal/quick-add-modal.js|40a1ccd94776|98ab58e|L5v02|ag
FILE|web/components/script.html|811b8360472f|98ab58e|L5v02|ag
FILE|web/components/share-button/share-button.css|69ea50709c1c|98ab58e|L5v02|ag
FILE|web/components/share-button/share-button.html|0da6a7c183b5|98ab58e|L5v02|ag
FILE|web/components/share-button/share-button.js|8058d09a4666|98ab58e|L5v02|ag
FILE|web/components/social-media-icon/social-media-icon.html|284ccef3a2f8|98ab58e|L5v02|ag
FILE|web/components/social-media-share/social-media-share-item.html|5dd85e581031|98ab58e|L5v02|ag
FILE|web/components/social-media-share/social-media-share.css|132a1489c674|98ab58e|L5v02|ag
FILE|web/components/social-media-share/social-media-share.html|361530633748|98ab58e|L5v02|ag
FILE|web/components/social-medias.html|19668a418b41|98ab58e|L5v02|ag
FILE|web/components/stylesheet.html|ed94dedb6aac|98ab58e|L5v02|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.css|458a4006b52c|9d2b54a|L5v02|ag
FILE|web/components/sv-agent-slot-g0/sv-agent-slot-g0.html|f10cce62545d|673c834|L5v02|ag
FILE|web/components/sv-cart/sv-cart-drawer.html|b0869d0333a7|98ab58e|L5v02|ag
FILE|web/components/sv-cart/sv-cart-quick-select.html|dba3904c55e0|3c320f7|L5v02|ag
FILE|web/components/sv-dna-body.html|27e616f9e3f4|dc4054f|L5v02|ag
FILE|web/components/sv-dna-head.html|e73de2773cba|5d502f4|L5v02|ag
FILE|web/components/sv-driver/sv-driver-mto.css|06ea67fbc2df|9b58719|L5v02|ag
FILE|web/components/sv-driver/sv-driver-mto.html|2d4e33f0ae4c|9b58719|L5v02|ag
FILE|web/components/sv-driver/sv-seam-field-mount.html|cd1842135386|ff92068|L5v02|ag
FILE|web/components/sv-driver/sv-tagcard.html|f14a92485d54|564761f|L5v02|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.css|110926c1c373|9d2b54a|L5v02|ag
FILE|web/components/sv-promote-portal/sv-promote-portal.js|8cd5f631d5ca|9d2b54a|L5v02|ag
FILE|web/components/sv-root-portal/sv-root-portal.css|f10dd6dcef05|9d2b54a|L5v02|ag
FILE|web/components/sv-root-portal/sv-root-portal.js|8a7d748afe60|9d2b54a|L5v02|ag
FILE|web/components/sv-routine-fusion/sv-ddp-passport.html|b86a98829d74|ce70ebd|L5v02|ag
FILE|web/components/sv-routine-fusion/sv-fusion-controls.html|e7983835f0c9|bc4900c|L5v02|ag
FILE|web/components/sv-routine-fusion/sv-fusion-tray.html|c930e3d310dd|bc4900c|L5v02|ag
FILE|web/components/sv-routine-fusion/sv-what-arrives-drawer.html|bb28d701ef62|ce70ebd|L5v02|ag
FILE|web/components/sv-seam/sv-seam.css|b6d0ecf843f0|9d2b54a|L5v02|ag
FILE|web/components/sv-trust-kit/sv-global-faq.html|67e57b793da4|ce70ebd|L5v02|ag
FILE|web/components/sv-trust-kit/sv-global-social.html|b6e93bd20a14|ce70ebd|L5v02|ag
FILE|web/components/theme-css-var.html|457e356c88a2|98ab58e|L5v02|ag
FILE|web/components/tips-card/tips-card.css|baedf5921de1|98ab58e|L5v02|ag
FILE|web/components/tips-card/tips-card.html|7ff650dda670|98ab58e|L5v02|ag
FILE|web/i18n/ar.json|f7faa85c123a|98ab58e|L5v02|ag
FILE|web/i18n/bg.json|ba80b008b25d|98ab58e|L5v02|ag
FILE|web/i18n/cs.json|7648e1fa4b9c|98ab58e|L5v02|ag
FILE|web/i18n/da.json|c2cdb7d95e66|98ab58e|L5v02|ag
FILE|web/i18n/de.json|1fbfa36b429a|98ab58e|L5v02|ag
FILE|web/i18n/el.json|b655584c0688|98ab58e|L5v02|ag
FILE|web/i18n/en.json|e9f22b34b057|98ab58e|L5v02|ag
FILE|web/i18n/en.schema.json|87dadeff6110|dc4054f|L5v02|ag
FILE|web/i18n/es.json|7c661dee91a6|98ab58e|L5v02|ag
FILE|web/i18n/et.json|201bc287a10c|98ab58e|L5v02|ag
FILE|web/i18n/fi.json|1472e912d52e|98ab58e|L5v02|ag
FILE|web/i18n/fr.json|ee79fcf64635|98ab58e|L5v02|ag
FILE|web/i18n/hi.json|67c87ab93304|98ab58e|L5v02|ag
FILE|web/i18n/hr.json|36e444dc4621|98ab58e|L5v02|ag
FILE|web/i18n/hu.json|6885b3f9a771|98ab58e|L5v02|ag
FILE|web/i18n/id.json|90124c3a8586|98ab58e|L5v02|ag
FILE|web/i18n/id.schema.json|51438a767913|dc4054f|L5v02|ag
FILE|web/i18n/it.json|644485f744ee|98ab58e|L5v02|ag
FILE|web/i18n/ja.json|a8ddcb9ba4f8|98ab58e|L5v02|ag
FILE|web/i18n/ja.schema.json|d33c870c4696|dc4054f|L5v02|ag
FILE|web/i18n/ko.json|cf6b253fd302|98ab58e|L5v02|ag
FILE|web/i18n/lt.json|b0885df15da3|98ab58e|L5v02|ag
FILE|web/i18n/lv.json|0e399956ea59|98ab58e|L5v02|ag
FILE|web/i18n/ms.json|d7df648ca1c3|98ab58e|L5v02|ag
FILE|web/i18n/ms.schema.json|5e10d1929928|dc4054f|L5v02|ag
FILE|web/i18n/nb.json|552eb811a74d|98ab58e|L5v02|ag
FILE|web/i18n/nl.json|5c1ea3c3cd2b|98ab58e|L5v02|ag
FILE|web/i18n/pl.json|61dceb495227|98ab58e|L5v02|ag
FILE|web/i18n/pt-pt.json|ea0fde8e275e|98ab58e|L5v02|ag
FILE|web/i18n/pt.json|0980e1ef1708|98ab58e|L5v02|ag
FILE|web/i18n/ro.json|c7bfaf163d39|98ab58e|L5v02|ag
FILE|web/i18n/ru.json|6f29d60e4345|98ab58e|L5v02|ag
FILE|web/i18n/sk.json|ae7b5f5dd4bd|98ab58e|L5v02|ag
FILE|web/i18n/sl.json|c621198d7a4c|98ab58e|L5v02|ag
FILE|web/i18n/sv.json|ccaae6ac5c41|98ab58e|L5v02|ag
FILE|web/i18n/th.json|f870faf085e9|98ab58e|L5v02|ag
FILE|web/i18n/th.schema.json|18bedfbb48be|dc4054f|L5v02|ag
FILE|web/i18n/tr.json|1e014279cf2f|98ab58e|L5v02|ag
FILE|web/i18n/vi.json|29c707ccfb06|98ab58e|L5v02|ag
FILE|web/i18n/vi.schema.json|fcc41533270c|dc4054f|L5v02|ag
FILE|web/i18n/zh-hans-cn.json|e8853c92f138|98ab58e|L5v02|ag
FILE|web/i18n/zh-hans-cn.schema.json|cf5e3dd2f828|dc4054f|L5v02|ag
FILE|web/i18n/zh-hant-tw.json|d9ef11d275b7|98ab58e|L5v02|ag
FILE|web/i18n/zh-hant-tw.schema.json|131b862c2b0f|dc4054f|L5v02|ag
FILE|web/i18n/zh.json|66391bae333f|9d2b54a|L5v02|ag
FILE|web/layout/gift_card.html|65aff3993ba5|98ab58e|L5v02|ag
FILE|web/layout/password.html|424f64a1cc79|98ab58e|L5v02|ag
FILE|web/layout/proofing.html|7de0b07e2c09|98ab58e|L5v02|ag
FILE|web/layout/theme.html|2901768e9e10|98ab58e|L5v02|ag
FILE|web/public/base/index.css|c0312bdea3d5|98ab58e|L5v02|ag
FILE|web/public/base/index.js|19264c0248d5|98ab58e|L5v02|ag
FILE|web/public/base/theme-editor.js|c44b947d9d81|98ab58e|L5v02|ag
FILE|web/public/bundle-mproto-cold/SV_MPROTO_P1_05R_cold_p2.webp|cd0ad519194d|bc4900c|L5v02|ag
FILE|web/public/bundle-mproto-cold/SV_MPROTO_P2_04R_cold_p2.webp|1eeb14b9897c|bc4900c|L5v02|ag
FILE|web/public/bundle-mproto-cold/SV_MPROTO_P2_08R_cold_p2.webp|b4b1309f7f1a|bc4900c|L5v02|ag
FILE|web/public/bundle-mproto-cold/SV_MPROTO_P3_09R_cold_p2.webp|bccdd30c5215|bc4900c|L5v02|ag
FILE|web/public/bundle-mproto-cold/SV_MPROTO_P4_01_cold_p2.webp|f3b4ebb173ea|bc4900c|L5v02|ag
FILE|web/public/bundle-mproto-cold/SV_MPROTO_P5_02R_cold_p2.webp|f26fa03577c4|bc4900c|L5v02|ag
FILE|web/public/bundle-mproto-cold/SV_MPROTO_P5_03R_cold_p2.webp|7198d52f8cbf|bc4900c|L5v02|ag
FILE|web/public/cart/base-items.js|cd41d6fda342|98ab58e|L5v02|ag
FILE|web/public/components/address-cascade/index.css|19e747b10217|98ab58e|L5v02|ag
FILE|web/public/components/address-cascade/index.js|5166fa61330b|98ab58e|L5v02|ag
FILE|web/public/components/carousel/index.css|ef5e0be5af3f|98ab58e|L5v02|ag
FILE|web/public/components/carousel/index.js|bbe2a61cb5d7|98ab58e|L5v02|ag
FILE|web/public/components/checkbox-group/index.js|f74c8db5a522|98ab58e|L5v02|ag
FILE|web/public/components/collapse/index.js|f565d3ebbc72|98ab58e|L5v02|ag
FILE|web/public/components/dialog/index.css|2778cdb5720c|98ab58e|L5v02|ag
FILE|web/public/components/dialog/index.js|de61ad4351a4|98ab58e|L5v02|ag
FILE|web/public/components/modal/index.css|108ce88654e9|98ab58e|L5v02|ag
FILE|web/public/components/modal/index.js|75fdeb6840b6|98ab58e|L5v02|ag
FILE|web/public/components/parallax/index.css|37f206430541|98ab58e|L5v02|ag
FILE|web/public/components/parallax/index.js|1ed8fb1402d6|98ab58e|L5v02|ag
FILE|web/public/components/popover/index.css|477269dec0c8|98ab58e|L5v02|ag
FILE|web/public/components/popover/index.js|5add83d8a9d6|98ab58e|L5v02|ag
FILE|web/public/components/select/index.css|a6964831dd5f|98ab58e|L5v02|ag
FILE|web/public/components/select/index.js|60c46db32f0a|98ab58e|L5v02|ag
FILE|web/public/customers/base-form.js|c18b81bbbab6|98ab58e|L5v02|ag
FILE|web/public/customers/base.css|9d3b88fa8d7f|98ab58e|L5v02|ag
FILE|web/public/customers/base.js|5602e720651c|98ab58e|L5v02|ag
FILE|web/public/gift-card/index.css|0bfbc94f5fba|98ab58e|L5v02|ag
FILE|web/public/images/color-swatch-default.png|8e7798abbcf1|98ab58e|L5v02|ag
FILE|web/public/images/image-floating-icon.png|b0b762811248|98ab58e|L5v02|ag
FILE|web/public/images/image-password-login.png|4c65e3873f8b|98ab58e|L5v02|ag
FILE|web/public/images/image-store-close.png|36531a3b49cf|98ab58e|L5v02|ag
FILE|web/public/product/form.js|8c34d11418cb|98ab58e|L5v02|ag
FILE|web/public/product/sticky-position.js|97a70bb1c01d|98ab58e|L5v02|ag
FILE|web/public/product/volume-pricing.css|f7e1910d4b42|98ab58e|L5v02|ag
FILE|web/public/product/volume-pricing.js|89ac70e3a295|98ab58e|L5v02|ag
FILE|web/public/sv-bundle-pages/bundle-child-cold.css|7ee226aabd25|98ab58e|L5v02|ag
FILE|web/public/sv-bundle-pages/bundle-child-cold.js|8fd1ce883198|cd1da11|L5v02|ag
FILE|web/public/sv-bundle-pages/bundle-child-hot.css|aa2f9427b7fa|98ab58e|L5v02|ag
FILE|web/public/sv-bundle-pages/bundle-child-hot.js|12e44afbff0c|cd1da11|L5v02|ag
FILE|web/public/sv-bundle-pages/bundle-mother.css|c2e3ede4ab25|cd1da11|L5v02|ag
FILE|web/public/sv-bundle-pages/bundle-mother.js|e8236d88a6fc|cd1da11|L5v02|ag
FILE|web/public/sv-bundle-pages/bundle-statement.css|2434a7d25304|98ab58e|L5v02|ag
FILE|web/public/sv-bundle/BundleDriver.js|1e11d6e9ae0b|cd1da11|L5v02|ag
FILE|web/public/sv-bundle/BundleScene3D.js|61e8f633036e|cd1da11|L5v02|ag
FILE|web/public/sv-bundle/PromoteController.js|8ecc85d4c382|9d2b54a|L5v02|ag
FILE|web/public/sv-bundle/bayAutoMountAdapter.js|581dff3b0d0c|cd1da11|L5v02|ag
FILE|web/public/sv-bundle/glbMount.js|91dbdc70da7e|cd1da11|L5v02|ag
FILE|web/public/sv-bundle/motherRig.js|4552e7237e8d|cd1da11|L5v02|ag
FILE|web/public/sv-cart/sv-cart.css|e1775fb05945|98ab58e|L5v02|ag
FILE|web/public/sv-cart/sv-cart.js|d8e644437c6f|ce70ebd|L5v02|ag
FILE|web/public/sv-dna/dna.css|8cb6933c49a4|9d2b54a|L5v02|ag
FILE|web/public/sv-dna/dna.primitives.css|af8d98a5020e|564761f|L5v02|ag
FILE|web/public/sv-dna/dna.runtime.js|8060ff73b625|9b58719|L5v02|ag
FILE|web/public/sv-dna/dna.tokens.css|35ebf5239039|5d502f4|L5v02|ag
FILE|web/public/sv-dna/sv-core.js|aa323555ada1|5d502f4|L5v02|ag
FILE|web/public/sv-dna/sv-tagcard.css|9a349c8cbade|564761f|L5v02|ag
FILE|web/public/sv-dna/sv-tagcard.js|232291264177|564761f|L5v02|ag
FILE|web/public/sv-driver/MtoGlobalDriver.js|4e99108a4754|ff92068|L5v02|ag
FILE|web/public/sv-driver/SVDriver.js|a86566524f80|bc4900c|L5v02|ag
FILE|web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js|e71418e8cca6|5d502f4|L5v02|ag
FILE|web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json|1367c8fcecfe|bc4900c|L5v02|ag
FILE|web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json|172abdee4581|5d502f4|L5v02|ag
FILE|web/public/sv-driver/catalog-adapter/schema.v1.json|1ab13eed22a1|5d502f4|L5v02|ag
FILE|web/public/sv-driver/fx/REGISTRY.json|70a50675156d|5d502f4|L5v02|ag
FILE|web/public/sv-driver/fx/model/profiles/bundle-tray-b.json|d8141e135b11|bc4900c|L5v02|ag
FILE|web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json|37b6c1440661|5d502f4|L5v02|ag
FILE|web/public/sv-driver/fx/model/sv-fx-model.js|cbbcaf503e8b|5d502f4|L5v02|ag
FILE|web/public/sv-driver/fx/model/sv-sfx3-runtime.js|b63dab62c3e4|5d502f4|L5v02|ag
FILE|web/public/sv-driver/sv-driver-hub.js|9c688b5f82bc|5d502f4|L5v02|ag
FILE|web/public/sv-driver/sv-driver-studio.js|ea18a42dbc5f|9b58719|L5v02|ag
FILE|web/public/sv-driver/sv-driver.css|4ab93cac6299|5d502f4|L5v02|ag
FILE|web/public/sv-driver/sv-glb-stage.bundle.js|b24f452bf564|5d502f4|L5v02|ag
FILE|web/public/sv-driver/sv-glb-stage.js|cd34d4d5abe8|5d502f4|L5v02|ag
FILE|web/public/sv-driver/sv-motion.css|11447a717c16|98ab58e|L5v02|ag
FILE|web/public/sv-driver/sv-seam-field.css|5d0068be23c9|673c834|L5v02|ag
FILE|web/public/sv-driver/sv-seam-field.js|39dcc107eb04|ce70ebd|L5v02|ag
FILE|web/public/sv-header/sv-header.css|78da16940a62|98ab58e|L5v02|ag
FILE|web/public/sv-header/sv-header.js|68495b388580|30ac649|L5v02|ag
FILE|web/public/sv-header/sv-logo-wordmark.svg|d6dbf130b208|9d2b54a|L5v02|ag
FILE|web/public/sv-header/sv-scene-card-thumb.webp|8e2adc8be8af|9d2b54a|L5v02|ag
FILE|web/public/sv-header/sv-season-icon.svg|48f4eadf6493|9d2b54a|L5v02|ag
FILE|web/public/sv-header/sv-ui-icons.svg|2261c7a72861|9d2b54a|L5v02|ag
FILE|web/public/sv-hero-bridge/sv-hero-bridge.css|1aa493104100|3baf736|L5v02|ag
FILE|web/public/sv-hero-bridge/sv-hero-bridge.js|85d41892c9b2|3baf736|L5v02|ag
FILE|web/public/sv-home-core-showcase/sv-home-core-showcase.css|5c7ad484c302|9f8d05b|L5v02|ag
FILE|web/public/sv-home-core-showcase/sv-home-core-showcase.js|f3ab8742e6b9|30ac649|L5v02|ag
FILE|web/public/sv-model/mto.js|387fee2d04e1|5d502f4|L5v02|ag
FILE|web/public/sv-model/mto/cold/SV_MTO_COLD_CABINET_v02.webp|3120d042f496|5d502f4|L5v02|ag
FILE|web/public/sv-model/mto/cold/SV_MTO_COLD_CONSOLE_v02.webp|d5e873fdcfe7|5d502f4|L5v02|ag
FILE|web/public/sv-model/mto/cold/SV_MTO_COLD_P504_v02.webp|4b8cfd753951|5d502f4|L5v02|ag
FILE|web/public/sv-model/mto/cold/SV_MTO_COLD_P505_v02.webp|81a06955ad89|5d502f4|L5v02|ag
FILE|web/public/sv-model/mto/cold/SV_MTO_COLD_P508_v02.webp|f0803feb5a4f|5d502f4|L5v02|ag
FILE|web/public/sv-model/mto/cold/SV_MTO_COLD_PROXY_v02.webp|a80f9c1b84fe|5d502f4|L5v02|ag
FILE|web/public/sv-model/mto/cold/SV_MTO_COLD_STAGE_v02.webp|238c3d7bbdb4|5d502f4|L5v02|ag
FILE|web/public/sv-model/mto/smartModelMtoG0Contract.js|aff9e725f511|9b58719|L5v02|ag
FILE|web/public/sv-model/mto/sv-mto-template-refinement.css|e5bc3427f4cc|9b58719|L5v02|ag
FILE|web/public/sv-mto-showcase/SV_CHILD_COLD_MTO_V1C_01.webp|090b68d097d3|98ab58e|L5v02|ag
FILE|web/public/sv-mto-showcase/SV_CHILD_COLD_MTO_V1C_02.webp|28a35475f4f5|98ab58e|L5v02|ag
FILE|web/public/sv-mto-showcase/SV_CHILD_COLD_MTO_V1C_03.webp|7fb76e465bce|98ab58e|L5v02|ag
FILE|web/public/sv-mto-showcase/SV_CHILD_COLD_MTO_V1C_04.webp|2f404ba79237|98ab58e|L5v02|ag
FILE|web/public/sv-mto-showcase/sv-mto-showcase.css|8a250929a2fd|98ab58e|L5v02|ag
FILE|web/public/sv-routine-fusion/sv-ddp-passport.js|51921f7edc48|ce70ebd|L5v02|ag
FILE|web/public/sv-routine-fusion/sv-fusion-controls.js|dace8b92decd|bc4900c|L5v02|ag
FILE|web/public/sv-routine-fusion/sv-fusion-tray.js|cdbc57b731c1|bc4900c|L5v02|ag
FILE|web/public/sv-routine-fusion/sv-routine-draft.js|84cdcab215b0|bc4900c|L5v02|ag
FILE|web/public/sv-routine-fusion/sv-routine-fusion.css|72a1dab02c51|bc4900c|L5v02|ag
FILE|web/public/sv-routine-fusion/sv-what-arrives.js|87127de915cc|bc4900c|L5v02|ag
FILE|web/public/sv-scene-posters/choco-poster.png|f04aee0b2105|882d04b|L5v02|ag
FILE|web/public/sv-scene-posters/tumbler-poster.png|d76a124019e9|3baf736|L5v02|ag
FILE|web/public/sv-trust-kit/sv-trust-kit.css|69fa3eba810f|ce70ebd|L5v02|ag
FILE|web/public/sv-trust-kit/sv-trust-kit.js|61cb66724133|ce70ebd|L5v02|ag
FILE|web/public/sv-vendor/three/build/three.core.js|613e370f7663|9d2b54a|L5v02|ag
FILE|web/public/sv-vendor/three/build/three.module.js|104f56145899|9d2b54a|L5v02|ag
FILE|web/public/sv-vendor/three/examples/jsm/libs/draco/gltf/draco_decoder.js|8625489da79a|1e8c918|L5v02|ag
FILE|web/public/sv-vendor/three/examples/jsm/libs/draco/gltf/draco_decoder.wasm|a680d927bed9|1e8c918|L5v02|ag
FILE|web/public/sv-vendor/three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js|8bb2952d2ba7|1e8c918|L5v02|ag
FILE|web/public/sv-vendor/three/examples/jsm/loaders/DRACOLoader.js|edefb0d52a5c|1e8c918|L5v02|ag
FILE|web/public/sv-vendor/three/examples/jsm/loaders/GLTFLoader.js|532ac726e120|9d2b54a|L5v02|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/BufferGeometryUtils.js|7bda2a8ba836|9d2b54a|L5v02|ag
FILE|web/public/sv-vendor/three/examples/jsm/utils/SkeletonUtils.js|b1632a703206|9d2b54a|L5v02|ag
FILE|web/public/sv-vendor/three/package.json|87f2c99a8718|9d2b54a|L5v02|ag
FILE|web/sections/footer-group.json|7b39629a3e19|98ab58e|L5v02|ag
FILE|web/sections/header-group.json|31018bad0f2b|98ab58e|L5v02|ag
FILE|web/templates/gift_card.html|c7eac6086503|98ab58e|L5v02|ag
FILE|web/templates/policy.html|ba08d9b77d19|98ab58e|L5v02|ag
FILE|web/templates/proofing.html|2f2271dc9276|98ab58e|L5v02|ag
FILE|web/theme.config.json|958196ef9fb1|dc4054f|L5v02|ag
FILE|web/theme.schema.json|0ef86a00b16d|dc4054f|L5v02|ag
FILE|workers/README.md|bf0b4b12515e|feaccea|L5v02|ag
FILE|workers/REGISTRY.md|ecdc9d7e5c6a|dc4054f|L5v02|ag
FILE|workers/bundle/CHANGELOG.md|2e003715c43d|6defc42|L5v02|ag
FILE|workers/bundle/CONTRACT.md|7f11480a7839|6defc42|L5v02|ag
FILE|workers/bundle/DEPLOY.md|fc7f635ab868|6defc42|L5v02|ag
FILE|workers/bundle/README.md|ff33479b0dca|dc4054f|L5v02|ag
FILE|workers/bundle/migrations/0001_init_bundle_v02.sql|bbd516798676|dc4054f|L5v02|ag
FILE|workers/bundle/migrations/0002_seed_bundle_rules_v02.sql|d22d9e2be11a|dc4054f|L5v02|ag
FILE|workers/bundle/migrations/0003_bundle_discount_autosync.sql|888fc09269fd|-|L5v02|ag
FILE|workers/bundle/migrations/console/0001_init_bundle_v02.console.sql|b03156e188d7|dc4054f|L5v02|ag
FILE|workers/bundle/migrations/console/0002_seed_bundle_rules_v02.console.sql|cbd163fecd81|dc4054f|L5v02|ag
FILE|workers/bundle/migrations/console/0003_bundle_discount_autosync.console.sql|5b90eedd2201|-|L5v02|ag
FILE|workers/bundle/src/engine/discountSync.js|0e36a9233857|-|L5v02|ag
FILE|workers/bundle/src/engine/evaluator.js|be7c604960e6|6defc42|L5v02|ag
FILE|workers/bundle/src/index.js|9d4025122bb3|4420612|L5v02|ag
FILE|workers/bundle/src/ports/catalogPort.js|e17025931081|dc4054f|L5v02|ag
FILE|workers/bundle/src/ports/promotionPort.ts|a3f65a2fefa1|5dd4143|L5v02|ag
FILE|workers/bundle/src/ports/shippingPort.js|9f0e730e7a5b|6defc42|L5v02|ag
FILE|workers/bundle/tests/sandbox_discount_autosync_r03.mjs|3ce7def1463f|-|L5v02|ag
FILE|workers/bundle/tests/sandbox_v_wk_01_12.mjs|ddf2652967c7|6defc42|L5v02|ag
FILE|workers/bundle/wrangler.toml|91e8e00bd3cf|dc4054f|L5v02|ag
FILE|workers/catalog/CHANGELOG.md|67cbf4f7473c|6defc42|L5v02|ag
FILE|workers/catalog/CONTRACT.md|d9b7dd104455|dc4054f|L5v02|ag
FILE|workers/catalog/DEPLOY.md|fdbb013e9acf|6defc42|L5v02|ag
FILE|workers/catalog/README.md|905d629468f0|dc4054f|L5v02|ag
FILE|workers/catalog/migrations/0001_init_catalog.sql|309dff3df0fb|dc4054f|L5v02|ag
FILE|workers/catalog/migrations/0002_seed_catalog_v1.sql|4f1402345f35|6defc42|L5v02|ag
FILE|workers/catalog/migrations/0003_catalog_discount_metafields.sql|2db86a8c5116|-|L5v02|ag
FILE|workers/catalog/migrations/console/0001_init_catalog.console.sql|e30045238e22|dc4054f|L5v02|ag
FILE|workers/catalog/migrations/console/0002_seed_catalog_v1.console.sql|b8696e8c79a1|6defc42|L5v02|ag
FILE|workers/catalog/migrations/console/0003_catalog_discount_metafields.console.sql|b16d7abd7121|-|L5v02|ag
FILE|workers/catalog/src/index.js|5daee5cc7743|4420612|L5v02|ag
FILE|workers/catalog/src/queries.js|3b9db62a8d9c|dc4054f|L5v02|ag
FILE|workers/catalog/src/sanitizer.js|5b29df75b130|dc4054f|L5v02|ag
FILE|workers/catalog/src/shoplineSync.js|f756c713fe9e|4420612|L5v02|ag
FILE|workers/catalog/tests/catalog_unit.mjs|6c4186cc03fb|dc4054f|L5v02|ag
FILE|workers/catalog/wrangler.toml|a810de7ff769|dc4054f|L5v02|ag
FILE|workers/market-festival/BRIEF.md|4cfa24096200|feaccea|L5v02|ag
FILE|workers/market-festival/src/index.js|eafb48e6490e|feaccea|L5v02|ag
FILE|workers/mto-status/MAINTENANCE.md|74fd9d85e5f1|feaccea|L5v02|ag
FILE|workers/mto-status/src/index.js|e3de1a1fd3dc|feaccea|L5v02|ag
FILE|workers/promotion/BRIEF.md|18ff8297ed62|feaccea|L5v02|ag
FILE|workers/promotion/src/index.js|66bc5e29c89f|feaccea|L5v02|ag
FILE|workers/shipping-intelligence/src/index.js|a4cd4208bfde|feaccea|L5v02|ag
<!-- /FILES -->

## 3. 变更记录
<!-- CHANGES -->
CHG|2026-12-02 11:39|ag/bundle-B-L5v02|L5@v02|M:web/components/sv-dna-body.html M:web/components/sv-routine-fusion/sv-fusion-controls.html M:web/components/sv-routine-fusion/sv-fusion-tray.html A:web/public/bundle-mproto-cold/SV_MPROTO_P1_05R_cold_p2.webp A:web/public/bundle-mproto-cold/SV_MPROTO_P2_04R_cold_p2.webp A:web/public/bundle-mproto-cold/SV_MPROTO_P2_08R_cold_p2.webp A:web/public/bundle-mproto-cold/SV_MPROTO_P3_09R_cold_p2.webp A:web/public/bundle-mproto-cold/SV_MPROTO_P4_01_cold_p2.webp A:web/public/bundle-mproto-cold/SV_MPROTO_P5_02R_cold_p2.webp A:web/public/bundle-mproto-cold/SV_MPROTO_P5_03R_cold_p2.webp M:web/public/sv-driver/SVDriver.js A:web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js A:web/public/sv-driver/catalog-adapter/catalog-bundle-seed.v1.json A:web/public/sv-driver/catalog-adapter/schema.v1.json A:web/public/sv-driver/fx/REGISTRY.json A:web/public/sv-driver/fx/model/profiles/bundle-tray-b.json A:web/public/sv-driver/fx/model/sv-fx-model.js M:web/public/sv-driver/sv-driver-hub.js M:web/public/sv-driver/sv-glb-stage.bundle.js M:web/public/sv-driver/sv-glb-stage.js M:web/public/sv-routine-fusion/sv-fusion-controls.js M:web/public/sv-routine-fusion/sv-fusion-tray.js M:web/public/sv-routine-fusion/sv-routine-draft.js M:web/public/sv-routine-fusion/sv-routine-fusion.css M:web/public/sv-routine-fusion/sv-what-arrives.js
CHG|2026-12-02 12:49|ag/mto-A-L5v02|L5@v02.1|M:web/components/sv-dna-body.html M:web/components/sv-dna-head.html M:web/i18n/en.schema.json M:web/i18n/id.schema.json M:web/i18n/ja.schema.json M:web/i18n/ms.schema.json M:web/i18n/th.schema.json M:web/i18n/vi.schema.json M:web/i18n/zh-hans-cn.schema.json M:web/i18n/zh-hant-tw.schema.json M:web/public/sv-dna/dna.tokens.css M:web/public/sv-dna/sv-core.js M:web/public/sv-driver/catalog-adapter/CatalogFeedAdapter.js A:web/public/sv-driver/catalog-adapter/catalog-mto-seed.v1.json M:web/public/sv-driver/catalog-adapter/schema.v1.json M:web/public/sv-driver/fx/REGISTRY.json A:web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json M:web/public/sv-driver/fx/model/sv-fx-model.js M:web/public/sv-driver/sv-driver-hub.js M:web/public/sv-driver/sv-driver.css M:web/public/sv-driver/sv-glb-stage.bundle.js M:web/public/sv-driver/sv-glb-stage.js A:web/public/sv-model/mto.js A:web/public/sv-model/mto/cold/SV_MTO_COLD_CABINET_v02.webp A:web/public/sv-model/mto/cold/SV_MTO_COLD_CONSOLE_v02.webp A:web/public/sv-model/mto/cold/SV_MTO_COLD_P504_v02.webp A:web/public/sv-model/mto/cold/SV_MTO_COLD_P505_v02.webp A:web/public/sv-model/mto/cold/SV_MTO_COLD_P508_v02.webp A:web/public/sv-model/mto/cold/SV_MTO_COLD_PROXY_v02.webp A:web/public/sv-model/mto/cold/SV_MTO_COLD_STAGE_v02.webp
CHG|2026-12-02 14:09|ag/workers-catalog-bundle-v02|L5v02|M:contracts/ENDPOINTS.md M:web/components/sv-dna-body.html M:web/i18n/en.schema.json M:web/i18n/id.schema.json M:web/i18n/ja.schema.json M:web/i18n/ms.schema.json M:web/i18n/th.schema.json M:web/i18n/vi.schema.json M:web/i18n/zh-hans-cn.schema.json M:web/i18n/zh-hant-tw.schema.json M:web/theme.config.json M:web/theme.schema.json M:workers/REGISTRY.md M:workers/bundle/src/index.js
CHG|2026-12-03 01:28|ag/workers-catalog-bundle-v02|L5v02|M:contracts/ENDPOINTS.md M:web/components/sv-dna-body.html M:web/i18n/en.schema.json M:web/i18n/id.schema.json M:web/i18n/ja.schema.json M:web/i18n/ms.schema.json M:web/i18n/th.schema.json M:web/i18n/vi.schema.json M:web/i18n/zh-hans-cn.schema.json M:web/i18n/zh-hant-tw.schema.json M:web/theme.config.json M:web/theme.schema.json M:workers/REGISTRY.md A:workers/bundle/CHANGELOG.md A:workers/bundle/CONTRACT.md A:workers/bundle/DEPLOY.md A:workers/bundle/README.md A:workers/bundle/migrations/0001_init_bundle_v02.sql A:workers/bundle/migrations/0002_seed_bundle_rules_v02.sql A:workers/bundle/migrations/console/0001_init_bundle_v02.console.sql A:workers/bundle/migrations/console/0002_seed_bundle_rules_v02.console.sql A:workers/bundle/src/engine/evaluator.js M:workers/bundle/src/index.js A:workers/bundle/src/ports/catalogPort.js A:workers/bundle/src/ports/promotionPort.ts A:workers/bundle/src/ports/shippingPort.js A:workers/bundle/tests/sandbox_v_wk_01_12.mjs A:workers/bundle/wrangler.toml A:workers/catalog/CHANGELOG.md A:workers/catalog/CONTRACT.md A:workers/catalog/DEPLOY.md A:workers/catalog/README.md A:workers/catalog/migrations/0001_init_catalog.sql A:workers/catalog/migrations/0002_seed_catalog_v1.sql A:workers/catalog/migrations/console/0001_init_catalog.console.sql A:workers/catalog/migrations/console/0002_seed_catalog_v1.console.sql A:workers/catalog/src/index.js A:workers/catalog/src/queries.js A:workers/catalog/src/sanitizer.js A:workers/catalog/src/shoplineSync.js A:workers/catalog/tests/catalog_unit.mjs A:workers/catalog/wrangler.toml
CHG|2026-12-03 07:52|ag/bundle-discount-autosync-v01|L5v02|M:contracts/ENDPOINTS.md M:workers/REGISTRY.md M:workers/bundle/CHANGELOG.md M:workers/bundle/CONTRACT.md M:workers/bundle/DEPLOY.md M:workers/bundle/src/engine/evaluator.js M:workers/bundle/src/index.js M:workers/bundle/src/ports/catalogPort.js M:workers/bundle/wrangler.toml M:workers/catalog/CHANGELOG.md M:workers/catalog/CONTRACT.md M:workers/catalog/DEPLOY.md M:workers/catalog/src/index.js M:workers/catalog/src/queries.js M:workers/catalog/src/shoplineSync.js M:workers/catalog/wrangler.toml
<!-- /CHANGES -->

## 4. 拉取记录
<!-- PULLS -->
PULL|ag/mto-A-L5v02|f42e910c46|2026-12-02 12:35|重叠11个文件
PULL|ag/workers-catalog-bundle-v02|3c6c934eb5|2026-12-02 13:52|重叠9个文件
PULL|ag/workers-catalog-bundle-v02|ad0c26bd46|2026-12-03 01:28|无重叠
PULL|ag/bundle-discount-autosync-v01|4420612280|2026-12-03 07:52|重叠30个文件
PULL|ag/workers-3w-privilege-align-v03|bc83117392|2026-12-03 10:30|重叠21个文件
<!-- /PULLS -->

## 5. 依赖其他模板内部组件（DEP|被依赖模板|路径|被依赖方基线SHA|时间）
<!-- DEPS -->
<!-- /DEPS -->

## 6. 已保留的源实现（SRC|批次|分支|路径|修改前基线SHA|KEPT/HOLD；仅全局/驱动层）
<!-- SOURCES -->
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|contracts/ENDPOINTS.md|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/components/sv-dna-body.html|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/en.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/id.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/ja.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/ms.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/th.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/vi.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/zh-hans-cn.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/zh-hant-tw.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/theme.config.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/theme.schema.json|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|workers/REGISTRY.md|3c6c934eb5|KEPT
SRC|20261202-140906_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|workers/bundle/src/index.js|3c6c934eb5|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|contracts/ENDPOINTS.md|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/components/sv-dna-body.html|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/en.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/id.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/ja.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/ms.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/th.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/vi.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/zh-hans-cn.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/i18n/zh-hant-tw.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/theme.config.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|web/theme.schema.json|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|workers/REGISTRY.md|ad0c26bd46|KEPT
SRC|20261203-012809_ag-workers-catalog-bundle-v02|ag/workers-catalog-bundle-v02|workers/bundle/src/index.js|ad0c26bd46|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|contracts/ENDPOINTS.md|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/REGISTRY.md|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/bundle/CHANGELOG.md|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/bundle/CONTRACT.md|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/bundle/DEPLOY.md|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/bundle/src/engine/evaluator.js|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/bundle/src/index.js|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/bundle/src/ports/catalogPort.js|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/bundle/wrangler.toml|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/catalog/CHANGELOG.md|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/catalog/CONTRACT.md|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/catalog/DEPLOY.md|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/catalog/src/index.js|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/catalog/src/queries.js|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/catalog/src/shoplineSync.js|4420612280|KEPT
SRC|20261203-075223_ag-bundle-discount-autosync-v01|ag/bundle-discount-autosync-v01|workers/catalog/wrangler.toml|4420612280|KEPT
<!-- /SOURCES -->

## 7. 异常与人工备注
