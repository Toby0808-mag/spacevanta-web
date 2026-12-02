/**
 * SpaceVanta Fusion Controls Controller (F-02 · sv_routine_fusion_v01 · L5@v02)
 * - 4 Dietary filter capsules (Nut-Free / Caffeine-Free / 0g Added Sugar / 100% Plant-Based; hidden in /en-ca/)
 * - Instant dietary conflict detection + 1-click same-pool swap suggestions (zero innerHTML)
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
    var conflictBar = rootEl.querySelector('[data-sv-diet-conflict-bar]');
    var conflictSummary = rootEl.querySelector('[data-sv-diet-conflict-summary]');
    var conflictList = rootEl.querySelector('[data-sv-diet-conflict-list]');
    var engraveSlot = rootEl.querySelector('[data-sv-engrave-slot]');
    var engraveInput = rootEl.querySelector('[data-sv-engrave-input]');
    var engravePlain = rootEl.querySelector('[data-sv-engrave-plain]');

    function renderConflicts(draft, market) {
      if (!conflictBar || !conflictList) return;
      if (market.isCA || typeof Draft.getDietaryConflicts !== 'function') {
        conflictBar.hidden = true;
        return;
      }
      var conflicts = Draft.getDietaryConflicts(draft);
      if (!conflicts.length) {
        conflictBar.hidden = true;
        conflictList.replaceChildren();
        return;
      }
      conflictBar.hidden = false;
      if (conflictSummary) {
        conflictSummary.textContent = conflicts.length + (conflicts.length === 1 ? ' tray bay conflicts' : ' tray bays conflict') + ' with active dietary filter — swap within the same pool:';
      }
      var frag = document.createDocumentFragment();
      conflicts.forEach(function (c) {
        var row = document.createElement('div');
        row.className = 'sv-rf-conflict-row';
        row.setAttribute('data-sv-conflict-bay', String(c.bayIndex));

        var info = document.createElement('span');
        info.className = 'sv-rf-conflict-row__text';
        info.textContent = 'Bay 0' + (c.bayIndex + 1) + ' · ' + c.item.title;
        row.appendChild(info);

        if (c.suggestedSwap) {
          var swapBtn = document.createElement('button');
          swapBtn.type = 'button';
          swapBtn.className = 'sv-act sv-rf-btn-ghost sv-rf-conflict-row__swap';
          swapBtn.setAttribute('data-sv-diet-swap-bay', String(c.bayIndex));
          swapBtn.setAttribute('data-sv-diet-swap-to', c.suggestedSwap.id);
          swapBtn.textContent = 'Swap → ' + c.suggestedSwap.title;
          swapBtn.addEventListener('click', function () {
            if (typeof Draft.applyDietarySwap === 'function') {
              Draft.applyDietarySwap(c.bayIndex, c.suggestedSwap.id);
            } else {
              Draft.setBay(c.bayIndex, c.suggestedSwap.id);
            }
          });
          row.appendChild(swapBtn);
        }
        frag.appendChild(row);
      });
      conflictList.replaceChildren(frag);
    }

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

      renderConflicts(draft, market);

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
