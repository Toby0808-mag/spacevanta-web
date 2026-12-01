defineModule('theme-product-detail', () => {
    class ProductDetail extends BaseElement {
        #isSyncing = false;
        #requestId = 0;
        quantityInputElements;
        variantPickerElements;
        buyFormElements;
        mediaGalleryElement;
        volumePricingElement;
        defaultVariant;
        get options() {
            return this.variantPickerElements?.[0]?.options ?? [];
        }
        set options(options) {
            this.#isSyncing = true;
            if (this.variantPickerElements) {
                this.variantPickerElements.forEach((picker) => {
                    picker.options = options;
                });
            }
            this.#isSyncing = false;
        }
        get currentVariant() {
            return this.variantPickerElements?.[0]?.currentVariant;
        }
        get quantity() {
            return this.quantityInputElements?.[0]?.value || 1;
        }
        set quantity(num) {
            this.#isSyncing = true;
            if (this.quantityInputElements) {
                this.quantityInputElements.forEach((input) => {
                    input.value = num;
                });
            }
            if (this.buyFormElements) {
                this.buyFormElements.forEach((form) => {
                    form.updateQuantity(num);
                });
            }
            this.#isSyncing = false;
        }
        get loading() {
            return this.buyFormElements?.[0]?.loading || false;
        }
        set loading(force) {
            if (this.buyFormElements) {
                this.buyFormElements.forEach((form) => {
                    form.loading = force;
                });
            }
        }
        get #themeEventInitDict() {
            const { currentVariant, defaultVariant, quantity } = this;
            const variant = currentVariant || defaultVariant;
            return {
                target: this,
                detail: {
                    productId: this.dataset.id,
                    productHandle: this.dataset.handle,
                    variantId: variant?.id,
                    quantity,
                    price: (variant?.price || 0) * quantity,
                    currency: window.Shopline.currency,
                },
            };
        }
        constructor() {
            super();
            this.variantPickerElements = Array.from(this.querySelectorAll('.product-detail__variant-picker'));
            this.quantityInputElements = Array.from(this.querySelectorAll('.quantity-selector__input'));
            this.buyFormElements = Array.from(this.querySelectorAll('theme-product-form'));
            this.mediaGalleryElement = this.querySelector('.product-detail__media-gallery');
            this.volumePricingElement = this.querySelector('.product-detail__volume-pricing');
            this.defaultVariant = this.#getDefaultVariantData();
            this.quantityInputElements?.forEach((input) => {
                input.addEventListener('change', this.#quantityChangeHandler.bind(this));
            });
            this.variantPickerElements?.forEach((picker) => {
                picker.addEventListener('change', this.#variantChangeHandler.bind(this));
                picker.addEventListener('product-change', this.#productChangeHandler.bind(this));
            });
        }
        mounted() {
            if (this.dataset.disableProductViewed === 'true') {
                return;
            }
            themeEventCenter.dispatch(new ThemeEvent(EnumThemeEvent.ProductViewed, this.#themeEventInitDict));
        }
        #getDefaultVariantData() {
            const jsonStr = this.querySelector('script[name="default-variant-data"][type="application/json"]')?.textContent?.trim() || '{}';
            return JSON.parse(jsonStr);
        }
        #quantityChangeHandler(event) {
            if (this.#isSyncing) {
                return;
            }
            this.quantity = Number(event.target.value);
            themeEventCenter.dispatch(new ThemeEvent(EnumThemeEvent.VariantChanged, this.#themeEventInitDict));
        }
        async #variantChangeHandler(event) {
            if (this.#isSyncing)
                return;
            const targetVariantPicker = event.target.closest('theme-variant-radio-picker, theme-variant-select-picker');
            const currentVariant = targetVariantPicker?.currentVariant;
            const currentFeatureMedia = currentVariant?.featured_media_id;
            this.options = targetVariantPicker?.options || [];
            if (currentFeatureMedia) {
                this.mediaGalleryElement?.activeMedia(currentFeatureMedia, true);
            }
            this.buyFormElements?.forEach((form) => {
                form.updateVariant(currentVariant);
            });
            if (!currentVariant)
                return;
            this.#updateProductInfo();
            this.#updateVariantURL();
            themeEventCenter.dispatch(new ThemeEvent(EnumThemeEvent.VariantChanged, this.#themeEventInitDict));
        }
        async #productChangeHandler(event) {
            const { url: targetProductUrl, optionIds: targetOptionIds } = event.detail;
            if (!targetProductUrl)
                return;
            const newProductInfoElement = await this.#getProductInfoDocument(targetProductUrl, targetOptionIds);
            if (!newProductInfoElement) {
                throw new Error('Combined listing response did not include theme-product-detail');
            }
            newProductInfoElement.dataset.updateUrl = this.dataset.updateUrl || 'true';
            this.#updateProductURL(targetProductUrl, targetOptionIds);
            this.replaceWith(newProductInfoElement);
            window.Shopline?.PaymentButton?.init();
            setTimeout(() => {
                themeEventCenter.dispatch(new ThemeEvent(EnumThemeEvent.VariantChanged, newProductInfoElement.#themeEventInitDict));
            }, 0);
        }
        async #updateProductInfo() {
            const { currentVariant, quantity } = this;
            if (!currentVariant) {
                return;
            }
            const newProductInfoElement = await this.#getProductInfoDocument(this.dataset.url, [], currentVariant.id);
            themeUtils.reRenderDomContent(this, newProductInfoElement);
            this.#updateVolumePricingTip();
            this.quantity = quantity;
        }
        async #getProductInfoDocument(url, optionValues, variantId) {
            this.#requestId += 1;
            this.loading = true;
            const requestId = this.#requestId;
            const { sectionId, sectionTemplate } = this.dataset;
            const fetchUrl = new URL(url, window.location.href);
            if (variantId) {
                fetchUrl.searchParams.set('sku', variantId);
            }
            if (optionValues?.length) {
                fetchUrl.searchParams.set('option_values', optionValues.join(','));
            }
            fetchUrl.searchParams.set('section_id', sectionId);
            fetchUrl.searchParams.set('section_template', sectionTemplate);
            fetchUrl.searchParams.append('attributes', JSON.stringify({
                section_mode: 'csr',
            }));
            try {
                const response = await themeUtils.fetchWithCache(fetchUrl);
                const responseText = await response.text();
                const domParser = new DOMParser();
                const responseHtml = domParser.parseFromString(responseText, 'text/html');
                if (requestId !== this.#requestId) {
                    throw new Error('Request canceled');
                }
                return responseHtml.querySelector(`theme-product-detail[data-section-id="${this.dataset.sectionId}"]`);
            }
            finally {
                if (requestId === this.#requestId) {
                    this.loading = false;
                }
            }
        }
        #updateVariantURL() {
            const canUpdatePageUrl = this.getDatasetValue('updateUrl', 'boolean');
            if (canUpdatePageUrl) {
                window.history.replaceState({}, document.title, themeUtils.changeURLArg(window.location.href, {
                    sku: this.currentVariant?.id,
                }));
            }
        }
        #updateProductURL(url, optionIds) {
            const canUpdatePageUrl = this.getDatasetValue('updateUrl', 'boolean');
            if (canUpdatePageUrl) {
                const currentUri = new URL(window.location.href);
                const targetUri = new URL(url, window.location.href);
                targetUri.search = currentUri.search;
                targetUri.searchParams.delete('sku');
                targetUri.searchParams.set('option_values', optionIds.join(','));
                window.history.replaceState({}, document.title, targetUri);
            }
        }
        #updateVolumePricingTip() {
            const { volumePricingElement, quantity } = this;
            const matchVolumePricing = volumePricingElement?.getMatchVolumePricing(quantity);
            if (!matchVolumePricing) {
                return;
            }
            this.querySelectorAll('.product-detail__quantity-selector .volume-pricing__tip').forEach((tipElement) => {
                tipElement.textContent = matchVolumePricing.price;
            });
        }
    }
    customElements.define('theme-product-detail', ProductDetail);
});
