/**
 * SpaceVanta Home Catalog Shelf (L5@v01)
 * Route A+ (card <a> -> PDP, 44x44px [+] -> single-SKU 2.5s idempotent add / multi-SKU SVRootPortal sheet).
 * 0 Hot / 0 GLB, passive market fallback (HK · HKD · English), 3s timeout degradation, 6 kill-switches.
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var TOAST_MS = 2500;

  function readQueryFlag(key) {
    var search = (global.location && global.location.search) || '';
    var hash = (global.location && global.location.hash) || '';
    var combined = search + '&' + (hash.indexOf('?') >= 0 ? hash.slice(hash.indexOf('?') + 1) : '');
    var re = new RegExp('(?:^|[?&])' + key + '=([^&#]*)');
    var m = combined.match(re);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function applyKillSwitches(root) {
    if (readQueryFlag('sv_motion') === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }
    if (readQueryFlag('sv_season') === 'off') {
      document.documentElement.setAttribute('data-sv-season', 'off');
      root.setAttribute('data-sv-season-active', 'false');
    }
    if (readQueryFlag('sv_agent') === 'off') {
      var g0 = document.querySelector('[data-sv-agent-slot]');
      if (g0) g0.setAttribute('hidden', '');
    }
  }

  function emitEvent(name, detail) {
    try {
      global.dispatchEvent(new CustomEvent('sv:telemetry', {
        detail: { event: name, payload: detail || {} }
      }));
    } catch (e) {}
  }

  function resolveMarketContext() {
    var sv = global.SpaceVanta || global.SV;
    var m = (sv && sv.market && typeof sv.market.get === 'function') ? sv.market.get() : null;
    var code = (m && (m.code || m.key)) ? String(m.code || m.key).toUpperCase() : 'HK';
    var currency = (m && m.currency) ? String(m.currency).toUpperCase() : 'HKD';
    var lang = (m && m.langLabel) ? String(m.langLabel) : 'English';
    return { code: code, currency: currency, lang: lang };
  }

  function initShelf(root) {
    if (!root || root.getAttribute('data-sv-init') === 'true') return;
    root.setAttribute('data-sv-init', 'true');
    applyKillSwitches(root);

    var state = 'shelf_idle';
    function setState(next) {
      state = next;
      root.setAttribute('data-sv-state', next);
    }

    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
    var liveEl = document.querySelector('[data-sv-sr-live]') || root.querySelector('[data-sv-shelf-live]');
    var noticeEl = root.querySelector('[data-sv-shelf-notice]');
    var currencyEl = root.querySelector('[data-sv-slot="currency_disclosure"]');

    function announce(msg) {
      var sv = global.SpaceVanta || global.SV;
      if (sv && sv.kit && sv.kit.toast && typeof sv.kit.toast.announce === 'function') {
        sv.kit.toast.announce(msg);
        return;
      }
      if (liveEl) {
        liveEl.textContent = '';
        liveEl.textContent = msg;
      }
    }

    function showToast(msg) {
      var sv = global.SpaceVanta || global.SV;
      if (sv && sv.kit && sv.kit.toast && typeof sv.kit.toast.show === 'function') {
        sv.kit.toast.show(msg);
        return;
      }
      announce(msg);
    }

    function updateCurrencyDisclosure() {
      if (!currencyEl) return;
      var ctx = resolveMarketContext();
      currencyEl.textContent = '';
      currencyEl.appendChild(document.createTextNode(
        'Prices shown and charged in ' + ctx.currency +
        ' (' + ctx.code + ' · ' + ctx.lang + '). Processed via Stripe with automatic HKD settlement by '
      ));
      var brandSpan = document.createElement('span');
      brandSpan.setAttribute('translate', 'no');
      brandSpan.className = 'notranslate';
      brandSpan.textContent = 'Space Vanta';
      currencyEl.appendChild(brandSpan);
      currencyEl.appendChild(document.createTextNode('.'));
    }
    updateCurrencyDisclosure();
    global.addEventListener('sv:market', updateCurrencyDisclosure);

    /* ---- Tab switching (all 3 panels stay in SSR DOM) ---- */
    function selectTab(catKey, focusTab) {
      for (var i = 0; i < tabs.length; i++) {
        var t = tabs[i];
        var isMatch = t.getAttribute('data-cat-key') === catKey;
        t.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        t.setAttribute('tabindex', isMatch ? '0' : '-1');
        if (isMatch && focusTab) t.focus();
      }
      for (var j = 0; j < panels.length; j++) {
        var p = panels[j];
        var matchPanel = p.getAttribute('data-cat-panel') === catKey;
        if (matchPanel) {
          p.classList.remove('sv-shelf__panel--inactive');
          p.removeAttribute('aria-hidden');
        } else {
          p.classList.add('sv-shelf__panel--inactive');
          p.setAttribute('aria-hidden', 'true');
        }
      }
      setState('category_switched');
      var ctx = resolveMarketContext();
      emitEvent('shelf.tab_switched', { market: ctx.code, catKey: catKey });
      setState('shelf_idle');
    }

    for (var ti = 0; ti < tabs.length; ti++) {
      tabs[ti].addEventListener('click', function () {
        selectTab(this.getAttribute('data-cat-key'), false);
      });
      tabs[ti].addEventListener('keydown', function (e) {
        var idx = tabs.indexOf(this);
        var nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        else return;
        e.preventDefault();
        selectTab(tabs[nextIdx].getAttribute('data-cat-key'), true);
      });
    }

    /* ---- Quick Select Sheet (Global SVRootPortal + Standalone Shopline Fallback) ---- */
    var qsEl = document.getElementById('sv-cart-quick-select') || root.querySelector('[data-sv-quick-select]');
    var backdropEl = document.querySelector('[data-sv-qs-backdrop]');
    var portal = null;
    var qsState = { skuId: '', variantId: '', qty: 1, pdpUrl: '#home-catalog-shelf', triggerBtn: null };

    function forceClosedState() {
      if (qsEl) {
        qsEl.setAttribute('hidden', '');
        qsEl.setAttribute('data-sv-open', 'false');
        qsEl.style.display = 'none';
      }
      if (backdropEl) {
        backdropEl.setAttribute('hidden', '');
        backdropEl.setAttribute('data-sv-open', 'false');
        backdropEl.style.display = 'none';
      }
    }

    function closeQuickSelect(reason) {
      if (portal && portal.getActiveSlot && portal.getActiveSlot() === 'shelf-quick-select') {
        portal.close(reason || 'close');
        return;
      }
      var anchor = qsState.triggerBtn;
      forceClosedState();
      setState('shelf_idle');
      if (anchor && typeof anchor.focus === 'function' && document.contains(anchor)) {
        anchor.focus();
      }
    }

    forceClosedState();

    if (qsEl && global.SVRootPortal && typeof global.SVRootPortal.create === 'function') {
      portal = global.SVRootPortal.create({
        onOpen: function (slotId) {
          if (slotId === 'shelf-quick-select') {
            qsEl.removeAttribute('hidden');
            qsEl.setAttribute('data-sv-open', 'true');
            qsEl.style.display = '';
            setState('quick_select_sheet_open');
          }
        },
        onClose: function (slotId) {
          if (slotId === 'shelf-quick-select') {
            forceClosedState();
            setState('shelf_idle');
          }
        }
      });
      portal.registerSlot('shelf-quick-select', qsEl);
    }

    function openQuickSelect(triggerBtn) {
      if (!qsEl) return;
      qsEl.removeAttribute('hidden');
      qsEl.setAttribute('data-sv-open', 'true');
      qsEl.style.display = '';
      if (portal) {
        portal.open('shelf-quick-select', triggerBtn);
      } else {
        if (qsEl.parentNode !== document.body) {
          document.body.appendChild(qsEl);
        }
        if (backdropEl) {
          if (backdropEl.parentNode !== document.body) {
            document.body.appendChild(backdropEl);
          }
          backdropEl.removeAttribute('hidden');
          backdropEl.setAttribute('data-sv-open', 'true');
          backdropEl.style.display = '';
        }
        setState('quick_select_sheet_open');
        var closeBtn = qsEl.querySelector('[data-portal-close]');
        if (closeBtn) closeBtn.focus();
      }
    }

    function renderQuickSelect(cardEl, triggerBtn) {
      if (!qsEl) return;
      var skuId = cardEl.getAttribute('data-sku-id') || '';
      var title = cardEl.getAttribute('data-sku-title') || '';
      var price = cardEl.getAttribute('data-sku-price') || '';
      var pdpUrl = cardEl.getAttribute('data-pdp-url') || '#home-catalog-shelf';
      var variantsRaw = cardEl.getAttribute('data-variants') || '[]';
      var variants = [];
      try { variants = JSON.parse(variantsRaw); } catch (e) { variants = []; }

      qsState = { skuId: skuId, variantId: '', qty: 1, pdpUrl: pdpUrl, triggerBtn: triggerBtn };

      var titleEl = qsEl.querySelector('[data-sv-qs-title]');
      var priceEl = qsEl.querySelector('[data-sv-qs-price]');
      var varBox = qsEl.querySelector('[data-sv-qs-variants]');
      var qtyVal = qsEl.querySelector('[data-sv-qs-qty-val]');
      var pdpLink = qsEl.querySelector('[data-sv-qs-pdp]');
      var qsNotice = qsEl.querySelector('[data-sv-qs-notice]');

      if (titleEl) titleEl.textContent = title;
      if (priceEl) {
        if (price) {
          priceEl.textContent = price;
          priceEl.removeAttribute('hidden');
        } else {
          priceEl.textContent = '';
          priceEl.setAttribute('hidden', '');
        }
      }
      if (qtyVal) qtyVal.textContent = '1';
      if (pdpLink) pdpLink.setAttribute('href', pdpUrl);
      if (qsNotice) { qsNotice.textContent = ''; qsNotice.setAttribute('hidden', ''); }

      if (varBox) {
        varBox.textContent = '';
        var hasSoldOut = false;
        var firstAvailableId = '';
        for (var i = 0; i < variants.length; i++) {
          var v = variants[i];
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sv-qs-pill';
          btn.setAttribute('role', 'radio');
          btn.setAttribute('data-variant-id', String(v.id || ''));
          btn.textContent = v.available ? String(v.label || '') : (String(v.label || '') + ' (Sold out)');
          if (!v.available) {
            hasSoldOut = true;
            btn.disabled = true;
            btn.setAttribute('aria-disabled', 'true');
            btn.setAttribute('aria-checked', 'false');
          } else {
            if (!firstAvailableId) {
              firstAvailableId = String(v.id || '');
              btn.setAttribute('aria-checked', 'true');
            } else {
              btn.setAttribute('aria-checked', 'false');
            }
          }
          varBox.appendChild(btn);
        }
        qsState.variantId = firstAvailableId;
        if (hasSoldOut) setState('variant_sold_out_disabled');
      }

      var ctx = resolveMarketContext();
      emitEvent('shelf.quick_select_opened', { market: ctx.code, skuId: skuId });
      openQuickSelect(triggerBtn);
    }

    if (backdropEl) {
      backdropEl.addEventListener('click', function () {
        closeQuickSelect('backdrop');
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && qsEl && qsEl.getAttribute('data-sv-open') === 'true') {
        e.preventDefault();
        closeQuickSelect('escape');
      }
    });

    if (qsEl) {
      qsEl.addEventListener('click', function (e) {
        var target = e.target;
        var closeBtn = target && target.closest ? target.closest('[data-portal-close]') : null;
        if (closeBtn) {
          e.preventDefault();
          e.stopPropagation();
          closeQuickSelect('close_button');
          return;
        }
        var pill = target && target.closest ? target.closest('.sv-qs-pill') : null;
        if (pill && !pill.disabled) {
          var allPills = qsEl.querySelectorAll('.sv-qs-pill');
          for (var i = 0; i < allPills.length; i++) {
            allPills[i].setAttribute('aria-checked', allPills[i] === pill ? 'true' : 'false');
          }
          qsState.variantId = pill.getAttribute('data-variant-id') || '';
          return;
        }
        if (target && target.closest && target.closest('[data-sv-qs-qty-dec]')) {
          qsState.qty = Math.max(1, qsState.qty - 1);
          var qv1 = qsEl.querySelector('[data-sv-qs-qty-val]');
          if (qv1) qv1.textContent = String(qsState.qty);
          return;
        }
        if (target && target.closest && target.closest('[data-sv-qs-qty-inc]')) {
          qsState.qty = Math.min(20, qsState.qty + 1);
          var qv2 = qsEl.querySelector('[data-sv-qs-qty-val]');
          if (qv2) qv2.textContent = String(qsState.qty);
          return;
        }
        if (target && target.closest && target.closest('[data-sv-qs-submit]')) {
          if (!qsState.variantId) return;
          var qsNotice = qsEl.querySelector('[data-sv-qs-notice]');
          if (!global.SVCart) {
            if (qsNotice) {
              qsNotice.textContent = 'Bag service unavailable. Use View Full Product Details below.';
              qsNotice.removeAttribute('hidden');
            }
            setState('variant_fetch_degraded');
            return;
          }
          global.SVCart.add({
            skuId: qsState.skuId,
            variantId: qsState.variantId,
            title: qsState.title || '',
            qty: qsState.qty
          }).then(function (res) {
            if (res && res.deduped) return;
            if (res && res.ok) {
              var ctx = resolveMarketContext();
              emitEvent('shelf.quick_select_added', {
                market: ctx.code,
                skuId: qsState.skuId,
                variantId: qsState.variantId,
                qty: qsState.qty
              });
              closeQuickSelect('added');
              setState('cart_added_notice');
              showToast('Added to bag (' + qsState.qty + ')');
            } else {
              setState('variant_fetch_degraded');
              if (qsNotice) {
                qsNotice.textContent = 'Could not add right now. Open full product details to continue.';
                qsNotice.removeAttribute('hidden');
              }
            }
          });
        }
      });
    }

    /* ---- Card click & Route A+ [+] handler ---- */
    root.addEventListener('click', function (e) {
      var addBtn = e.target && e.target.closest ? e.target.closest('[data-sv-shelf-add]') : null;
      if (addBtn) {
        if (state === 'pricing_timeout_hidden') {
          return; // Native <a> fallback navigates directly to PDP
        }
        e.preventDefault();
        var cardEl = addBtn.closest('[data-sv-shelf-card]');
        if (!cardEl) return;
        var mode = addBtn.getAttribute('data-action');
        if (mode === 'quick-select') {
          renderQuickSelect(cardEl, addBtn);
          return;
        }
        // Single-variant direct idempotent add (2.5s lock)
        var skuId = cardEl.getAttribute('data-sku-id') || '';
        var variantId = cardEl.getAttribute('data-default-variant-id') || skuId;
        var skuTitle = cardEl.getAttribute('data-sku-title') || '';
        var skuMaker = cardEl.getAttribute('data-sku-maker') || 'SpaceVanta Verified Workshop';
        if (!global.SVCart) {
          setState('variant_fetch_degraded');
          if (noticeEl) {
            noticeEl.textContent = 'Quick add is temporarily unavailable. Select any product card to view details.';
            noticeEl.removeAttribute('hidden');
          }
          return;
        }
        setState('quick_add_dispatched');
        global.SVCart.add({ skuId: skuId, variantId: variantId, title: skuTitle, vendor: skuMaker, qty: 1 }).then(function (res) {
          if (res && res.deduped) return;
          if (res && res.ok) {
            var ctx = resolveMarketContext();
            emitEvent('shelf.quick_add_dispatched', {
              market: ctx.code,
              skuId: skuId,
              intentKey: res.intentKey
            });
            addBtn.setAttribute('data-added', 'true');
            var plusIcon = addBtn.querySelector('[data-icon-plus]');
            var checkIcon = addBtn.querySelector('[data-icon-check]');
            if (plusIcon) plusIcon.setAttribute('hidden', '');
            if (checkIcon) checkIcon.removeAttribute('hidden');
            setState('cart_added_notice');
            showToast('Added to bag');
            setTimeout(function () {
              addBtn.removeAttribute('data-added');
              if (plusIcon) plusIcon.removeAttribute('hidden');
              if (checkIcon) checkIcon.setAttribute('hidden', '');
            }, TOAST_MS);
          } else {
            setState('variant_fetch_degraded');
            if (noticeEl) {
              noticeEl.textContent = 'Quick add could not complete. Select the product card for full details.';
              noticeEl.removeAttribute('hidden');
            }
          }
        });
        return;
      }

      var cardLink = e.target && e.target.closest ? e.target.closest('.sv-shelf-card__link') : null;
      if (cardLink) {
        var c = cardLink.closest('[data-sv-shelf-card]');
        var ctx2 = resolveMarketContext();
        emitEvent('shelf.card_clicked', {
          market: ctx2.code,
          skuId: c ? c.getAttribute('data-sku-id') : ''
        });
      }
    });

    /* ---- Auto-Hydrate Unconfigured Shelf Cards from CatalogFeedAdapter + Live Worker Pool ---- */
    function enrichFromShoplineHandle(cardEl, handle) {
      if (!handle || !global.location || !/^https?:$/.test(global.location.protocol) || typeof fetch !== 'function') return;
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var t = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      fetch('/products/' + encodeURIComponent(handle) + '.js', {
        method: 'GET',
        credentials: 'same-origin',
        headers: { 'Accept': 'application/json' },
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        clearTimeout(t);
        return r.ok ? r.json() : null;
      }).then(function (prod) {
        if (!prod || typeof prod !== 'object') return;
        var featImg = prod.featured_image || (Array.isArray(prod.images) && prod.images[0]) || '';
        if (featImg && typeof featImg === 'object') featImg = featImg.src || featImg.url || '';
        if (featImg) {
          var mediaLink = cardEl.querySelector('.sv-shelf-card__media .sv-shelf-card__link');
          var img = mediaLink && mediaLink.querySelector('img');
          if (img) img.src = String(featImg);
        }
        var firstVar = Array.isArray(prod.variants) && prod.variants[0];
        if (firstVar && firstVar.id) {
          cardEl.setAttribute('data-default-variant-id', String(firstVar.id));
        }
      }).catch(function () { clearTimeout(t); });
    }

    function applyCatalogItemToCard(cardEl, item) {
      if (!cardEl || !item) return;
      var pdpUrl = item.pdpUrl || ('/products/' + (item.shoplineHandle || item.id));
      cardEl.setAttribute('data-sku-id', item.skuId || item.id);
      cardEl.setAttribute('data-default-variant-id', item.variantId || item.id);
      cardEl.setAttribute('data-sku-title', item.title);
      cardEl.setAttribute('data-sku-maker', item.maker || 'SpaceVanta Verified Workshop');
      cardEl.setAttribute('data-pdp-url', pdpUrl);
      cardEl.removeAttribute('data-variants');
      cardEl.setAttribute('data-sv-catalog-hydrated', 'true');

      var links = cardEl.querySelectorAll('.sv-shelf-card__link');
      for (var i = 0; i < links.length; i++) {
        links[i].setAttribute('href', pdpUrl);
      }

      var addBtn = cardEl.querySelector('[data-sv-shelf-add]');
      if (addBtn) {
        addBtn.setAttribute('href', pdpUrl);
        addBtn.setAttribute('data-action', 'quick-add');
        addBtn.setAttribute('aria-label', 'Quick add ' + item.title);
      }

      var varHint = cardEl.querySelector('[data-sv-slot="var_hint"]');
      if (varHint) varHint.setAttribute('hidden', '');

      var titleEl = cardEl.querySelector('[data-sv-slot="sku_title"]');
      if (titleEl) titleEl.textContent = item.title;

      var specEl = cardEl.querySelector('[data-sv-slot="sku_spec"]');
      if (specEl) {
        var poolCode = String(item.pool || 'pool_1').replace('pool_', 'Pool ');
        specEl.textContent = (item.maker || 'Verified Workshop') + ' · ' + poolCode + ' · ' + (item.labReportRef || 'CNAS Verified');
      }

      var mediaLink = cardEl.querySelector('.sv-shelf-card__media .sv-shelf-card__link');
      if (mediaLink && item.cardImage) {
        var img = document.createElement('img');
        img.src = item.cardImage;
        img.alt = item.title;
        img.loading = 'lazy';
        img.decoding = 'async';
        mediaLink.replaceChildren(img);
      }

      if (item.shoplineHandle) {
        enrichFromShoplineHandle(cardEl, item.shoplineHandle);
      }
    }

    function syncCaShelfTabs(isCA) {
      for (var i = 0; i < tabs.length; i++) {
        var ck = tabs[i].getAttribute('data-cat-key');
        if (ck === 'breakfast' || ck === 'snacks') {
          tabs[i].hidden = Boolean(isCA);
        }
      }
      if (isCA) {
        selectTab('home', false);
      }
    }

    function autoHydrateShelf() {
      var sv = global.SpaceVanta || global.SV || {};
      var cat = sv.catalog;
      if (!cat || typeof cat.loadSeed !== 'function' || typeof cat.getCollectionFeed !== 'function') return;
      var m = (sv.market && typeof sv.market.get === 'function') ? sv.market.get() : { key: 'hk', caNonFoodOnly: false };
      syncCaShelfTabs(Boolean(m.caNonFoodOnly || m.key === 'ca'));

      cat.loadSeed().then(function () {
        for (var p = 0; p < panels.length; p++) {
          var panelEl = panels[p];
          var catKey = panelEl.getAttribute('data-cat-panel') || 'all';
          var cards = Array.prototype.slice.call(panelEl.querySelectorAll('[data-sv-shelf-card]'));
          var unconfigured = cards.filter(function (c) {
            if (c.getAttribute('data-sv-catalog-hydrated') === 'true') return true;
            var u = c.getAttribute('data-pdp-url') || '';
            return !u || u.charAt(0) === '#';
          });
          if (!unconfigured.length) continue;
          var feedItems = cat.getCollectionFeed({
            collection: catKey,
            market: m.key || 'hk',
            count: unconfigured.length
          });
          for (var k = 0; k < unconfigured.length && k < feedItems.length; k++) {
            applyCatalogItemToCard(unconfigured[k], feedItems[k]);
          }
        }
      });

      if (sv.models && sv.models.bundle && typeof sv.models.bundle.fetchPool === 'function') {
        sv.models.bundle.fetchPool({ market: m.key || 'hk' }).then(function (res) {
          if (res && res.ok && Array.isArray(res.items) && res.items.length && typeof cat.registerDynamicItems === 'function') {
            cat.registerDynamicItems(res.items);
          }
        }).catch(function () {});
      }
    }

    autoHydrateShelf();
    global.addEventListener('sv:market', autoHydrateShelf);

    /* ---- 3s Pricing Timeout Degradation Hook (DQ / V-05) ---- */
    function degradePricingTimeout() {
      setState('pricing_timeout_hidden');
      var prices = root.querySelectorAll('[data-sv-slot="sku_price"]');
      for (var i = 0; i < prices.length; i++) {
        prices[i].textContent = '';
        prices[i].setAttribute('hidden', '');
      }
      var adds = root.querySelectorAll('[data-sv-shelf-add]');
      for (var j = 0; j < adds.length; j++) {
        adds[j].setAttribute('data-degraded-pdp', 'true');
      }
    }

    root.svDegradePricingTimeout = degradePricingTimeout;

    // Optional season icon hydration via market-festival (3s timeout silent)
    var allowSeason = root.getAttribute('data-sv-season-allow') === 'true';
    if (allowSeason && readQueryFlag('sv_season') !== 'off') {
      var sv = global.SpaceVanta || global.SV;
      if (sv && sv.api && typeof sv.api.get === 'function') {
        sv.api.get('market', 'season', {}, { timeout: TIMEOUT_MS }).then(function (data) {
          if (data && data.enabled && data.reviewed) {
            root.setAttribute('data-sv-season-active', 'true');
          }
        });
      }
    }
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="home-catalog-shelf"]');
    for (var i = 0; i < nodes.length; i++) {
      initShelf(nodes[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  document.addEventListener('shopline:section:load', boot);
})(window);
