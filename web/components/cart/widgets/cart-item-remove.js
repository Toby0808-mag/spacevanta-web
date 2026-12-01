defineModule('theme-cart-item-remove', () => {
    class ThemeCartItemRemove extends HTMLElement {
        constructor() {
            super();
            this.#init();
        }
        #init() {
            if (!this.hasAttribute('role')) {
                this.setAttribute('role', 'button');
            }
            if (!this.hasAttribute('tabindex')) {
                this.setAttribute('tabindex', '0');
            }
            this.addEventListener('click', () => {
                const eventOptions = {
                    detail: { mode: 'remove' },
                    bubbles: true,
                };
                const changeEvent = new CustomEvent('change', eventOptions);
                this.dispatchEvent(changeEvent);
            });
            this.addEventListener('keydown', this.#keydownHandler.bind(this));
            this.addEventListener('keyup', this.#keyupHandler.bind(this));
        }
        #keydownHandler(event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                this.click();
                return;
            }
            if (event.key === ' ' || event.key === 'Spacebar') {
                event.preventDefault();
            }
        }
        #keyupHandler(event) {
            if (event.key === ' ' || event.key === 'Spacebar') {
                event.preventDefault();
                this.click();
            }
        }
    }
    window.customElements.define('theme-cart-item-remove', ThemeCartItemRemove);
});
