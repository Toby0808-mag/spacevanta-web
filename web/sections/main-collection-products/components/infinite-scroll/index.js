defineModule('infinite-scroll', () => {
    const collectionRequestQueryKeys = new Set(['page_num', 'page_size', 'section_id']);
    const collectionCachePrefix = 'sl-collection-page-v1';
    const collectionHistoryKey = 'slCollection';
    const collectionMountedProductLimit = 96;
    const collectionRestoreTimeout = 10_000;
    let initialNavigationHandled = false;
    function getCollectionQueryKey(href = window.location.href) {
        const url = new URL(href);
        const entries = Array.from(url.searchParams.entries())
            .filter(([key]) => !collectionRequestQueryKeys.has(key))
            .sort(([leftKey, leftValue], [rightKey, rightValue]) => leftKey.localeCompare(rightKey) || leftValue.localeCompare(rightValue));
        const normalized = new URLSearchParams();
        entries.forEach(([key, value]) => normalized.append(key, value));
        const search = normalized.toString();
        return `${url.pathname}${search ? `?${search}` : ''}`;
    }
    function getQueryKeyFromSearchParams(searchParams) {
        const url = new URL(window.location.href);
        url.search = searchParams;
        return getCollectionQueryKey(url.toString());
    }
    function getCollectionPageCacheGroupPrefix(queryKey, section, pageSize) {
        return `${collectionCachePrefix}:${encodeURIComponent(`${queryKey}|${section}|${pageSize}|`)}`;
    }
    function getCollectionPageCacheKey(queryKey, section, pageSize, page) {
        return `${getCollectionPageCacheGroupPrefix(queryKey, section, pageSize)}${page}`;
    }
    function removeCollectionPageCache(cacheKey) {
        try {
            window.sessionStorage.removeItem(cacheKey);
        }
        catch {
        }
    }
    function getCollectionPageCacheKeys() {
        const keys = [];
        try {
            for (let index = 0; index < window.sessionStorage.length; index += 1) {
                const key = window.sessionStorage.key(index);
                if (key?.startsWith(`${collectionCachePrefix}:`)) {
                    keys.push(key);
                }
            }
        }
        catch {
        }
        return keys;
    }
    function isValidPaginationSnapshot(pagination, page, section, pageSize) {
        return (pagination?.page === page &&
            Number.isInteger(pagination.page) &&
            pagination.page > 0 &&
            Number.isInteger(pagination.currentOffset) &&
            pagination.currentOffset >= 0 &&
            Number.isInteger(pagination.currentCount) &&
            pagination.currentCount >= 0 &&
            Number.isInteger(pagination.total) &&
            pagination.total >= pagination.currentCount &&
            pagination.pageSize === pageSize &&
            Number.isInteger(pagination.pageSize) &&
            pagination.pageSize > 0 &&
            pagination.section === section);
    }
    function readCollectionPageCache(queryKey, section, pageSize, page, total) {
        try {
            const cacheKey = getCollectionPageCacheKey(queryKey, section, pageSize, page);
            const raw = window.sessionStorage.getItem(cacheKey);
            if (!raw) {
                return null;
            }
            const cached = JSON.parse(raw);
            if (cached?.version !== 1 ||
                cached.queryKey !== queryKey ||
                cached.total !== total ||
                !isValidPaginationSnapshot(cached, page, section, pageSize) ||
                typeof cached.listHTML !== 'string' ||
                typeof cached.loadingHTML !== 'string' ||
                typeof cached.loadingButtonHTML !== 'string') {
                removeCollectionPageCache(cacheKey);
                return null;
            }
            return cached;
        }
        catch {
            return null;
        }
    }
    function persistCollectionPageCache(entry) {
        const cacheKey = getCollectionPageCacheKey(entry.queryKey, entry.section, entry.pageSize, entry.page);
        const groupPrefix = getCollectionPageCacheGroupPrefix(entry.queryKey, entry.section, entry.pageSize);
        const pageLimit = Math.max(1, Math.ceil(collectionMountedProductLimit / entry.pageSize));
        removeCollectionPageCache(cacheKey);
        const pageDistance = (key) => {
            const page = Number(key.slice(groupPrefix.length));
            return Number.isInteger(page) ? Math.abs(page - entry.page) : Number.POSITIVE_INFINITY;
        };
        const currentGroup = getCollectionPageCacheKeys()
            .filter((key) => key.startsWith(groupPrefix))
            .sort((left, right) => pageDistance(left) - pageDistance(right));
        currentGroup.slice(pageLimit - 1).forEach(removeCollectionPageCache);
        let serialized;
        try {
            serialized = JSON.stringify(entry);
        }
        catch {
            return;
        }
        const write = () => {
            try {
                window.sessionStorage.setItem(cacheKey, serialized);
                return null;
            }
            catch (error) {
                return error;
            }
        };
        const isQuotaExceeded = (error) => error instanceof DOMException && error.name === 'QuotaExceededError';
        let error = write();
        if (error === null || !isQuotaExceeded(error)) {
            return;
        }
        getCollectionPageCacheKeys()
            .filter((key) => !key.startsWith(groupPrefix))
            .forEach(removeCollectionPageCache);
        error = write();
        if (error === null || !isQuotaExceeded(error)) {
            return;
        }
        const remainingGroup = getCollectionPageCacheKeys()
            .filter((key) => key.startsWith(groupPrefix) && key !== cacheKey)
            .sort((left, right) => pageDistance(right) - pageDistance(left));
        for (const key of remainingGroup) {
            removeCollectionPageCache(key);
            error = write();
            if (error === null || !isQuotaExceeded(error)) {
                return;
            }
        }
        removeCollectionPageCache(cacheKey);
    }
    function scheduleCollectionPageCache(entry) {
        const persist = () => persistCollectionPageCache(entry);
        if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(persist, { timeout: 1000 });
            return;
        }
        globalThis.setTimeout(persist, 0);
    }
    function waitForNextFrame() {
        return new Promise((resolve) => {
            requestAnimationFrame(() => resolve());
        });
    }
    function getHistoryStateObject() {
        const { state } = window.history;
        return state && typeof state === 'object' && !Array.isArray(state) ? state : {};
    }
    function readCollectionRestoreState() {
        const state = getHistoryStateObject()[collectionHistoryKey];
        if (!state ||
            state.version !== 4 ||
            typeof state.queryKey !== 'string' ||
            typeof state.section !== 'string' ||
            !Number.isInteger(state.pageSize) ||
            state.pageSize < 1 ||
            !Number.isInteger(state.anchorPage) ||
            state.anchorPage < 1 ||
            !Number.isInteger(state.itemIndex) ||
            state.itemIndex < 0 ||
            !Number.isInteger(state.maxVisitedPage) ||
            state.maxVisitedPage < state.anchorPage ||
            !Number.isInteger(state.maxVisitedOffset) ||
            state.maxVisitedOffset < 0 ||
            !Number.isInteger(state.maxVisitedCount) ||
            state.maxVisitedCount < 0 ||
            !Number.isInteger(state.total) ||
            state.total < state.maxVisitedCount ||
            !Number.isFinite(state.viewportTop) ||
            !Number.isFinite(state.viewportLeft) ||
            !Number.isFinite(state.scrollY) ||
            state.scrollY < 0 ||
            (state.productId !== undefined && typeof state.productId !== 'string')) {
            return null;
        }
        return state;
    }
    function writeCollectionRestoreState(state) {
        try {
            window.history.replaceState({ ...getHistoryStateObject(), [collectionHistoryKey]: state }, '');
        }
        catch {
        }
    }
    function clearCollectionRestoreState() {
        try {
            const state = getHistoryStateObject();
            if (!(collectionHistoryKey in state)) {
                return;
            }
            const nextState = { ...state };
            delete nextState[collectionHistoryKey];
            window.history.replaceState(nextState, '');
        }
        catch {
        }
    }
    class InfiniteScroll extends HTMLElement {
        #forwardObserver = null;
        #backwardObserver = null;
        #backwardObserverDeferred = false;
        #observerResumeController = null;
        #abortController = null;
        #previousScrollRestoration = null;
        #scrollRestorationOwner = null;
        #button = null;
        #buttonWrapper = null;
        #contentWrapper = null;
        #gridOffsetElement = null;
        #gridOffsetColumnCount = 0;
        #mountedPages = new Map();
        #maxVisitedPage = 1;
        #maxVisitedOffset = 0;
        #maxVisitedCount = 0;
        #generation = 0;
        #queryKey = '';
        #restorePending = false;
        #pendingNavigationAnchor = null;
        #persistRestoreState = themeUtils.throttle(() => {
            if (!this.isConnected || window.Shopline.designMode || this.#restorePending) {
                return;
            }
            const anchor = this.#findVisibleItem();
            if (anchor) {
                this.#writeRestoreState(anchor);
            }
        }, 100);
        #handleResize = themeUtils.throttle(() => {
            if (this.#gridOffsetElement && this.#getGridColumnCount() !== this.#gridOffsetColumnCount) {
                this.#clearGridOffset();
            }
        }, 100);
        connectedCallback() {
            const generation = ++this.#generation;
            this.addEventListener('click', this.#handleClick);
            this.addEventListener('click', this.#handleProductNavigation, true);
            this.addEventListener('facets:updated', this.#handleFacetsUpdated);
            window.addEventListener('pagehide', this.#handlePageHide);
            window.addEventListener('scroll', this.#persistRestoreState, { passive: true });
            window.addEventListener('resize', this.#handleResize, { passive: true });
            queueMicrotask(() => {
                if (this.isConnected && generation === this.#generation) {
                    this.#initialize();
                }
            });
        }
        disconnectedCallback() {
            this.#generation += 1;
            this.removeEventListener('click', this.#handleClick);
            this.removeEventListener('click', this.#handleProductNavigation, true);
            this.removeEventListener('facets:updated', this.#handleFacetsUpdated);
            window.removeEventListener('pagehide', this.#handlePageHide);
            window.removeEventListener('scroll', this.#persistRestoreState);
            window.removeEventListener('resize', this.#handleResize);
            this.#stop();
            this.#forwardObserver = null;
            this.#backwardObserver = null;
        }
        #initialize() {
            this.#syncElements();
            this.#queryKey = getCollectionQueryKey();
            const shouldRestore = !window.Shopline.designMode &&
                !initialNavigationHandled &&
                this.#isRestoreStateValid(readCollectionRestoreState());
            this.#registerInitialPage(!shouldRestore);
            if (window.Shopline.designMode || initialNavigationHandled) {
                this.#setupObservers();
                return;
            }
            initialNavigationHandled = true;
            if (shouldRestore) {
                this.#restoreIfNeeded({ resetOnMiss: true });
                return;
            }
            clearCollectionRestoreState();
            this.#resetInitialScroll();
        }
        #handleIntersection = (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                this.#loadNextPage();
            }
        };
        #handleBackwardIntersection = (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                this.#loadPreviousPage();
            }
        };
        #handleFacetsUpdated = (event) => {
            const { detail } = event;
            if (!detail?.parsedHTML) {
                return;
            }
            this.#generation += 1;
            this.#stop();
            const responseHost = this.#findResponseHost(detail.parsedHTML);
            const pagination = responseHost ? this.#getPaginationSnapshot(responseHost) : null;
            if (!responseHost || !pagination) {
                console.error('Facets response is missing the collection infinite scroll host');
                return;
            }
            this.#syncPaginationSnapshot(pagination);
            this.#syncElements();
            this.#queryKey = detail.searchParams ? getQueryKeyFromSearchParams(detail.searchParams) : getCollectionQueryKey();
            this.#registerInitialPage();
            clearCollectionRestoreState();
            this.#resetInitialScroll();
        };
        #handleClick = (event) => {
            const { target } = event;
            const { buttonSelector } = this.dataset;
            if (!(target instanceof Element) || !buttonSelector) {
                return;
            }
            const button = target.closest(buttonSelector);
            if (!button || button !== this.#button) {
                return;
            }
            event.preventDefault();
            this.#loadNextPage();
        };
        #handleProductNavigation = (event) => {
            if (window.Shopline.designMode) {
                return;
            }
            if (!(event instanceof MouseEvent) || event.defaultPrevented || event.button !== 0) {
                return;
            }
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                return;
            }
            const { target } = event;
            if (!(target instanceof Element)) {
                return;
            }
            if (target.closest('button, input, select, textarea, summary, form, [role="button"], theme-quick-add-modal')) {
                return;
            }
            const card = target.closest('theme-product-card');
            const link = target.closest('a[href]');
            if (!card || !link || link.hasAttribute('download') || (link.target && link.target !== '_self')) {
                return;
            }
            const { productId, productUrl } = card.dataset;
            if (!productId || !productUrl) {
                return;
            }
            const productURL = new URL(productUrl, window.location.href);
            if (link.origin !== productURL.origin || link.pathname !== productURL.pathname) {
                return;
            }
            const item = card.closest('li[data-infinite-page]');
            if (!item)
                return;
            this.#pendingNavigationAnchor = item;
            queueMicrotask(() => {
                if (event.defaultPrevented && this.#pendingNavigationAnchor === item) {
                    this.#pendingNavigationAnchor = null;
                }
            });
        };
        #handlePageHide = () => {
            if (window.Shopline.designMode || !this.isConnected) {
                return;
            }
            this.#cancelPendingRestore();
            const anchor = this.#pendingNavigationAnchor || this.#findVisibleItem();
            this.#pendingNavigationAnchor = null;
            this.#writeRestoreState(anchor);
            const page = anchor ? this.#mountedPages.get(Number(anchor.dataset.infinitePage)) : null;
            if (page) {
                persistCollectionPageCache(page.snapshot);
            }
        };
        #writeRestoreState(item) {
            if (!item || !this.#contentWrapper || getCollectionQueryKey() !== this.#queryKey) {
                return;
            }
            const productId = item.querySelector('theme-product-card[data-product-id]')?.dataset.productId;
            const anchorPage = Number(item.dataset.infinitePage);
            const page = this.#mountedPages.get(anchorPage);
            if (!page) {
                return;
            }
            const itemIndex = page.nodes.indexOf(item);
            if (itemIndex < 0) {
                return;
            }
            writeCollectionRestoreState({
                version: 4,
                queryKey: this.#queryKey,
                section: this.dataset.section || '',
                pageSize: this.#pageSize,
                anchorPage,
                itemIndex,
                maxVisitedPage: this.#maxVisitedPage,
                maxVisitedOffset: this.#maxVisitedOffset,
                maxVisitedCount: this.#maxVisitedCount,
                total: this.#total,
                ...(productId ? { productId } : {}),
                viewportTop: item.getBoundingClientRect().top,
                viewportLeft: item.getBoundingClientRect().left,
                scrollY: window.scrollY,
            });
        }
        #findVisibleItem() {
            const items = this.#contentWrapper ? this.#getListItems(this.#contentWrapper) : [];
            for (const item of items) {
                const rect = item.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < window.innerHeight) {
                    return item;
                }
            }
            return null;
        }
        #findViewportAnchor() {
            const visible = this.#findVisibleItem();
            if (visible) {
                return visible;
            }
            const items = this.#contentWrapper ? this.#getListItems(this.#contentWrapper) : [];
            let nearest = null;
            let nearestDistance = Number.POSITIVE_INFINITY;
            for (const item of items) {
                const rect = item.getBoundingClientRect();
                const distance = rect.bottom <= 0 ? Math.abs(rect.bottom) : Math.abs(rect.top - window.innerHeight);
                if (distance < nearestDistance) {
                    nearest = item;
                    nearestDistance = distance;
                }
            }
            return nearest;
        }
        #cancelPendingRestore() {
            this.#restorePending = false;
            this.#clearRestoreViewport();
            this.#releaseScrollRestoration(this.#scrollRestorationOwner);
            const owner = this.#abortController;
            if (!owner) {
                return;
            }
            owner.abort();
        }
        #isOperationStale(generation, signal) {
            return generation !== this.#generation || signal.aborted || getCollectionQueryKey() !== this.#queryKey;
        }
        async #resetInitialScroll() {
            const generation = this.#generation;
            const controller = new AbortController();
            this.#abortController = controller;
            this.#lockScrollRestoration(controller);
            try {
                window.scrollTo({ top: 0, behavior: 'auto' });
                await waitForNextFrame();
                if (!this.#isOperationStale(generation, controller.signal)) {
                    window.scrollTo({ top: 0, behavior: 'auto' });
                }
            }
            finally {
                this.#releaseScrollRestoration(controller);
                if (generation === this.#generation) {
                    this.#abortController = null;
                    this.#clearRestoreViewport();
                    this.#setupObservers();
                }
            }
        }
        async #restoreIfNeeded({ resetOnMiss = false } = {}) {
            if (window.Shopline.designMode) {
                this.#restorePending = false;
                this.#clearRestoreViewport();
                this.#setupObservers();
                return;
            }
            const state = readCollectionRestoreState();
            if (!this.#isRestoreStateValid(state)) {
                this.#restorePending = false;
                this.#clearRestoreViewport();
                if (resetOnMiss) {
                    clearCollectionRestoreState();
                    this.#resetInitialScroll();
                }
                else {
                    this.#setupObservers();
                }
                return;
            }
            this.#restorePending = true;
            const generation = this.#generation;
            const controller = new AbortController();
            const restoreTimeout = window.setTimeout(() => controller.abort(), collectionRestoreTimeout);
            this.#abortController = controller;
            this.#lockScrollRestoration(controller);
            this.#setLoading(true);
            let keepScrollRestoration = false;
            try {
                if (!this.#mountedPages.has(state.anchorPage)) {
                    const pageResponse = await this.#getPageResponse(state.anchorPage, controller.signal);
                    if (this.#isOperationStale(generation, controller.signal)) {
                        return;
                    }
                    this.mountPage(pageResponse, 'replace');
                }
                this.#restoreMaxVisitedState(state);
                this.#syncEdgeControls();
                await this.#restoreScrollPosition(state, generation, controller.signal);
                if (!this.#isOperationStale(generation, controller.signal)) {
                    this.#restorePending = false;
                    keepScrollRestoration = true;
                }
            }
            catch (error) {
                if (!(error instanceof DOMException && error.name === 'AbortError')) {
                    console.error('Failed to restore collection list:', error);
                    clearCollectionRestoreState();
                }
            }
            finally {
                window.clearTimeout(restoreTimeout);
                if (this.#isOperationStale(generation, controller.signal)) {
                    this.#restorePending = false;
                }
                if (!keepScrollRestoration) {
                    this.#releaseScrollRestoration(controller);
                }
                this.#restorePending = false;
                if (generation === this.#generation) {
                    this.#abortController = null;
                    this.#setLoading(false);
                    this.#clearRestoreViewport();
                    if (keepScrollRestoration) {
                        this.#setupObserversAfterUserScroll();
                    }
                    else {
                        this.#setupObservers();
                    }
                }
            }
        }
        async #loadNextPage() {
            const queryKey = getCollectionQueryKey();
            if (!this.isConnected || this.#abortController || !this.#contentWrapper || queryKey !== this.#queryKey) {
                return;
            }
            if (this.#restorePending) {
                return;
            }
            const edge = this.#lastMountedPage;
            if (!edge || edge.snapshot.currentCount >= edge.snapshot.total) {
                return;
            }
            const page = edge.snapshot.page + 1;
            const generation = this.#generation;
            const controller = new AbortController();
            let didMount = false;
            let continueForward = false;
            this.#abortController = controller;
            this.#setLoading(true);
            try {
                const pageResponse = await this.#getPageResponse(page, controller.signal);
                if (this.#isOperationStale(generation, controller.signal) || this.#mountedPages.has(page)) {
                    return;
                }
                const mounted = this.mountPage(pageResponse, 'append');
                didMount = true;
                if (page > this.#maxVisitedPage) {
                    this.#recordMaxVisitedPage(pageResponse.snapshot);
                }
                this.#syncEdgeControls();
                const anchor = this.#findVisibleItem();
                if (anchor) {
                    this.#writeRestoreState(anchor);
                }
                continueForward = mounted.productCount === 0 && mounted.snapshot.currentCount < mounted.snapshot.total;
            }
            catch (error) {
                if (!(error instanceof DOMException && error.name === 'AbortError')) {
                    console.error(`Failed to load collection page ${page}:`, error);
                }
            }
            finally {
                if (generation === this.#generation) {
                    this.#abortController = null;
                    this.#setLoading(false);
                    if (didMount) {
                        this.#setupObservers();
                    }
                    if (continueForward) {
                        queueMicrotask(() => this.#loadNextPage());
                    }
                }
            }
        }
        async #loadPreviousPage() {
            const queryKey = getCollectionQueryKey();
            const edge = this.#firstMountedPage;
            if (!this.isConnected ||
                this.#abortController ||
                this.#restorePending ||
                !this.#contentWrapper ||
                !edge ||
                edge.snapshot.page <= 1 ||
                queryKey !== this.#queryKey) {
                return;
            }
            const page = edge.snapshot.page - 1;
            const generation = this.#generation;
            const controller = new AbortController();
            let didMount = false;
            this.#abortController = controller;
            this.#contentWrapper.setAttribute('aria-busy', 'true');
            try {
                const pageResponse = await this.#getPageResponse(page, controller.signal);
                if (this.#isOperationStale(generation, controller.signal) || this.#mountedPages.has(page)) {
                    return;
                }
                this.mountPage(pageResponse, 'prepend');
                didMount = true;
                this.#syncEdgeControls();
                const anchor = this.#findVisibleItem();
                if (anchor) {
                    this.#writeRestoreState(anchor);
                }
            }
            catch (error) {
                if (!(error instanceof DOMException && error.name === 'AbortError')) {
                    console.error(`Failed to load collection page ${page}:`, error);
                }
            }
            finally {
                if (generation === this.#generation) {
                    this.#abortController = null;
                    this.#contentWrapper?.removeAttribute('aria-busy');
                    if (didMount) {
                        this.#setupObservers();
                    }
                }
            }
        }
        async #getPageResponse(page, signal) {
            const cached = readCollectionPageCache(this.#queryKey, this.dataset.section || '', this.#pageSize, page, this.#total);
            if (cached) {
                return { snapshot: cached };
            }
            const response = await this.#fetchPage(page, signal);
            scheduleCollectionPageCache(response.snapshot);
            return response;
        }
        async #fetchPage(page, signal) {
            const queryKey = this.#queryKey;
            const section = this.dataset.section || '';
            const pageSize = this.#pageSize;
            const url = new URL(window.location.href);
            url.searchParams.set('page_num', String(page));
            url.searchParams.set('page_size', String(pageSize));
            url.searchParams.set('section_id', section);
            const response = await fetch(url.toString(), { signal });
            if (!response.ok) {
                throw new Error(`Collection page request failed with ${response.status}`);
            }
            const parsedHTML = new DOMParser().parseFromString(await response.text(), 'text/html');
            const responseHost = this.#findResponseHost(parsedHTML);
            const contentSelector = this.dataset.contentWrapperSelector;
            const content = responseHost && contentSelector ? responseHost.querySelector(contentSelector) : null;
            const pagination = responseHost ? this.#getPaginationSnapshot(responseHost) : null;
            if (!responseHost || !content || !pagination || !isValidPaginationSnapshot(pagination, page, section, pageSize)) {
                throw new Error(`Invalid collection page ${page} response`);
            }
            return {
                snapshot: {
                    version: 1,
                    queryKey,
                    ...pagination,
                    listHTML: content.innerHTML,
                    loadingHTML: this.#getLoadingHTML(responseHost, this.dataset.loadingElementSelector),
                    loadingButtonHTML: this.#getLoadingHTML(responseHost, this.dataset.loadingBtnElementSelector),
                },
                content,
            };
        }
        #registerInitialPage(cache = true) {
            if (!this.#contentWrapper) {
                return;
            }
            this.#clearGridOffset();
            const pagination = this.#getPaginationSnapshot(this);
            if (!pagination) {
                return;
            }
            const snapshot = {
                version: 1,
                queryKey: this.#queryKey,
                ...pagination,
                listHTML: this.#contentWrapper.innerHTML,
                loadingHTML: this.#getLoadingHTML(this, this.dataset.loadingElementSelector),
                loadingButtonHTML: this.#getLoadingHTML(this, this.dataset.loadingBtnElementSelector),
            };
            const nodes = this.#getListItems(this.#contentWrapper);
            this.#preparePageNodes(nodes, snapshot.page);
            this.#mountedPages.clear();
            this.#mountedPages.set(snapshot.page, {
                snapshot,
                nodes,
                productCount: this.#countProducts(nodes),
            });
            this.#recordMaxVisitedPage(snapshot);
            if (cache) {
                scheduleCollectionPageCache(snapshot);
            }
        }
        mountPage(response, direction) {
            const { snapshot } = response;
            if (!this.#contentWrapper ||
                !isValidPaginationSnapshot(snapshot, snapshot.page, this.dataset.section || '', this.#pageSize)) {
                throw new Error(`Cannot mount collection page ${snapshot.page}`);
            }
            const existing = this.#mountedPages.get(snapshot.page);
            if (existing) {
                return existing;
            }
            const anchor = direction === 'replace' || this.#restorePending ? null : this.#findViewportAnchor();
            const anchorRect = anchor?.getBoundingClientRect();
            const phaseAnchors = direction === 'replace' || this.#restorePending
                ? []
                : this.#mountedPageNumbers.flatMap((page) => {
                    const node = this.#mountedPages.get(page)?.nodes.find((item) => item.isConnected);
                    return node ? [{ node, left: node.getBoundingClientRect().left }] : [];
                });
            this.#clearGridOffset();
            const nodes = this.#createPageNodes(response);
            const fragment = document.createDocumentFragment();
            fragment.append(...nodes);
            if (direction === 'replace') {
                this.#contentWrapper.replaceChildren(fragment);
                this.#mountedPages.clear();
            }
            else if (direction === 'prepend') {
                this.#contentWrapper.insertBefore(fragment, this.#contentWrapper.firstChild);
            }
            else {
                this.#contentWrapper.append(fragment);
            }
            const mounted = {
                snapshot,
                nodes,
                productCount: this.#countProducts(nodes),
            };
            this.#mountedPages.set(snapshot.page, mounted);
            this.#trimMountedPages(direction, anchor);
            const phaseAnchor = phaseAnchors.find(({ node }) => node.isConnected);
            this.#preserveGridPhase(phaseAnchor?.node || anchor, phaseAnchor?.left ?? anchorRect?.left);
            this.#correctViewportAnchor(anchor, anchorRect?.top);
            return mounted;
        }
        #createPageNodes({ snapshot, content }) {
            let source;
            if (content) {
                source = content;
            }
            else {
                const template = document.createElement('template');
                template.innerHTML = snapshot.listHTML;
                source = template.content;
            }
            const nodes = this.#getListItems(source);
            this.#preparePageNodes(nodes, snapshot.page);
            return nodes;
        }
        #getListItems(source) {
            return Array.from(source.children).filter((node) => node instanceof HTMLElement && node.tagName === 'LI' && !node.hasAttribute('data-infinite-grid-offset'));
        }
        #preparePageNodes(nodes, page) {
            const pageLinks = new Set(nodes.flatMap((node) => Array.from(node.querySelectorAll('link[rel="stylesheet"]'))));
            const knownStyles = new Set(Array.from(document.querySelectorAll('link[rel="stylesheet"][href]'))
                .filter((link) => !pageLinks.has(link))
                .map((link) => link.href));
            pageLinks.forEach((link) => {
                const stylesheet = link;
                if (!stylesheet.href || knownStyles.has(stylesheet.href)) {
                    stylesheet.remove();
                    return;
                }
                knownStyles.add(stylesheet.href);
                document.head.append(stylesheet);
            });
            nodes.forEach((node) => {
                node.dataset.infinitePage = String(page);
            });
        }
        #countProducts(nodes) {
            return nodes.reduce((count, node) => count + node.querySelectorAll('theme-product-card').length, 0);
        }
        #trimMountedPages(direction, anchor) {
            if (direction === 'replace') {
                return;
            }
            const anchorPage = Number(anchor?.dataset.infinitePage);
            while (this.#mountedProductCount > collectionMountedProductLimit && this.#mountedPages.size > 1) {
                const candidate = direction === 'append' ? this.#firstMountedPage : this.#lastMountedPage;
                if (!candidate || candidate.snapshot.page === anchorPage) {
                    return;
                }
                candidate.nodes.forEach((node) => node.remove());
                this.#mountedPages.delete(candidate.snapshot.page);
            }
        }
        #correctViewportAnchor(anchor, previousTop) {
            if (!anchor?.isConnected || previousTop === undefined) {
                return;
            }
            const delta = anchor.getBoundingClientRect().top - previousTop;
            if (Math.abs(delta) > 1) {
                window.scrollBy({ top: delta, behavior: 'auto' });
            }
        }
        #preserveGridPhase(anchor, previousLeft) {
            if (!anchor?.isConnected || previousLeft === undefined) {
                return;
            }
            const columns = this.#getGridColumnCount();
            for (let offset = 0; offset < columns; offset += 1) {
                this.#setGridOffset(offset, columns);
                if (Math.abs(anchor.getBoundingClientRect().left - previousLeft) <= 1) {
                    return;
                }
            }
            this.#clearGridOffset();
        }
        #getGridColumnCount() {
            const columns = this.#contentWrapper ? getComputedStyle(this.#contentWrapper).gridTemplateColumns : '';
            return Math.max(1, columns.split(' ').filter(Boolean).length);
        }
        #setGridOffset(offset, columns) {
            if (!this.#contentWrapper || offset < 1) {
                this.#clearGridOffset();
                return;
            }
            if (!this.#gridOffsetElement) {
                const element = document.createElement('li');
                element.dataset.infiniteGridOffset = '';
                element.setAttribute('aria-hidden', 'true');
                element.setAttribute('role', 'presentation');
                Object.assign(element.style, {
                    border: '0',
                    height: '0',
                    minHeight: '0',
                    margin: '0',
                    padding: '0',
                    pointerEvents: 'none',
                    visibility: 'hidden',
                });
                this.#gridOffsetElement = element;
            }
            this.#gridOffsetElement.style.gridColumn = `span ${offset}`;
            this.#contentWrapper.prepend(this.#gridOffsetElement);
            this.#gridOffsetColumnCount = columns;
        }
        #clearGridOffset() {
            this.#gridOffsetElement?.remove();
            this.#gridOffsetElement = null;
            this.#gridOffsetColumnCount = 0;
        }
        #recordMaxVisitedPage(snapshot) {
            this.#maxVisitedPage = snapshot.page;
            this.#maxVisitedOffset = snapshot.currentOffset;
            this.#maxVisitedCount = snapshot.currentCount;
            this.#syncPaginationSnapshot(snapshot);
        }
        #restoreMaxVisitedState(state) {
            this.#maxVisitedPage = state.maxVisitedPage;
            this.#maxVisitedOffset = state.maxVisitedOffset;
            this.#maxVisitedCount = state.maxVisitedCount;
            Object.assign(this.dataset, {
                currentPage: String(state.maxVisitedPage),
                currentOffset: String(state.maxVisitedOffset),
                currentCount: String(state.maxVisitedCount),
                total: String(state.total),
            });
        }
        #isRestoreStateValid(state) {
            return !!(state &&
                state.queryKey === this.#queryKey &&
                state.section === (this.dataset.section || '') &&
                state.pageSize === this.#pageSize &&
                state.total === this.#total &&
                state.anchorPage <= Math.ceil(state.total / state.pageSize));
        }
        async #restoreScrollPosition(state, generation, signal) {
            await waitForNextFrame();
            if (this.#isOperationStale(generation, signal)) {
                return;
            }
            await waitForNextFrame();
            if (this.#isOperationStale(generation, signal)) {
                return;
            }
            if (document.fonts?.ready) {
                await Promise.race([
                    document.fonts.ready,
                    new Promise((resolve) => {
                        window.setTimeout(resolve, 300);
                    }),
                ]);
                if (this.#isOperationStale(generation, signal)) {
                    return;
                }
            }
            const productItem = state.productId
                ? Array.from(this.querySelectorAll('theme-product-card'))
                    .find((element) => element.dataset.productId === state.productId)
                    ?.closest('li[data-infinite-page]')
                : null;
            const page = this.#mountedPages.get(state.anchorPage);
            const item = productItem || (page ? page.nodes[state.itemIndex] || page.nodes[0] : null);
            if (!item) {
                this.#clearRestoreViewport();
                return;
            }
            if (this.#isOperationStale(generation, signal)) {
                return;
            }
            while (Math.abs(item.getBoundingClientRect().left - state.viewportLeft) > 1) {
                const previousPage = (this.#firstMountedPage?.snapshot.page || state.anchorPage) - 1;
                if (previousPage < 1 || this.#mountedProductCount + this.#pageSize > collectionMountedProductLimit) {
                    break;
                }
                const pageResponse = await this.#getPageResponse(previousPage, signal);
                if (this.#isOperationStale(generation, signal)) {
                    return;
                }
                this.mountPage(pageResponse, 'prepend');
                this.#syncEdgeControls();
            }
            while (!this.#isOperationStale(generation, signal)) {
                const targetScrollTop = window.scrollY + item.getBoundingClientRect().top - state.viewportTop;
                const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                let direction = null;
                if (targetScrollTop < 0)
                    direction = 'prepend';
                else if (targetScrollTop > maxScroll)
                    direction = 'append';
                if (!direction) {
                    break;
                }
                const pageNumber = direction === 'append'
                    ? (this.#lastMountedPage?.snapshot.page || state.anchorPage) + 1
                    : (this.#firstMountedPage?.snapshot.page || state.anchorPage) - 1;
                if (pageNumber < 1 ||
                    pageNumber > state.maxVisitedPage ||
                    this.#mountedProductCount + this.#pageSize > collectionMountedProductLimit) {
                    break;
                }
                const pageResponse = await this.#getPageResponse(pageNumber, signal);
                if (this.#isOperationStale(generation, signal)) {
                    return;
                }
                this.mountPage(pageResponse, direction);
                this.#syncEdgeControls();
            }
            if (this.#isOperationStale(generation, signal)) {
                return;
            }
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const targetScrollTop = window.scrollY + item.getBoundingClientRect().top - state.viewportTop;
            window.scrollTo({ top: Math.min(Math.max(0, targetScrollTop), maxScroll), behavior: 'auto' });
            await waitForNextFrame();
            if (this.#isOperationStale(generation, signal)) {
                return;
            }
            const correction = item.getBoundingClientRect().top - state.viewportTop;
            if (Math.abs(correction) > 1) {
                window.scrollBy({ top: correction, behavior: 'auto' });
                await waitForNextFrame();
            }
            const rect = item.getBoundingClientRect();
            if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
                if (this.#isOperationStale(generation, signal)) {
                    return;
                }
                item.scrollIntoView({ block: 'center', behavior: 'auto' });
                await waitForNextFrame();
            }
        }
        #findResponseHost(parsedHTML) {
            return (Array.from(parsedHTML.querySelectorAll('theme-infinite-scroll')).find((host) => host.dataset.section === this.dataset.section) || null);
        }
        #getPaginationSnapshot(responseHost) {
            const snapshot = {
                page: Number(responseHost.dataset.currentPage),
                currentOffset: Number(responseHost.dataset.currentOffset),
                currentCount: Number(responseHost.dataset.currentCount),
                total: Number(responseHost.dataset.total),
                pageSize: Number(responseHost.dataset.pageSize),
                section: responseHost.dataset.section || '',
            };
            return isValidPaginationSnapshot(snapshot, snapshot.page, snapshot.section, snapshot.pageSize) ? snapshot : null;
        }
        #syncPaginationSnapshot(snapshot) {
            Object.assign(this.dataset, {
                currentPage: String(snapshot.page),
                currentOffset: String(snapshot.currentOffset),
                currentCount: String(snapshot.currentCount),
                total: String(snapshot.total),
                pageSize: String(snapshot.pageSize),
                section: snapshot.section,
            });
        }
        #getLoadingHTML(responseHost, selector) {
            return selector ? responseHost.querySelector(selector)?.innerHTML || '' : '';
        }
        #syncLoadingHTML(loadingHTML, loadingButtonHTML) {
            [
                [this.dataset.loadingElementSelector, loadingHTML],
                [this.dataset.loadingBtnElementSelector, loadingButtonHTML],
            ].forEach(([selector, html]) => {
                if (!selector) {
                    return;
                }
                const current = this.querySelector(selector);
                if (current) {
                    current.innerHTML = html || '';
                }
            });
        }
        #syncElements() {
            const { contentWrapperSelector, buttonSelector, buttonWrapperSelector } = this.dataset;
            this.#contentWrapper = contentWrapperSelector ? this.querySelector(contentWrapperSelector) : null;
            this.#button = buttonSelector ? this.querySelector(buttonSelector) : null;
            this.#buttonWrapper = buttonWrapperSelector ? this.querySelector(buttonWrapperSelector) : null;
        }
        #setupObservers() {
            this.#forwardObserver?.disconnect();
            this.#backwardObserver?.disconnect();
            this.#syncEdgeControls();
            const firstPage = this.#firstMountedPage;
            const firstNode = firstPage?.nodes.find((node) => node.isConnected);
            if (!this.#backwardObserverDeferred && firstPage && firstPage.snapshot.page > 1 && firstNode) {
                if (!this.#backwardObserver) {
                    this.#backwardObserver = new IntersectionObserver(this.#handleBackwardIntersection, {
                        threshold: 0,
                        rootMargin: '600px 0px 0px',
                    });
                }
                this.#backwardObserver.observe(firstNode);
            }
            const sentinel = this.querySelector('.infinite-scroll-flag');
            if (this.#usesButton || this.#isForwardEdgeAtEnd || !this.#contentWrapper || !sentinel) {
                return;
            }
            if (!this.#forwardObserver) {
                this.#forwardObserver = new IntersectionObserver(this.#handleIntersection, {
                    threshold: 0,
                    rootMargin: '0px 0px 600px',
                });
            }
            this.#forwardObserver.observe(sentinel);
        }
        #setupObserversAfterUserScroll() {
            this.#observerResumeController?.abort();
            const controller = new AbortController();
            const resume = () => {
                if (controller.signal.aborted)
                    return;
                this.#observerResumeController = null;
                this.#backwardObserverDeferred = false;
                controller.abort();
                this.#setupObservers();
            };
            this.#observerResumeController = controller;
            this.#backwardObserverDeferred = true;
            ['scroll', 'touchmove', 'wheel', 'keydown'].forEach((eventName) => {
                window.addEventListener(eventName, resume, { passive: true, signal: controller.signal });
            });
            this.#setupObservers();
        }
        #syncEdgeControls() {
            const edge = this.#lastMountedPage;
            if (edge) {
                this.#syncLoadingHTML(edge.snapshot.loadingHTML, edge.snapshot.loadingButtonHTML);
            }
            this.#updateControls();
        }
        #lockScrollRestoration(owner) {
            if (this.#previousScrollRestoration !== null) {
                return;
            }
            const bootstrappedRestoration = document.documentElement.dataset.collectionScrollRestoration;
            this.#previousScrollRestoration =
                bootstrappedRestoration === 'auto' || bootstrappedRestoration === 'manual'
                    ? bootstrappedRestoration
                    : window.history.scrollRestoration;
            this.#scrollRestorationOwner = owner;
            window.history.scrollRestoration = 'manual';
        }
        #releaseScrollRestoration(owner) {
            if (!owner || owner !== this.#scrollRestorationOwner || this.#previousScrollRestoration === null) {
                return;
            }
            window.history.scrollRestoration = this.#previousScrollRestoration;
            this.#previousScrollRestoration = null;
            this.#scrollRestorationOwner = null;
            delete document.documentElement.dataset.collectionScrollRestoration;
        }
        #stop() {
            this.#forwardObserver?.disconnect();
            this.#backwardObserver?.disconnect();
            this.#observerResumeController?.abort();
            this.#observerResumeController = null;
            this.#backwardObserverDeferred = false;
            this.#restorePending = false;
            this.#releaseScrollRestoration(this.#scrollRestorationOwner);
            this.#abortController?.abort();
            this.#abortController = null;
            this.#contentWrapper?.removeAttribute('aria-busy');
            this.#clearGridOffset();
            this.#setLoading(false);
            this.#clearRestoreViewport();
        }
        #clearRestoreViewport() {
            const root = document.documentElement;
            this.style.removeProperty('min-height');
            root.style.removeProperty('min-height');
            root.style.removeProperty('--collection-restore-min-height');
            delete root.dataset.collectionRestorePending;
        }
        #setLoading(loading) {
            const loadingElement = this.dataset.loadingElementSelector
                ? this.querySelector(this.dataset.loadingElementSelector)
                : null;
            const activeClass = this.dataset.loadingActiveClass;
            if (loadingElement && activeClass) {
                loadingElement.classList.toggle(activeClass, loading);
            }
            this.#button?.classList.toggle('disabled', loading);
            this.#button?.classList.toggle('loading', loading);
            this.#button?.toggleAttribute('aria-disabled', loading);
        }
        #updateControls() {
            const isLastPage = this.#isForwardEdgeAtEnd;
            this.#buttonWrapper?.classList.toggle('hidden', isLastPage);
            if (isLastPage) {
                this.#forwardObserver?.disconnect();
            }
        }
        get #usesButton() {
            return this.dataset.enableInfiniteScrollButton === 'true';
        }
        get #pageSize() {
            const pageSize = Number(this.dataset.pageSize);
            return Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 1;
        }
        get #total() {
            const total = Number(this.dataset.total);
            return Number.isFinite(total) && total >= 0 ? total : 0;
        }
        get #mountedPageNumbers() {
            return Array.from(this.#mountedPages.keys()).sort((left, right) => left - right);
        }
        get #firstMountedPage() {
            const page = this.#mountedPageNumbers[0];
            return page === undefined ? null : this.#mountedPages.get(page) || null;
        }
        get #lastMountedPage() {
            const pages = this.#mountedPageNumbers;
            const page = pages[pages.length - 1];
            return page === undefined ? null : this.#mountedPages.get(page) || null;
        }
        get #mountedProductCount() {
            return Array.from(this.#mountedPages.values()).reduce((count, page) => count + page.productCount, 0);
        }
        get #isForwardEdgeAtEnd() {
            const edge = this.#lastMountedPage;
            return !edge || edge.snapshot.currentCount >= edge.snapshot.total;
        }
    }
    customElements.define('theme-infinite-scroll', InfiniteScroll);
});
