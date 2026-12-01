defineModule('theme-before-after-compare', () => {
    class BeforeAfterCompare extends BaseElement {
        #container;
        #splitCursor;
        #offsetX;
        #currentX;
        #initialX;
        #dragging;
        resizeObserver;
        constructor() {
            super();
            this.#splitCursor = this.querySelector('.before-after__cursor');
            this.#container = this.querySelector('.before-after__compare-image-group');
            this.#offsetX = 0;
            this.#currentX = 0;
            this.#initialX = 0;
            this.#dragging = false;
            this.addEventListener('pointerdown', this.#onPointerDown.bind(this));
            this.addEventListener('pointermove', this.#onPointerMove.bind(this));
            this.closest('theme-before-after')?.addEventListener('pointerup', this.#onPointerUp.bind(this));
            this.#splitCursor.addEventListener('keydown', this.#onKeyDown.bind(this));
            this.resizeObserver = new ResizeObserver(themeUtils.debounce(() => {
                this.#recalculateOffset();
            }, 100));
        }
        mounted() {
            this.resizeObserver.observe(document.body);
        }
        unmounted() {
            this.resizeObserver.disconnect();
        }
        get minOffset() {
            return -this.#splitCursor.offsetLeft - (document.dir === 'rtl' ? this.#splitCursor.clientWidth : 0);
        }
        get maxOffset() {
            if (this.#splitCursor.offsetParent) {
                return this.#splitCursor.offsetParent.clientWidth + this.minOffset;
            }
            return 0;
        }
        #onPointerDown(event) {
            if (event.target === this || this.#splitCursor.contains(event.target)) {
                this.#initialX = event.clientX - this.#offsetX;
                this.#dragging = true;
            }
        }
        #onPointerMove(event) {
            if (!this.#dragging) {
                return;
            }
            this.#currentX = Math.min(Math.max(event.clientX - this.#initialX, this.minOffset), this.maxOffset);
            this.#offsetX = this.#currentX;
            this.#updatePosition(this.#currentX);
        }
        #onPointerUp() {
            this.#dragging = false;
        }
        #onKeyDown(event) {
            const currentValue = Number(this.#splitCursor.getAttribute('aria-valuenow')) || 50;
            let nextValue = currentValue;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowDown')
                nextValue -= 5;
            else if (event.key === 'ArrowRight' || event.key === 'ArrowUp')
                nextValue += 5;
            else if (event.key === 'Home')
                nextValue = 0;
            else if (event.key === 'End')
                nextValue = 100;
            else
                return;
            event.preventDefault();
            const normalizedValue = Math.min(Math.max(nextValue, 0), 100);
            const offset = this.minOffset + ((this.maxOffset - this.minOffset) * normalizedValue) / 100;
            this.#currentX = offset;
            this.#offsetX = offset;
            this.#updatePosition(offset, normalizedValue);
        }
        #updatePosition(offset, percentage) {
            this.#container.style.setProperty('--clip-path-offset', `${offset.toFixed(1)}px`);
            const range = this.maxOffset - this.minOffset;
            const currentPercentage = percentage ?? (range > 0 ? ((offset - this.minOffset) / range) * 100 : 50);
            this.#splitCursor.setAttribute('aria-valuenow', String(Math.round(currentPercentage)));
        }
        #recalculateOffset() {
            this.#updatePosition(Math.min(Math.max(this.minOffset, Number(this.#currentX.toFixed(1))), this.maxOffset));
        }
    }
    window.customElements.define('theme-before-after-compare', BeforeAfterCompare);
});
