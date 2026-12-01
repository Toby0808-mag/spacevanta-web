defineModule('theme-product-card', () => {
    class ProductCard extends BaseElement {
        #variantPickerElements;
        #quantityInputElements;
        #buyFormElements;
        #quickAddModals;
        #topLayerElement;
        #layerElements;
        #layerImageWrapperElement;
        #isSyncing = false;
        #requestId = 0;
        #variantAddedListener = null;
        get loading() {
            return this.#buyFormElements?.[0]?.loading || false;
        }
        set loading(force) {
            if (this.#buyFormElements) {
                this.#buyFormElements.forEach((form) => {
                    form.loading = force;
                });
            }
        }
        get currentVariant() {
            return this.#variantPickerElements?.[0]?.currentVariant;
        }
        get #variantPickerProductId() {
            return this.#variantPickerElements?.[0]?.dataset.productId;
        }
        get #blockId() {
            return this.dataset.blockId;
        }
        get #productUrl() {
            return this.dataset.productUrl;
        }
        get #productId() {
            return this.dataset.productId;
        }
        get #addToCartPath() {
            return this.dataset.addToCartPath;
        }
        get options() {
            return this.#variantPickerElements?.[0]?.options ?? [];
        }
        set options(options) {
            this.#isSyncing = true;
            if (this.#variantPickerElements) {
                this.#variantPickerElements.forEach((picker) => {
                    picker.options = options;
                });
            }
            this.#isSyncing = false;
        }
        get #hasLayers() {
            return this.#layerElements?.length || this.#topLayerElement;
        }
        constructor() {
            super();
            this.#topLayerElement = this.querySelector('.block-product-card__top-layer');
            this.#layerElements = this.querySelectorAll('.block-product-card__layer');
            this.#layerImageWrapperElement = this.querySelector('.block-product-image__layer-image-wrapper');
            this.#buyFormElements = this.querySelectorAll('theme-product-form');
            this.#quickAddModals = this.querySelectorAll('theme-quick-add-modal');
            this.#quantityInputElements = this.querySelectorAll('.quantity-selector__input');
            this.#quantityInputElements.forEach((input) => {
                input.addEventListener('change', this.#quantityChangeHandler.bind(this));
            });
            this.querySelector('.block-product-card-info')?.addEventListener('click', (event) => {
                event.stopPropagation();
            });
            this.#variantPickerElements = this.querySelectorAll('theme-variant-radio-picker');
            this.#variantPickerElements?.forEach((picker) => {
                picker.addEventListener('change', this.#variantChangeHandler.bind(this));
                picker.addEventListener('product-change', this.#productChangeHandler.bind(this));
            });
            this.#topLayerElement?.addEventListener('click', (event) => {
                event.stopPropagation();
            });
            this.#topLayerAction();
        }
        disconnectedCallback() {
            this.#variantAddedListener?.remove();
            this.#variantAddedListener = null;
            super.disconnectedCallback();
        }
        #topLayerAction() {
            if (this.#addToCartPath !== 'layer') {
                return;
            }
            this.#variantAddedListener = themeEventCenter.addListener(EnumThemeEvent.VariantAdded, (event) => {
                if (this.contains(event.target)) {
                    this.#layerImageWrapperElement?.classList.remove('hover');
                }
            });
            const buyButtonElements = this.querySelectorAll('theme-product-form button[type="submit"]');
            buyButtonElements.forEach((element) => {
                element.addEventListener('click', (event) => {
                    if (this.#layerImageWrapperElement?.classList.contains('hover') ||
                        !this.#hasLayers ||
                        this.#layerImageWrapperElement?.contains(event.target)) {
                        return;
                    }
                    event.preventDefault();
                    event.stopPropagation();
                    this.#layerImageWrapperElement?.classList.add('hover');
                });
            });
        }
        #quantityChangeHandler(event) {
            const quantity = Number(event.target.value);
            this.#buyFormElements.forEach((form) => {
                form.updateQuantity(quantity);
            });
        }
        async #variantChangeHandler(event) {
            if (this.#isSyncing)
                return;
            const targetVariantPicker = event.target.closest('theme-variant-radio-picker');
            const currentVariant = targetVariantPicker?.currentVariant;
            this.options = targetVariantPicker?.options || [];
            const productUrl = this.#productUrl;
            if (!currentVariant || !productUrl)
                return;
            if (this.#productId !== this.#variantPickerProductId) {
                return;
            }
            const newProductItemElement = await this.#getProductItemDocument(productUrl, [], currentVariant.id);
            themeUtils.reRenderDomContent(this, newProductItemElement);
            this.#buyFormElements.forEach((buyFormElement) => {
                buyFormElement.updateVariant(currentVariant);
            });
            this.#quickAddModals.forEach((quickAddModal) => {
                quickAddModal.updateVariant(currentVariant);
            });
        }
        async #productChangeHandler(event) {
            const { url: targetProductUrl, optionIds: targetOptionIds } = event.detail;
            if (!targetProductUrl)
                return;
            const newProductItemElement = await this.#getProductItemDocument(targetProductUrl, targetOptionIds);
            if (!newProductItemElement) {
                throw new Error('Combined listing response did not include product-item');
            }
            this.parentElement?.replaceWith(newProductItemElement);
            window.Shopline?.PaymentButton?.init();
        }
        async #getProductItemDocument(url, optionValues, variantId) {
            this.#requestId += 1;
            this.loading = true;
            const requestId = this.#requestId;
            const fetchUrl = new URL(url, window.location.href);
            if (variantId) {
                fetchUrl.searchParams.set('sku', variantId);
            }
            if (optionValues?.length) {
                fetchUrl.searchParams.set('option_values', optionValues.join(','));
            }
            fetchUrl.searchParams.append('block_id', this.#blockId);
            fetchUrl.searchParams.append('attributes', JSON.stringify({
                block_mode: 'csr',
            }));
            try {
                const response = await themeUtils.fetchWithCache(fetchUrl);
                const responseText = await response.text();
                const domParser = new DOMParser();
                const responseHtml = domParser.parseFromString(responseText, 'text/html');
                if (requestId !== this.#requestId) {
                    throw new Error('Request canceled');
                }
                return responseHtml.querySelector('product-item');
            }
            finally {
                if (requestId === this.#requestId) {
                    this.loading = false;
                }
            }
        }
    }
    customElements.define('theme-product-card', ProductCard);
});
