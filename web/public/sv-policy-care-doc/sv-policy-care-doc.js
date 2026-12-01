/**
 * SpaceVanta Policy & Customer Care Doc Controller (sv_policy_care_doc_v01 · L5@v01 · NO_VARIANT)
 * - Highlights active TOC item with aria-current="page"
 * - Mobile <details> TOC state tracking (doc_toc_expanded / doc_idle)
 * - Details by Market <select> row filtering (doc_market_filtered)
 * - Customer Care 2A form 2500ms idempotent lock (3-click burst: dispatched===1 && blocked===2)
 */
(function (global) {
  'use strict';

  var IDEMPOTENCY_MS = 2500;

  function initDoc(root) {
    if (!root || root.dataset.svPcBound === 'true') return;
    root.dataset.svPcBound = 'true';

    var kit = global.SVTrustKit;
    var market = kit ? kit.resolveMarket() : { prefix: '' };
    var docKey = root.getAttribute('data-sv-doc-key') || '';
    var mobileToc = root.querySelector('[data-sv-mobile-toc]');
    var marketSelect = root.querySelector('[data-sv-market-filter]');
    var careForm = root.querySelector('[data-sv-care-form]');
    var feedbackEl = root.querySelector('[data-sv-care-feedback]');

    var formStats = { dispatched: 0, blocked: 0 };
    var lockUntil = 0;

    function setState(next) {
      root.setAttribute('data-sv-state', next);
    }

    /* Prefix links & mark active TOC */
    var links = root.querySelectorAll('[data-sv-doc-link]');
    for (var i = 0; i < links.length; i++) {
      var el = links[i];
      if (el.getAttribute('data-sv-doc-link') === docKey) {
        el.setAttribute('aria-current', 'page');
      }
      var href = el.getAttribute('href') || '';
      if (market.prefix && href.charAt(0) === '/' && href.indexOf(market.prefix + '/') !== 0) {
        el.setAttribute('href', market.prefix + href);
      }
    }

    if (mobileToc) {
      mobileToc.addEventListener('toggle', function () {
        setState(mobileToc.open ? 'doc_toc_expanded' : 'doc_idle');
      });
    }

    if (marketSelect) {
      marketSelect.addEventListener('change', function () {
        var val = marketSelect.value;
        var rows = root.querySelectorAll('[data-sv-market-row]');
        for (var r = 0; r < rows.length; r++) {
          rows[r].hidden = val !== 'all' && rows[r].getAttribute('data-sv-market-row') !== val;
        }
        setState(val === 'all' ? 'doc_idle' : 'doc_market_filtered');
      });
    }

    if (careForm) {
      careForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var emailEl = careForm.querySelector('[data-sv-care-email]');
        var msgEl = careForm.querySelector('[data-sv-care-message]');
        var email = emailEl ? emailEl.value.trim() : '';
        var msg = msgEl ? msgEl.value.trim() : '';

        if (!email || email.indexOf('@') < 1 || !msg) {
          if (feedbackEl) feedbackEl.textContent = 'Please provide a valid email address and message.';
          return;
        }

        var now = Date.now();
        if (now < lockUntil) {
          formStats.blocked += 1;
          setState('care_form_idempotent_locked');
          if (feedbackEl) feedbackEl.textContent = 'Care request already queued (2.5s idempotent guard active).';
          return;
        }

        lockUntil = now + IDEMPOTENCY_MS;
        formStats.dispatched += 1;
        setState('care_form_inflight');

        var sv = global.SpaceVanta || global.SV;
        if (sv && sv.kit && sv.kit.toast && typeof sv.kit.toast.show === 'function') {
          try { sv.kit.toast.show('Care request recorded. Our Hong Kong desk will reply by email.'); } catch (e) {}
        }

        setState('care_form_recorded_whisper');
        if (feedbackEl) {
          feedbackEl.textContent = 'Request recorded. Our desk will reply to ' + email + '.';
        }
      });
    }

    root._svGetCareStats = function () {
      return { dispatched: formStats.dispatched, blocked: formStats.blocked };
    };
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-module="sv_policy_care_doc_v01"]');
    for (var i = 0; i < nodes.length; i++) initDoc(nodes[i]);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})(window);
