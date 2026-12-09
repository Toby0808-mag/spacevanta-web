/* ============================================================================
 * Space Vanta Theme v2.0 — Run 1-A: Idle SEO v2.5 Audit & Arrival Param Echo
 * Path: web/public/sv-templates/sv-tpl-runtime-audit.js
 * ============================================================================ */
(function (global) {
  'use strict';

  var pathname = (global.location && global.location.pathname) || '';
  if (/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(pathname)) return;

  var sentinel = global.SVSeoSentinelV25;
  if (!sentinel || sentinel.__fullAuditLoaded) return;
  sentinel.__fullAuditLoaded = true;

  var bootTs = Date.now();

  function safe(fn, fb) { try { return fn(); } catch (e) { return fb; } }

  function mountArrivalParamEcho() {
    if (!global.location || !global.location.search || document.querySelector('[data-sv-arrival-echo="true"]')) return;
    if (document.querySelector('[data-sv-trust-mode="policy-lite"], [data-sv-layout="policy-lite"]')) return;
    var params = safe(function () { return new URLSearchParams(global.location.search); }, null);
    if (!params) return;
    var from = (params.get('from') || '').trim();
    var preset = (params.get('preset') || '').trim();
    var track = (params.get('track') || '').trim();
    if (!from && !preset && !track) return;
    var parts = [];
    if (from === 'home-hero') parts.push('From Home Hero');
    else if (from) parts.push('From ' + from.replace(/[^a-zA-Z0-9_-]/g, ' '));
    if (preset) parts.push('Preset: ' + preset.replace(/-/g, ' '));
    if (track) parts.push('Track: ' + track.replace(/-/g, ' '));
    var main = document.getElementById('MainContent');
    if (!main || !parts.length) return;
    var bar = document.createElement('div');
    bar.setAttribute('data-sv-arrival-echo', 'true');
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin:12px 16px 0;padding:5px 12px;border-radius:999px;border:1px solid var(--sv-border-warm);background:var(--sv-paper-subtle);color:var(--sv-ink);font-size:12px;font-weight:600;line-height:1.35;';
    bar.textContent = parts.join(' · ');
    main.insertBefore(bar, main.firstChild);
  }

  function auditComputedAntiCloaking() {
    var shells = document.querySelectorAll('[data-sv-seo-shell="isolated"]');
    var violations = [];
    var checked = 0;
    var elapsedMs = Date.now() - bootTs;
    for (var sIdx = 0; sIdx < shells.length; sIdx++) {
      var nodes = shells[sIdx].querySelectorAll('h1, h2, h3, p, li, dd, summary');
      for (var nIdx = 0; nIdx < nodes.length; nIdx++) {
        var n = nodes[nIdx];
        if (n.hidden || (n.closest && n.closest('[hidden], details:not([open])'))) continue;
        var txt = String(n.textContent || '').trim();
        if (!txt) continue;
        checked++;
        var cs = global.getComputedStyle ? global.getComputedStyle(n) : null;
        if (!cs) continue;
        var fs = parseFloat(cs.fontSize || '14');
        var op = parseFloat(cs.opacity || '1');
        if (cs.display === 'none') violations.push({ tag: n.tagName, reason: 'display:none', text: txt.slice(0, 40) });
        else if (cs.visibility === 'hidden') violations.push({ tag: n.tagName, reason: 'visibility:hidden', text: txt.slice(0, 40) });
        else if (fs <= 0) violations.push({ tag: n.tagName, reason: 'font-size:0', text: txt.slice(0, 40) });
        else if (op <= 0.01 && elapsedMs > 1200) violations.push({ tag: n.tagName, reason: 'opacity:0>1200ms', text: txt.slice(0, 40) });
      }
    }
    return {
      version: '2.5.0',
      checkedNodes: checked,
      elapsedMs: elapsedMs,
      violations: violations,
      passed: violations.length === 0
    };
  }

  function getCanonicalAndHreflangAudit() {
    var canonLink = document.querySelector('link[rel="canonical"]');
    var canonLocked = sentinel.getCanonicalLockedHref ? sentinel.getCanonicalLockedHref() : '';
    var hrefs = {};
    Array.prototype.forEach.call(document.querySelectorAll('link[rel="alternate"][hreflang]'), function (el) {
      hrefs[String(el.getAttribute('hreflang') || '').toLowerCase()] = el.getAttribute('href') || '';
    });
    var canonHref = canonLink ? (canonLink.getAttribute('href') || '') : '';
    return {
      canonicalHref: canonHref,
      canonicalLockedHref: canonLocked,
      canonicalHasQuery: canonHref.indexOf('?') !== -1,
      canonicalImmune: !!canonHref && canonHref.indexOf('?') === -1 && (!canonLocked || canonHref === canonLocked),
      hreflangs: hrefs,
      hreflangClosedLoop: !!(hrefs['en-us'] && hrefs['en-gb'] && hrefs['en-ca'] && hrefs['x-default'])
    };
  }

  sentinel.auditComputedAntiCloaking = auditComputedAntiCloaking;
  sentinel.getCanonicalAndHreflangAudit = getCanonicalAndHreflangAudit;
  sentinel.getAuditReport = function () {
    var coreDrift = (global.SVSeoIsolationSentinel && typeof global.SVSeoIsolationSentinel.getDriftReport === 'function')
      ? global.SVSeoIsolationSentinel.getDriftReport()
      : { driftPct: 0, hashMatched: true, fallback: 'no-fx-core-on-page' };
    return {
      version: '2.5.0',
      coreDrift: coreDrift,
      antiCloaking: auditComputedAntiCloaking(),
      canonicalAndHreflang: getCanonicalAndHreflangAudit()
    };
  };

  mountArrivalParamEcho();
})(window);
