defineModule('theme-product-variant-picker', () => {
    class VariantPicker extends BaseElement {
        variants;
        constructor() {
            super();
            this.variants = this.#getVariantData();
        }
        get options() {
            return [];
        }
        set options(options) {
        }
        get optionIds() {
            return [];
        }
        get currentVariant() {
            const { options } = this;
            return this.getOptionRelatedVariant(options);
        }
        get isCombinedListing() {
            return this.querySelector('[data-product-url]') !== null;
        }
        get currentProductUrl() {
            return Array.from(this.querySelectorAll('input[type="radio"]:checked, option:checked')).reduce((productUrl, option) => option.dataset.productUrl || productUrl, undefined);
        }
        getOptionRelatedVariant(options) {
            return this.variants.find((variant) => variant.options.every((option, index) => option === options[index]));
        }
        #getVariantData() {
            const jsonStr = this.querySelector('script[name="variant-data"][type="application/json"]')?.textContent?.trim() || '{}';
            return JSON.parse(jsonStr);
        }
    }
    class VariantRadioPicker extends VariantPicker {
        constructor() {
            super();
            this.addEventListener('change', this.#handleOptionChange.bind(this), { capture: true });
        }
        get optionGroups() {
            return Array.from(this.querySelectorAll('fieldset') ?? []);
        }
        get options() {
            return this.#getOptions().map((option) => option?.value);
        }
        set options(options) {
            this.optionGroups.forEach((group) => {
                const groupIndex = Number(group.dataset.index || 0);
                const optionValue = options[groupIndex];
                Array.from(group.elements).forEach((element) => {
                    if (element instanceof HTMLInputElement && element.type === 'radio') {
                        element.checked = element.value === optionValue;
                    }
                });
            });
            this.#updateOptionStatus();
        }
        get optionIds() {
            return this.#getOptions().map((option) => option?.id);
        }
        #getOptions() {
            const options = [];
            this.optionGroups.forEach((group) => {
                const groupIndex = Number(group.dataset.index || 0);
                const selectedOptionElement = group.querySelector('input[type="radio"]:checked');
                if (selectedOptionElement) {
                    options[groupIndex] = {
                        id: selectedOptionElement.dataset.id || '',
                        value: selectedOptionElement.value,
                    };
                }
                else {
                    options[groupIndex] = undefined;
                }
            });
            return options;
        }
        #handleOptionChange(event) {
            const targetInput = event.target;
            const targetProductUrl = targetInput.dataset.productUrl;
            if (targetProductUrl) {
                event.stopPropagation();
                event.stopImmediatePropagation();
                this.emit('product-change', { url: targetProductUrl, optionIds: this.optionIds });
                return;
            }
            this.#updateOptionStatus();
        }
        #updateOptionStatus() {
            const { optionGroups, options } = this;
            if (options.length !== optionGroups.length)
                return;
            const isSelectedAllOptions = options.every((option) => option !== undefined && option !== '');
            optionGroups.forEach((group) => {
                const groupIndex = Number(group.dataset.index || 0);
                const optionElements = Array.from(group.elements);
                const targetOptions = [...options];
                optionElements.forEach((optionElement) => {
                    targetOptions[groupIndex] = optionElement.value;
                    const targetVariant = this.getOptionRelatedVariant(targetOptions);
                    const labelElement = optionElement.parentElement;
                    const isCombinedListingOption = optionElement.dataset.productUrl !== undefined;
                    if (isCombinedListingOption)
                        return;
                    if (isSelectedAllOptions) {
                        labelElement?.classList.toggle('disabled', !(targetVariant && targetVariant.available));
                    }
                    else {
                        labelElement?.classList.remove('disabled');
                    }
                });
            });
        }
    }
    class VariantSelectPicker extends VariantPicker {
        constructor() {
            super();
            this.addEventListener('change', this.#handleOptionChange.bind(this), { capture: true });
        }
        get optionGroups() {
            return Array.from(this.querySelectorAll('select'));
        }
        get options() {
            return this.#getOptions().map((option) => option?.value);
        }
        set options(options) {
            Array.from(this.querySelectorAll('select')).forEach((select, index) => {
                select.value = options[index] || '';
            });
            this.#updateOptionStatus();
        }
        get optionIds() {
            return this.#getOptions().map((option) => option?.id);
        }
        get unavailableText() {
            return this.getAttribute('data-unavailable-text') || '';
        }
        get unavailableStyle() {
            return this.getAttribute('data-unavailable-style') || '';
        }
        #getOptions() {
            const options = [];
            this.optionGroups.forEach((group) => {
                const groupIndex = Number(group.dataset.index || 0);
                const selectedOptionElement = group.selectedOptions[0];
                if (selectedOptionElement) {
                    options[groupIndex] = {
                        id: selectedOptionElement.dataset.id || '',
                        value: selectedOptionElement.value,
                    };
                }
                else {
                    options[groupIndex] = undefined;
                }
            });
            return options;
        }
        #handleOptionChange(event) {
            const targetSelect = event.target;
            const targetOption = targetSelect.selectedOptions[0];
            const targetProductUrl = targetOption.dataset.productUrl;
            if (targetProductUrl) {
                event.stopPropagation();
                event.stopImmediatePropagation();
                this.emit('product-change', { url: targetProductUrl, optionIds: this.optionIds });
                return;
            }
            this.#updateOptionStatus();
        }
        #updateOptionStatus() {
            const { optionGroups, options, unavailableText, unavailableStyle } = this;
            if (options.length !== optionGroups.length)
                return;
            const isSelectedAllOptions = options.every((option) => option !== undefined && option !== '');
            optionGroups.forEach((group) => {
                const groupIndex = Number(group.dataset.index || 0);
                const optionElements = Array.from(group.options);
                const targetOptions = [...options];
                const themeSelect = group.closest('theme-select');
                optionElements.forEach((optionElement) => {
                    const { value } = optionElement;
                    targetOptions[groupIndex] = value;
                    const targetVariant = this.getOptionRelatedVariant(targetOptions);
                    const isCombinedListingOption = optionElement.dataset.productUrl !== undefined;
                    if (isCombinedListingOption)
                        return;
                    const isUnavailable = isSelectedAllOptions ? !(targetVariant && targetVariant.available) : false;
                    const templateOptionElement = optionElement.querySelector('template')?.content
                        ?.firstElementChild;
                    const mockOptionElement = themeSelect.querySelector(`.theme-select__option[value="${CSS.escape(optionElement.value)}"]`);
                    [optionElement, templateOptionElement, mockOptionElement].forEach((element) => {
                        if (element) {
                            if (unavailableStyle === 'text') {
                                const label = isUnavailable ? `${value} ${unavailableText}` : value;
                                const labelElement = element.querySelector('.variant-picker__label');
                                if (labelElement) {
                                    labelElement.textContent = label;
                                }
                            }
                            element.classList.toggle('disabled', isUnavailable);
                            const optionContentElement = element.querySelector('.variant-picker__select-option');
                            if (optionContentElement) {
                                optionContentElement.classList.toggle('disabled', isUnavailable);
                            }
                        }
                    });
                });
                const selectedOption = group.options[group.selectedIndex];
                group.classList.toggle('disabled', selectedOption.classList.contains('disabled'));
            });
        }
    }
    customElements.define('theme-variant-radio-picker', VariantRadioPicker);
    customElements.define('theme-variant-select-picker', VariantSelectPicker);
});
