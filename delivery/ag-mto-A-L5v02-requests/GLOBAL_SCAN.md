# Global Scan · `ag/mto-A-L5v02-requests`（MTO L5@v02 施工申请前全局扫描）

GLOBAL_SCAN: DONE
FOUND: web/public/sv-dna/, web/public/sv-vendor/, web/components/sv-dna-head.html, web/components/sv-dna-body.html, web/public/sv-driver/, web/public/sv-cart/, web/public/sv-model/
NEW_GLOBAL: none

## 开工前全局资源与驱动层盘点结论（对齐协议 04 §2A / 12 / 13 / 17）
1. **已有可复用全局底座（严禁另起第二套）**：
   - `web/public/sv-dna/sv-core.js` + `dna.runtime.js` + `dna.tokens.css` + `dna.primitives.css`：已具备 `SpaceVanta.api`（并发去重 + SWR 缓存 + 3s 静默超时）、`SpaceVanta.market`、`SVRootPortal`、Toast/SR、DNA 色彩令牌（含 `--sv-paper`、`--sv-paper-subtle`、`--sv-gunmetal`、`--sv-seam`、`--sv-seam-aura`、`--sv-sage-tint`、`--sv-ink`）与 6 大总闸。
   - `web/public/sv-driver/sv-driver-hub.js` + `MtoGlobalDriver.js` + `sv-glb-stage.js`（单文件产物 `sv-glb-stage.bundle.js`）+ `sv-seam-field.js`：已挂载 `SpaceVanta.models.mto`、`SpaceVanta.models.bundle`、`SpaceVanta.models.scene` 与 `SV.seamField`；后续施工直接在既有 `sv-driver-hub.js` / `MtoGlobalDriver.js` 原位扩展 `activeSelection`、`setActiveProduct(index, draftSpec)` 与 `mountCornerCard(el, { productIndex, sceneContext })`。
   - `web/public/sv-routine-fusion/sv-routine-draft.js`：已打通 `localStorage['sv_routine_draft_v1']` 跨页 6-bay 草稿总线，板块 3 Track A `Add to Routine Box` 直接复用该契约。
   - `web/public/sv-model/mto/`：已有 `smartModelMtoG0Contract.js` 与 `sv-mto-template-refinement.css`（仓库内不存在旧 `public/sv-model/mto.js`）。
   - `workers/mto-status`（`MTO-WORKER-014`）与 `workers/shipping-intelligence`：均已开放（`L-A` 直连/只读调用，零触碰 `workers/` 源码、零触碰 `protected-data.json` 与生产 D1）。
2. **待用户批准施工后在固定全局前缀内按 L5@v02 扩展的目录（本申请分支暂不写入，故本次 `NEW_GLOBAL: none`）**：
   - `web/public/sv-driver/catalog-adapter/`（当前 `main` 尚未建立该子目录，获批施工后在固定前缀 `public/sv-driver/` 内创建，提供 `SpaceVanta.catalog.query({ eligible: 'mto_express' | 'mto_bespoke', market })` 只读适配器）；
   - `web/public/sv-driver/fx/REGISTRY.json` 与 `web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json`（对齐 `03 v2.0 SFX-3` 与 `17 RES-08`）；
   - `web/public/sv-model/mto/cold/`（存放 4000–4200K 同源离线烘焙 RGBA WebP 冷态海报）。
