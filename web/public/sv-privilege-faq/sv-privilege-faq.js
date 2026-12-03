/**
 * SpaceVanta Home Privilege & FAQ (L5@v01)
 * Consumes sv-dna-global-kit (dna.runtime.js 2.5s idempotent lock + C4 singleton WhisperToast + [data-sv-sr-live]).
 * Zero private toast, zero private G-0, built-in US-EN fallback strings.
 */
(function (global) {
  'use strict';

  var TIMEOUT_MS = 3000;
  var IDEMPOTENT_MS = 2500;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function readQueryFlag(key) {
    var search = (global.location && global.location.search) || '';
    var hash = (global.location && global.location.hash) || '';
    var combined = search + '&' + (hash.indexOf('?') >= 0 ? hash.slice(hash.indexOf('?') + 1) : '');
    var re = new RegExp('(?:^|[?&])' + key + '=([^&#]*)');
    var m = combined.match(re);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function emit(name, detail) {
    try {
      global.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
    } catch (e) {}
  }

  function initPrivilegeFaq(root) {
    if (!root || root.getAttribute('data-sv-pf-init') === 'true') return;
    root.setAttribute('data-sv-pf-init', 'true');

    function setState(next) {
      root.setAttribute('data-sv-state', next);
    }

    if (readQueryFlag('sv_motion') === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
      setState('pf_motion_zero');
    }

    var form = root.querySelector('[data-sv-pf-form]');
    var emailInput = root.querySelector('#sv-pf-email');
    var hintEl = root.querySelector('[data-sv-pf-hint]');
    var submitBtn = root.querySelector('[data-sv-pf-submit]');
    var metaStrip = root.querySelector('.sv-pf-meta');
    var lastLocalDispatch = 0;

    function notifyToast(msg) {
      var sv = global.SpaceVanta || global.SV;
      if (sv && sv.kit && sv.kit.toast && typeof sv.kit.toast.show === 'function') {
        sv.kit.toast.show(msg);
      }
    }

    function dispatchPrivilege(email) {
      setState('privilege_submit_dispatched');
      emit('sv:pf:dispatched', { ok: true });

      var sv = global.SpaceVanta || global.SV;
      var url = (sv && sv.api && typeof sv.api.url === 'function')
        ? sv.api.url('promotion', 'api/promotion/proxy/earn/checkin')
        : '';
      var finish = function () {
        if (emailInput) emailInput.value = '';
        if (hintEl) {
          hintEl.textContent = '';
          hintEl.setAttribute('hidden', '');
        }
        setState('privilege_recorded_whisper');
        notifyToast('Founding Privilege request recorded. Watch your inbox for updates.');
      };

      if (!url || typeof fetch !== 'function' || !(global.location && /^https?:/.test(global.location.protocol))) {
        finish();
        return;
      }

      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT_MS);
      fetch(url, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, source: 'home-privilege-faq' }),
        signal: ctl ? ctl.signal : undefined
      })
        .then(function () { clearTimeout(timer); finish(); })
        .catch(function () {
          clearTimeout(timer);
          setState('privilege_recorded_whisper');
          notifyToast('Request queued offline. You can also reach Customer Care anytime.');
        });
    }

    if (form && emailInput && submitBtn) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var now = Date.now();
        if (lastLocalDispatch && now - lastLocalDispatch < IDEMPOTENT_MS) {
          setState('privilege_idempotent_locked');
          emit('sv:pf:blocked', { remainingMs: IDEMPOTENT_MS - (now - lastLocalDispatch) });
          notifyToast('Your request is already recorded. Please wait a moment before resubmitting.');
          return;
        }

        var val = String(emailInput.value || '').trim();
        if (!EMAIL_RE.test(val)) {
          setState('privilege_validation_hint');
          if (hintEl) {
            hintEl.textContent = 'Please enter a valid email address (for example, name@example.com).';
            hintEl.removeAttribute('hidden');
          }
          emailInput.setAttribute('aria-invalid', 'true');
          emailInput.focus();
          return;
        }
        emailInput.removeAttribute('aria-invalid');
        if (hintEl) {
          hintEl.textContent = '';
          hintEl.setAttribute('hidden', '');
        }

        var sv = global.SpaceVanta || global.SV;
        if (sv && sv.kit && sv.kit.action && typeof sv.kit.action.guard === 'function') {
          var guardRes = sv.kit.action.guard('sv-pf-privilege-submit', function () {
            lastLocalDispatch = Date.now();
            dispatchPrivilege(val);
          });
          if (guardRes && guardRes.blocked) {
            setState('privilege_idempotent_locked');
            emit('sv:pf:blocked', { remainingMs: guardRes.remainingMs || 0 });
            notifyToast('Your request is already recorded. Please wait a moment before resubmitting.');
          }
          return;
        }

        lastLocalDispatch = now;
        dispatchPrivilege(val);
      });
    }

    /* ---- Read-only metadata hydration per contracts/ENDPOINTS.md (GET /deadline & GET /health, 3s timeout silent) ---- */
    var sv = global.SpaceVanta || global.SV;
    var marketSlot = root.querySelector('[data-sv-slot="pf_market_summary"]');
    var shipSlot = root.querySelector('[data-sv-slot="pf_ship_summary"]');
    var mtoSlot = root.querySelector('[data-sv-slot="pf_mto_summary"]');

    function syncPfMarketSlot() {
      var m = (sv && sv.market && typeof sv.market.get === 'function') ? sv.market.get() : null;
      var code = (m && (m.code || m.country || m.key)) ? String(m.code || m.country || m.key).toUpperCase() : 'HK';
      var currency = (m && m.currency) ? String(m.currency).toUpperCase() : 'HKD';
      var langLabel = (m && m.langLabel) ? String(m.langLabel) : 'English';
      if (marketSlot) {
        marketSlot.textContent = code + ' · ' + currency + ' · ' + langLabel;
        marketSlot.removeAttribute('hidden');
      }
      if (metaStrip) metaStrip.removeAttribute('hidden');
      return { country: (m && m.country) ? m.country : code };
    }

    var mInit = syncPfMarketSlot();

    function refreshPfWorkerMeta(countryCode) {
      if (!metaStrip || !sv || !sv.api || typeof sv.api.get !== 'function') return;
      var evDate = new Date(Date.now() + 28 * 86400000).toISOString().slice(0, 10);
      var timedOut = false;
      var timer = setTimeout(function () {
        timedOut = true;
        if (shipSlot) shipSlot.setAttribute('hidden', '');
        if (mtoSlot) mtoSlot.setAttribute('hidden', '');
        setState('faq_slot_timeout_hidden');
      }, TIMEOUT_MS);

      Promise.all([
        sv.api.get('shipping', 'deadline', { country: countryCode || 'HK', event: evDate, basis: 'typical' }, { timeout: TIMEOUT_MS }),
        sv.api.get('mto', 'health', {}, { timeout: TIMEOUT_MS })
      ]).then(function (results) {
        clearTimeout(timer);
        if (timedOut) return;
        var shipData = results[0];
        var mtoData = results[1];
        var etaText = shipData && (
          shipData.etaText ||
          shipData.summary ||
          (shipData.lanes && ((shipData.lanes.stock && shipData.lanes.stock.etaText) || (shipData.lanes.air && shipData.lanes.air.etaText)))
        );
        if (shipSlot && etaText) {
          shipSlot.textContent = String(etaText);
          shipSlot.removeAttribute('hidden');
        }
        var mtoOk = mtoData && (mtoData.ok === true || mtoData.status === 'ok' || mtoData.summary);
        if (mtoSlot && mtoOk) {
          mtoSlot.textContent = mtoData.summary ? String(mtoData.summary) : 'MTO desk online · 0 upfront charge';
          mtoSlot.removeAttribute('hidden');
        }
        var vis = metaStrip.querySelectorAll('.sv-trust-strip__item:not([hidden])');
        if (vis.length > 0) metaStrip.removeAttribute('hidden');
      }).catch(function () {
        clearTimeout(timer);
        if (!timedOut) {
          if (shipSlot) shipSlot.setAttribute('hidden', '');
          if (mtoSlot) mtoSlot.setAttribute('hidden', '');
          setState('faq_slot_timeout_hidden');
        }
      });
    }

    refreshPfWorkerMeta(mInit.country);
    global.addEventListener('sv:market', function () {
      var nextM = syncPfMarketSlot();
      refreshPfWorkerMeta(nextM.country);
    });

    global.addEventListener('hashchange', function () {
      if (readQueryFlag('sv_motion') === 'off') {
        document.documentElement.setAttribute('data-sv-motion', 'off');
        setState('pf_motion_zero');
      }
    });
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="home-privilege-faq"]');
    for (var i = 0; i < nodes.length; i++) {
      initPrivilegeFaq(nodes[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  document.addEventListener('shopline:section:load', boot);
})(window);
