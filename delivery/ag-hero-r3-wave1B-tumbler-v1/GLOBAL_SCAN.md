# GLOBAL_SCAN · ag/hero-r3-wave1B-tumbler-v1（开工前全局资源与驱动层扫描 · 04 §2A）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/components/sv-driver/, web/public/sv-cart/, web/components/sv-cart/, web/public/sv-model/
NEW_GLOBAL: web/public/sv-driver/fx/model/presets/optical-inner-gauge-ab-fusion.json

## V1 复用与隔离说明
- 唯一主驱动 `web/public/sv-driver/fx/model/sv-fx-model.js` 原处轻量升级至 `v1.3.0`（零新建第二套驱动，V1 新增压缩增量 `2.82 KB gz <= 3.50 KB gz`，全类累计 `13.12 KB gz <= 14.00 KB gz`）。
- 仅新增共享光学融合预设 `web/public/sv-driver/fx/model/presets/optical-inner-gauge-ab-fusion.json` 并原处更新 `profiles/prod-scene-tumbler-v01.json`。
- `prod_scene_choco_v01`（6 份 `.glb` 与 Profile）、`scene_bundle_hero_r3`（`RESERVED_SLOT_3`）、`checkout*`（`Z0`）与 `protected-data.json` 100% 零触碰。
