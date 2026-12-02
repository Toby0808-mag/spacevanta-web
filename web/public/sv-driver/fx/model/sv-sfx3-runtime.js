/**
 * SpaceVanta SFX-3 Compatibility Export Forwarder (`web/public/sv-driver/fx/model/sv-sfx3-runtime.js`)
 * Protocol 04 §2A & FINAL_DELIVERY_CLEARANCE_mto_L3r2_A_v02 Step 3-2:
 * Zero duplicate SFX-3 logic — forwards strictly to the single master runtime `sv-fx-model.js`
 * (`window.SpaceVanta.fx.model.sfx3` / `window.SpaceVanta.sfx3`).
 */
(function (global) {
  'use strict';

  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  if (SV.sfx3 && SV.sfx3.__masterDriver === 'sv-fx-model.js') return;

  if (SV.fx && SV.fx.model && SV.fx.model.sfx3) {
    SV.sfx3 = SV.fx.model.sfx3;
    return;
  }

  // Defensive lazy loader if a page includes sv-sfx3-runtime.js before sv-fx-model.js
  if (typeof document !== 'undefined') {
    var dna = document.querySelector('[data-sv-dna]');
    var masterUrl = dna && dna.dataset && dna.dataset.fxModelDriver;
    if (masterUrl && !document.querySelector('script[src="' + masterUrl + '"]')) {
      var s = document.createElement('script');
      s.src = masterUrl;
      s.defer = true;
      document.head.appendChild(s);
    }
  }
})(window);
