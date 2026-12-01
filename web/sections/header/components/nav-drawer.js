defineModule('theme-header-nav-drawer', () => {
    class HeaderNavDrawer extends BaseElement {
        static SWITCH_NAME = '[data-role="header-nav-drawer-switch"]';
        static DISMISS_NAME = '[data-role="header-nav-drawer-dismiss"]';
        static DEFAULT_ANIMTE_DURATION = 200;
        #returnFocusElement = null;
        get #content() {
            return this.querySelector('.header-nav-drawer__content');
        }
        #switchClickHandler = (event) => {
            const targets = event.composedPath();
            if (!this.#isMatchingTarget(targets, HeaderNavDrawer.SWITCH_NAME)) {
                return;
            }
            this.#returnFocusElement = targets.find((target) => target instanceof HTMLElement && target.matches(HeaderNavDrawer.SWITCH_NAME)) || null;
            this.toggle();
        };
        #dismissClickHandler = (event) => {
            const targets = event.composedPath();
            if (!this.#isMatchingTarget(targets, HeaderNavDrawer.DISMISS_NAME)) {
                return;
            }
            this.close();
        };
        #subMenuClickHandler = (event) => {
            const path = event.composedPath();
            const summary = path.find((el) => el instanceof HTMLElement && el.tagName === 'SUMMARY');
            if (!summary || !this.contains(summary))
                return;
            const details = summary.closest('details');
            if (!details)
                return;
            event.preventDefault();
            details.open = !details.open;
        };
        #keyDownHandler = (event) => {
            if (!this.classList.contains('open'))
                return;
            if (event.key === 'Escape') {
                event.preventDefault();
                this.close();
                return;
            }
            if (event.key !== 'Tab')
                return;
            const focusableElements = Array.from(this.#content?.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])') || []).filter((element) => element.offsetParent !== null);
            if (focusableElements.length === 0) {
                event.preventDefault();
                this.#content?.focus();
                return;
            }
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            }
            else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        };
        mounted() {
            document.addEventListener('click', this.#switchClickHandler);
            this.addEventListener('click', this.#dismissClickHandler);
            this.addEventListener('click', this.#subMenuClickHandler);
            this.addEventListener('keydown', this.#keyDownHandler);
        }
        unmounted() {
            document.removeEventListener('click', this.#switchClickHandler);
            this.removeEventListener('click', this.#dismissClickHandler);
            this.removeEventListener('click', this.#subMenuClickHandler);
            this.removeEventListener('keydown', this.#keyDownHandler);
        }
        #isMatchingTarget(targets, selector) {
            return targets.some((target) => {
                if (!(target instanceof HTMLElement)) {
                    return false;
                }
                return target.matches(selector);
            });
        }
        #lockScreen(force) {
            document.body.classList.toggle('header-nav-drawer--lockscreen', !!force);
        }
        #show() {
            return new Promise((resolve) => {
                this.style.display = 'block';
                this.#content?.setAttribute('aria-hidden', 'false');
                document.querySelectorAll(HeaderNavDrawer.SWITCH_NAME).forEach((element) => {
                    element.setAttribute('aria-expanded', 'true');
                });
                setTimeout(() => {
                    const isOpen = this.classList.toggle('open', true);
                    this.#lockScreen(isOpen);
                    this.#content?.focus();
                    resolve();
                }, HeaderNavDrawer.DEFAULT_ANIMTE_DURATION);
            });
        }
        #hide() {
            return new Promise((resolve) => {
                const isOpen = this.classList.toggle('open', false);
                this.#lockScreen(isOpen);
                document.querySelectorAll(HeaderNavDrawer.SWITCH_NAME).forEach((element) => {
                    element.setAttribute('aria-expanded', 'false');
                });
                setTimeout(() => {
                    this.style.display = 'none';
                    this.#content?.setAttribute('aria-hidden', 'true');
                    this.#returnFocusElement?.focus();
                    resolve();
                }, HeaderNavDrawer.DEFAULT_ANIMTE_DURATION);
            });
        }
        toggle(force) {
            const shouldShow = force === undefined ? this.style.display !== 'block' : force;
            return shouldShow ? this.#show() : this.#hide();
        }
        open() {
            return this.toggle(true);
        }
        close() {
            return this.toggle(false);
        }
    }
    window.customElements.define('theme-header-nav-drawer', HeaderNavDrawer);
});
