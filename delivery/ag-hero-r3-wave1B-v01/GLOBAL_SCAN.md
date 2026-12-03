# GLOBAL_SCAN · ag/hero-r3-wave1B-v01（开工前全局资源与驱动层扫描 · 04 §2A）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/components/sv-driver/, web/public/sv-cart/, web/components/sv-cart/, web/public/sv-model/
NEW_GLOBAL: web/public/sv-driver/fx/model/presets/natural-daylight-grazing-4800k.json, web/public/sv-driver/fx/model/presets/warm-atelier-4000k-food.json, web/public/sv-driver/fx/model/profiles/prod-scene-tumbler-v01.json, web/public/sv-driver/fx/model/profiles/prod-scene-choco-v01.json, web/public/sv-driver/fx/model/profiles/scene-bundle-hero-r3.slot.json, web/public/sv-model/posters/prod_scene_tumbler_v01_s0.webp, web/public/sv-model/posters/prod_scene_choco_v01_s0.webp

## 扫描摘要
- 严格复用唯一主驱动 `web/public/sv-driver/fx/model/sv-fx-model.js`（升级至 `v1.2.0`，严守 C7 零第二套驱动；新增 JS+JSON 总重 <= 14 KB gz）。
- 所有新增软特效预设/配置均落位于固定全局目录 `web/public/sv-driver/fx/model/{presets,profiles}/`，所有同源 4000K S0 冷图海报落位于 `web/public/sv-model/posters/`。
- 零触碰 Checkout（Z0）、`protected-data.json` 及未批复 `workers/`。
