/**
 * SpaceVanta Legacy Path Compatibility Forwarder (`web/public/sv-model/mto.js`)
 * Authority: PATCH_DISPATCH_mto_A_v02_1.md §1.2-3 & Protocol 13 §3
 * - Retains zero-break forwarding for any legacy references to `public/sv-model/mto.js`.
 * - All real MTO logic lives strictly in the single global driver `window.SpaceVanta.models.mto` (`sv-driver-hub.js`).
 */
(function (global) {
  'use strict';
  var SV = (global.SpaceVanta = global.SpaceVanta || {});
  global.SpaceVantaMtoLegacyCompat = {
    version: 'L5@v02.1',
    getDriver: function () { return SV.models && SV.models.mto ? SV.models.mto : null; },
    resolveStageSlots: function (market, overrides) {
      return SV.models && SV.models.mto ? SV.models.mto.resolveStageSlots(market, overrides) : [];
    },
    mountCornerCard: function (el, opts) {
      return SV.models && SV.models.mto ? SV.models.mto.mountCornerCard(el, opts) : null;
    }
  };
})(window);
