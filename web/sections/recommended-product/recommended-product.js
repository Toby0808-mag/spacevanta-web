defineModule('theme-recommended-product', () => {
    class ThemeRecommendedProduct extends VisibleElement {
        #hasRequested = false;
        #requestId = 0;
        #productViewedListener;
        constructor() {
            super();
            this.dataset.rootMargin = '0px 0px 400px 0px';
            this.addEventListener('custom:visible', this.#visibleHandler.bind(this), {
                once: true,
            });
        }
        mounted() {
            this.#productViewedListener = themeEventCenter.addListener(EnumThemeEvent.ProductViewed, this.#productViewedHandler.bind(this));
        }
        unmounted() {
            this.#productViewedListener?.remove();
            this.#productViewedListener = undefined;
        }
        #visibleHandler() {
            this.#hasRequested = true;
            this.#render();
        }
        #productViewedHandler(event) {
            const { productId } = event.detail;
            const eventTarget = event.target;
            if (!productId || productId === this.dataset.productId || eventTarget?.dataset.updateUrl !== 'true') {
                return;
            }
            const url = new URL(this.dataset.url, window.location.href);
            url.searchParams.set('product_id', productId);
            this.dataset.url = url.toString();
            this.dataset.productId = productId;
            if (this.#hasRequested) {
                this.#render();
            }
        }
        async #render() {
            const requestId = ++this.#requestId;
            try {
                const response = await fetch(this.dataset.url);
                if (!response.ok) {
                    throw new Error(`Failed to load recommendations: ${response.status}`);
                }
                const responseText = await response.text();
                const domParser = new DOMParser();
                const responseHTML = domParser.parseFromString(responseText, 'text/html');
                const recommendations = responseHTML.querySelector('theme-recommended-product');
                if (recommendations && requestId === this.#requestId && this.isConnected) {
                    this.innerHTML = recommendations?.innerHTML;
                    responseHTML?.querySelectorAll(`style[${window.Shopline.styleSelector.local}]`).forEach((style) => {
                        document.body.append(style);
                    });
                    themeUtils.execDomScript(this);
                }
            }
            catch (err) {
                console.error('[theme-recommended-product]: error - ', err);
            }
        }
    }
    customElements.define('theme-recommended-product', ThemeRecommendedProduct);
});
