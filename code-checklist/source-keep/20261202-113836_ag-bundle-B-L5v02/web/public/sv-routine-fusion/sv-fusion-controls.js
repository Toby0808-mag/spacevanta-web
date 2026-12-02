/**
 * SpaceVanta Fusion Controls Controller (F-02 · sv_routine_fusion_v01 · L5@v01)
 * - Dietary filter pills (hidden automatically in /en-ca/)
 * - Pool 5 48h laser anchor engraving inline slot (16px input + plain checkbox + MixedMtoHintF2)
 */
(function (global) {
  'use strict';

  function initControls(rootEl) {
    if (!rootEl || rootEl.dataset.svControlsBound === 'true') return;
    var Draft = global.SVRoutineDraft;
    if (!Draft) return;
    rootEl.dataset.svControlsBound = 'true';

    var dietaryRail = rootEl.querySelector('[data-sv-dietary-rail]');
    var pills = Array.prototype.slice.call(rootEl.querySelectorAll('[data-sv-diet]'));
    var engraveSlot = rootEl.querySelector('[data-sv-engrave-slot]');
    var engraveInput = rootEl.querySelector('[data-sv-engrave-input]');
    var engravePlain = rootEl.querySelector('[data-sv-engrave-plain]');

    function render(draft) {
      var market = Draft.resolveMarketFromUrl();
      if (dietaryRail) {
        dietaryRail.hidden = market.isCA;
      }
      pills.forEach(function (btn) {
        var tag = btn.getAttribute('data-sv-diet');
        var active = draft.dietary.indexOf(tag) >= 0;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      var hasP5 = Draft.hasPool5InDraft(draft);
      if (engraveSlot) {
        engraveSlot.hidden = !hasP5;
      }
      if (engraveInput && engraveInput.value !== draft.engravingText) {
        engraveInput.value = draft.engravingText;
      }
      if (engraveInput) {
        engraveInput.disabled = !!draft.engravingPlain;
      }
      if (engravePlain) {
        engravePlain.checked = !!draft.engravingPlain;
      }
    }

    pills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tag = btn.getAttribute('data-sv-diet');
        var draft = Draft.getDraft();
        var list = draft.dietary.slice();
        var pos = list.indexOf(tag);
        if (pos >= 0) list.splice(pos, 1);
        else list.push(tag);
        Draft.updateDraft({ dietary: list }, 'dietary-toggle');
      });
    });

    if (engraveInput) {
      engraveInput.addEventListener('input', function () {
        Draft.updateDraft({ engravingText: engraveInput.value.slice(0, 16) }, 'engrave-text');
      });
    }

    if (engravePlain) {
      engravePlain.addEventListener('change', function () {
        Draft.updateDraft({ engravingPlain: !!engravePlain.checked }, 'engrave-plain');
      });
    }

    Draft.subscribe(render);
    render(Draft.getDraft());
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-sv-fusion-controls]');
    for (var i = 0; i < nodes.length; i++) initControls(nodes[i]);
  }

  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  global.SVFusionControls = { init: initControls, boot: boot };
})(window);
