# Pre-Construction Global Resource Scan · ag/scene-hero-tumbler-choco-p1p2 (Protocol 04 §2A / v3.6)

GLOBAL_SCAN: DONE
FOUND: web/public/sv-driver/, web/public/sv-driver/SVDriver.js, web/public/sv-driver/sv-driver-hub.js, web/public/sv-driver/sv-driver-studio.js, web/public/sv-driver/sv-glb-stage.js, web/public/sv-driver/sv-glb-stage.bundle.js, web/public/sv-driver/fx/REGISTRY.json, web/public/sv-driver/fx/model/sv-fx-model.js
NEW_GLOBAL: web/public/sv-driver/fx/model/presets/natural-daylight-grazing-4800k.json, web/public/sv-driver/fx/model/presets/optical-inner-gauge-ab-fusion.json, web/public/sv-driver/fx/model/presets/warm-atelier-4000k-food.json, web/public/sv-driver/fx/model/profiles/prod-scene-tumbler-v01.json, web/public/sv-driver/fx/model/profiles/prod-scene-choco-v01.json, web/public/sv-driver/fx/model/profiles/scene-bundle-hero-r3.slot.json

## Rationale for Incremental Shared-Driver Merge
- Zero parallel or duplicate global drivers created; strictly incrementally merged P2 4100K dual-entry lighting, critical damping (`<= 420ms` / `0.000°` overshoot), and `lift_off_tiandigai` into existing `SVDriver.js`, `sv-driver-hub.js`, `sv-driver-studio.js`, `sv-glb-stage.js` (+ recompiled `sv-glb-stage.bundle.js`), and `sv-fx-model.js` (`v1.3.1`).
- Explicitly preserved `'tasting_sachet'` in both `sv-driver-hub.js` (`autoBaseUrl`) and `sv-glb-stage.js` (`AUTO_FORMS` & `buildWarmPaperNameplateTexture`) to protect Bundle bay 6, and fixed legacy `SVDriver.dispatchEvent(...)` → `SVDriver.dispatch(...)` inside `attachTumblerRaycast`.
- New files under `web/public/sv-driver/fx/model/{presets,profiles}/` are pure data-driven SFX-3 presets/profiles registered in `web/public/sv-driver/fx/REGISTRY.json` (plus `RESERVED_SLOT_3` placeholder) executed by the single master runtime `sv-fx-model.js`.
