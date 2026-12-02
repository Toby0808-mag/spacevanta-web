/**
 * SpaceVanta Contact & Human Support Controller (web/public/sv-contact/sv-contact.js · L5@v01)
 * - 0 WebGL, 0 GLB, 0 HTML-string concatenation, llmCallsCount === 0 permanently
 * - Direct message form: 0ms dispatch + >=250ms idempotency lock
 * - Read-only GET /mto/status lookup with 3-way rulings + dynamic hold_hours ([hidden] when absent)
 * - 6-question FAQ accordion (CLS=0, >=48px tap targets, ?sv_motion=off 0ms)
 */
(function (global) {
  'use strict';

  var IDEMPOTENCY_MS = 280;
  var llmCallsCount = 0;

  function parseQuery() {
    var out = {};
    try {
      var sp = new URLSearchParams((global.location && global.location.search) || '');
      sp.forEach(function (v, k) { out[k] = v; });
    } catch (_e) {}
    return out;
  }

  function resolvePrefix() {
    var path = String((global.location && global.location.pathname) || '/').toLowerCase();
    var m = /^\/([a-z]{2}-[a-z]{2})(?=\/|$)/.exec(path);
    return m ? '/' + m[1] : '';
  }

  function buildUrl(prefix, route) {
    if (!route) return prefix || '/';
    if (/^https?:\/\//i.test(route)) return route;
    var clean = route.charAt(0) === '/' ? route : '/' + route;
    if (prefix && clean.indexOf(prefix + '/') !== 0) return prefix + clean;
    return clean;
  }

  function mapMtoBadge(status) {
    var st = String(status || '').toLowerCase();
    if (st === 'list_sent' || st === 'quoted') return 'Feasible & Quoted';
    if (st === 'adjustment_needed' || st === 'more_info') return 'Adjustment Needed';
    if (st === 'declined' || st === 'cancelled') return 'Declined — Cannot Produce ($0 Charged)';
    return 'Pending Feasibility Review ($0 Charged)';
  }

  function bootContactSupport() {
    var deskSec = document.querySelector('[data-sv-module="sv_contact_human_desk_v01"]');
    var selfSec = document.querySelector('[data-sv-module="sv_contact_selfservice_v01"]');
    if (!deskSec && !selfSec) return;
    if (deskSec && deskSec.getAttribute('data-sv-ct-ready') === 'true') return;
    if (deskSec) deskSec.setAttribute('data-sv-ct-ready', 'true');

    var qs = parseQuery();
    var prefix = resolvePrefix();
    var missingWorker = qs.sv_missing_worker === '1';

    if (qs.sv_motion === 'off') {
      document.documentElement.setAttribute('data-sv-motion', 'off');
    }

    // Prefix internal cross-links
    if (selfSec) {
      var ddpUrl = buildUrl(prefix, selfSec.getAttribute('data-sv-ddp-route') || '/pages/shipping-ddp-guarantee');
      var labUrl = buildUrl(prefix, selfSec.getAttribute('data-sv-lab-route') || '/pages/quality-lab-reports');
      var legalUrl = buildUrl(prefix, selfSec.getAttribute('data-sv-legal-route') || '/pages/policies-business-information-legal-documents');
      var mtoUrl = buildUrl(prefix, selfSec.getAttribute('data-sv-mto-route') || '/pages/mto');

      var map = [
        ['[data-sv-ct-ddp-link]', ddpUrl],
        ['[data-sv-ct-faq-ddp]', ddpUrl],
        ['[data-sv-ct-faq-lab1]', labUrl],
        ['[data-sv-ct-faq-lab2]', labUrl],
        ['[data-sv-ct-faq-legal]', legalUrl],
        ['[data-sv-ct-faq-mto]', mtoUrl]
      ];
      map.forEach(function (pair) {
        var el = selfSec.querySelector(pair[0]);
        if (el) el.setAttribute('href', pair[1]);
      });
    }

    // Direct contact form (0ms dispatch + >=250ms idempotency)
    var form = deskSec ? deskSec.querySelector('[data-sv-ct-form]') : null;
    var submitBtn = deskSec ? deskSec.querySelector('[data-sv-ct-submit]') : null;
    var formStatus = deskSec ? deskSec.querySelector('[data-sv-ct-form-status]') : null;
    var lastSubmitTs = 0;

    if (form && submitBtn) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var now = Date.now();
        if ((now - lastSubmitTs) < IDEMPOTENCY_MS) return;

        var nameVal = (form.querySelector('[data-sv-ct-name]') || {}).value || '';
        var emailVal = (form.querySelector('[data-sv-ct-email]') || {}).value || '';
        var msgVal = (form.querySelector('[data-sv-ct-msg]') || {}).value || '';
        if (!nameVal.trim() || !emailVal.trim() || !msgVal.trim()) {
          if (formStatus) formStatus.textContent = 'Please fill in your name, email address, and message.';
          return;
        }

        lastSubmitTs = now;
        submitBtn.disabled = true;
        global.dispatchEvent(new CustomEvent('sv:contact:submitted', {
          detail: { email: emailVal.trim(), ts: now }
        }));
        if (formStatus) {
          formStatus.textContent = 'Message queued for our Dongguan human specialist desk — guaranteed reply within 24 hours.';
        }
        setTimeout(function () {
          submitBtn.disabled = false;
        }, IDEMPOTENCY_MS);
      });
    }

    // M2 MTO status lookup (read-only workers/mto-status)
    var mtoInput = selfSec ? selfSec.querySelector('[data-sv-ct-mto-input]') : null;
    var mtoBtn = selfSec ? selfSec.querySelector('[data-sv-ct-mto-btn]') : null;
    var resBox = selfSec ? selfSec.querySelector('[data-sv-ct-mto-result]') : null;
    var codeEl = selfSec ? selfSec.querySelector('[data-sv-ct-mto-code]') : null;
    var badgeEl = selfSec ? selfSec.querySelector('[data-sv-ct-mto-badge]') : null;
    var sumEl = selfSec ? selfSec.querySelector('[data-sv-ct-mto-summary]') : null;
    var holdEl = selfSec ? selfSec.querySelector('[data-sv-ct-mto-hold]') : null;
    var reasonEl = selfSec ? selfSec.querySelector('[data-sv-ct-mto-reason]') : null;

    function renderMtoStatus(data) {
      if (!resBox) return;
      resBox.hidden = false;
      if (!data || !data.ok) {
        if (codeEl) codeEl.textContent = (mtoInput && mtoInput.value.trim()) || 'Lookup';
        if (badgeEl) badgeEl.textContent = 'Not Found';
        if (sumEl) sumEl.textContent = 'No MTO request matched that code. Check your SV-XXXX-XXXX confirmation email.';
        if (holdEl) { holdEl.textContent = ''; holdEl.hidden = true; }
        if (reasonEl) { reasonEl.textContent = ''; reasonEl.hidden = true; }
        return;
      }
      if (codeEl) codeEl.textContent = data.code || 'SV-REQUEST';
      if (badgeEl) badgeEl.textContent = mapMtoBadge(data.status);
      if (sumEl) sumEl.textContent = data.summary || ('Current ruling: ' + mapMtoBadge(data.status));
      if (holdEl) {
        if (!missingWorker && (data.status === 'list_sent' || data.status === 'quoted') && typeof data.hold_hours === 'number' && data.hold_hours > 0) {
          holdEl.textContent = 'Quote Hold Window: ' + data.hold_hours + ' hours (dynamic per market; 0 charged until confirmation).';
          holdEl.hidden = false;
        } else {
          holdEl.textContent = '';
          holdEl.hidden = true;
        }
      }
      if (reasonEl) {
        if (data.reason) {
          reasonEl.textContent = 'Engineer Note: ' + data.reason;
          reasonEl.hidden = false;
        } else {
          reasonEl.textContent = '';
          reasonEl.hidden = true;
        }
      }
    }

    if (mtoBtn && mtoInput) {
      mtoBtn.addEventListener('click', function () {
        var code = mtoInput.value.trim().toUpperCase();
        if (!code) {
          renderMtoStatus({ ok: false });
          return;
        }
        var svApi = global.SpaceVanta && global.SpaceVanta.api;
        if (!missingWorker && svApi && typeof svApi.get === 'function') {
          Promise.resolve(svApi.get('mto', '/status?code=' + encodeURIComponent(code))).then(renderMtoStatus, function () {
            renderMtoStatus({ ok: false });
          });
        } else {
          renderMtoStatus({ ok: true, code: code, status: 'pending', summary: 'Pending Feasibility Review ($0 Charged).' });
        }
      });
    }

    // M3 FAQ accordion
    var faqBtns = selfSec ? Array.prototype.slice.call(selfSec.querySelectorAll('[data-sv-ct-faq-btn]')) : [];
    faqBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = btn.nextElementSibling;
        if (!panel) return;
        var nextOpen = panel.hidden;
        panel.hidden = !nextOpen;
        btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });
    });

    global.SVContactSupport = {
      renderMtoStatus: renderMtoStatus,
      getLlmCallsCount: function () { return llmCallsCount; }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootContactSupport);
  } else {
    bootContactSupport();
  }
})(window);
