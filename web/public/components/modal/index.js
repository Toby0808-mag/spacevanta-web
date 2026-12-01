defineModule('theme-modal', () => {
    const FOCUS_GUARD_ATTRIBUTE = 'data-modal-focus-guard';
    const FOCUSABLE_SELECTOR = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled]):not([type="hidden"])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        'iframe',
        'summary',
        '[contenteditable="true"]',
        '[tabindex]:not([tabindex="-1"])',
    ]
        .map((selector) => `${selector}:not([${FOCUS_GUARD_ATTRIBUTE}])`)
        .join(',');
    const lockScrollModals = new Set();
    class Modal extends VisibleElement {
        container;
        originContainer;
        trigger;
        contentElement;
        #returnFocusElement = null;
        #focusGuards = [];
        constructor() {
            super();
            const container = this.querySelector('details');
            const trigger = container?.querySelector('summary');
            if (!container || !trigger) {
                throw new Error('[theme-modal]: child structure exception, missing details tag.');
            }
            this.container = container;
            this.originContainer = container;
            this.trigger = trigger;
            this.contentElement = this.trigger.nextElementSibling;
            this.trigger.addEventListener('click', this.bind(this.#triggerClickHandler));
            this.trigger.setAttribute('role', 'button');
            this.addEventListener('custom:visible', this.bind(this.#mountContainer), { once: true });
        }
        connectedCallback() {
            if (this.container !== this.originContainer && !this.container.isConnected) {
                const popupContainerSelector = this.dataset.popupContainer;
                if (popupContainerSelector) {
                    document.querySelector(popupContainerSelector)?.appendChild(this.container);
                }
            }
            super.connectedCallback();
        }
        get isOpen() {
            return this.container.hasAttribute('open') ?? false;
        }
        set isOpen(flag) {
            const containers = [this.container, this.originContainer];
            if (flag) {
                containers.forEach((container) => container.setAttribute('open', 'true'));
            }
            else {
                containers.forEach((container) => container.removeAttribute('open'));
            }
        }
        get isDisabled() {
            return this.trigger.hasAttribute('disabled') ?? false;
        }
        set isDisabled(flag) {
            if (flag) {
                this.trigger.setAttribute('disabled', 'true');
            }
            else {
                this.trigger.removeAttribute('disabled');
            }
        }
        get #escToExit() {
            return this.getDatasetValue('escToExit', 'boolean');
        }
        get #maskClosable() {
            return this.getDatasetValue('maskClosable', 'boolean');
        }
        get #placement() {
            return this.dataset.placement ?? 'center';
        }
        async open() {
            if (this.isOpen || !this.emit('modal:open')) {
                return;
            }
            const { container } = this;
            this.#returnFocusElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            this.isOpen = true;
            container.addEventListener('click', this.bind(this.#containerClickHandler));
            container.addEventListener('keydown', this.bind(this.#containerKeydownHandler));
            this.#lockScroll();
            this.#prepareDialog();
            this.#mountFocusGuards();
            this.#doAutoFocus();
            await this.#doAnimate();
        }
        async close() {
            if (!this.isOpen || !this.emit('modal:close')) {
                return;
            }
            await this.#doAnimate(true);
            this.isOpen = false;
            this.container.removeEventListener('click', this.bind(this.#containerClickHandler));
            this.container.removeEventListener('keydown', this.bind(this.#containerKeydownHandler));
            this.#unmountFocusGuards();
            this.#unlockScroll();
            const returnFocusElement = this.#returnFocusElement;
            const isReturnable = returnFocusElement && returnFocusElement.isConnected;
            (isReturnable ? returnFocusElement : this.trigger).focus();
        }
        disconnectedCallback() {
            this.isOpen = false;
            this.container.removeEventListener('click', this.bind(this.#containerClickHandler));
            this.container.removeEventListener('keydown', this.bind(this.#containerKeydownHandler));
            this.#unmountFocusGuards();
            this.#returnFocusElement = null;
            const { container, originContainer } = this;
            if (container && originContainer && container !== originContainer) {
                container.parentNode?.removeChild(container);
            }
            this.#unlockScroll();
            super.disconnectedCallback();
        }
        #lockScroll() {
            if (this.dataset.lockScroll !== 'false') {
                themeUtils.lockScroll();
                lockScrollModals.add(this);
            }
        }
        #unlockScroll() {
            if (this.dataset.lockScroll !== 'false') {
                lockScrollModals.delete(this);
                if (lockScrollModals.size === 0) {
                    themeUtils.unlockScroll();
                }
            }
        }
        #mountContainer() {
            const { originContainer, trigger } = this;
            const popupContainerSelector = this.dataset.popupContainer;
            const popupContainer = popupContainerSelector ? document.querySelector(popupContainerSelector) : null;
            if (!popupContainer) {
                return;
            }
            const newContainer = originContainer.cloneNode(false);
            newContainer.dataset.mountModal = 'true';
            newContainer.dataset.placement = this.#placement;
            const placeholderTrigger = document.createElement('summary');
            placeholderTrigger.setAttribute('tabindex', '-1');
            placeholderTrigger.setAttribute('aria-hidden', 'true');
            newContainer.appendChild(placeholderTrigger);
            Array.from(originContainer.children).forEach((node) => {
                if (node !== trigger)
                    newContainer.appendChild(node);
            });
            popupContainer.appendChild(newContainer);
            this.container = newContainer;
        }
        #triggerClickHandler(event) {
            event.preventDefault();
            event.stopPropagation();
            if (this.isDisabled) {
                return;
            }
            if (this.isOpen) {
                this.close();
            }
            else {
                this.open();
            }
        }
        #containerClickHandler(event) {
            const clickElement = event.target;
            const isClickMask = clickElement === this.container;
            if (this.#maskClosable && isClickMask) {
                this.close();
            }
            const buttonElement = clickElement.closest('button');
            const isClickCloseButton = buttonElement &&
                buttonElement.getAttribute('name') === 'close' &&
                buttonElement?.closest('details') === this.container;
            if (isClickCloseButton) {
                this.close();
            }
        }
        #containerKeydownHandler(event) {
            if (!this.isOpen || event.isComposing)
                return;
            if (this.#escToExit && event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                this.close();
                return;
            }
            if (event.key !== 'Tab' || this.contentElement?.getAttribute('role') !== 'dialog')
                return;
            const focusableElements = this.#getFocusableElements();
            if (focusableElements.length === 0) {
                event.preventDefault();
                this.contentElement.focus();
                return;
            }
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            const activeElement = document.activeElement;
            const isOutsideCycle = !activeElement ||
                !this.contentElement.contains(activeElement) ||
                activeElement === this.contentElement ||
                activeElement.hasAttribute(FOCUS_GUARD_ATTRIBUTE);
            if (isOutsideCycle) {
                event.preventDefault();
                (event.shiftKey ? lastElement : firstElement).focus();
                return;
            }
            if (event.shiftKey && activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            }
            else if (!event.shiftKey && activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        }
        #getFocusableElements() {
            if (!this.contentElement) {
                return [];
            }
            return Array.from(this.contentElement.querySelectorAll(FOCUSABLE_SELECTOR)).filter((element) => element.offsetParent !== null);
        }
        #createFocusGuard(position) {
            const guard = document.createElement('span');
            guard.setAttribute(FOCUS_GUARD_ATTRIBUTE, position);
            guard.setAttribute('tabindex', '0');
            guard.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;';
            guard.addEventListener('focus', () => {
                const focusableElements = this.#getFocusableElements();
                if (focusableElements.length === 0) {
                    this.contentElement?.focus();
                    return;
                }
                const target = position === 'start' ? focusableElements[focusableElements.length - 1] : focusableElements[0];
                target.focus();
            });
            return guard;
        }
        #mountFocusGuards() {
            const { contentElement } = this;
            if (!contentElement || contentElement.getAttribute('role') !== 'dialog' || this.#focusGuards.length > 0) {
                return;
            }
            const startGuard = this.#createFocusGuard('start');
            const endGuard = this.#createFocusGuard('end');
            contentElement.prepend(startGuard);
            contentElement.append(endGuard);
            this.#focusGuards = [startGuard, endGuard];
        }
        #unmountFocusGuards() {
            this.#focusGuards.forEach((guard) => guard.remove());
            this.#focusGuards = [];
        }
        #prepareDialog() {
            const { contentElement } = this;
            if (!contentElement || contentElement.getAttribute('role') !== 'dialog') {
                return;
            }
            if (!contentElement.hasAttribute('tabindex')) {
                contentElement.setAttribute('tabindex', '-1');
            }
            if (!contentElement.hasAttribute('aria-modal')) {
                contentElement.setAttribute('aria-modal', 'true');
            }
        }
        #doAnimate(isClose = false) {
            const { contentElement } = this;
            if (!contentElement) {
                return Promise.resolve();
            }
            let timer;
            return new Promise((resolve) => {
                const onAnimationend = (event) => {
                    if (event && event.target !== contentElement) {
                        return;
                    }
                    contentElement.style.animationDirection = '';
                    contentElement.style.animationName = '';
                    clearTimeout(timer);
                    resolve(this);
                };
                requestAnimationFrame(() => {
                    if (isClose) {
                        contentElement.style.animationDirection = 'reverse';
                    }
                    contentElement.style.animationName = `var(--modal-animation-name, animation-fade-in-center)`;
                    contentElement.addEventListener('animationend', onAnimationend, { once: true });
                    timer = setTimeout(onAnimationend, 300);
                });
            });
        }
        #doAutoFocus() {
            const focusTarget = this.container.querySelector('input[autofocus]:not([type="hidden"])');
            if (focusTarget) {
                focusTarget.focus();
                return;
            }
            this.contentElement?.focus();
        }
    }
    customElements.define('theme-modal', Modal);
    window.Modal = Modal;
});
