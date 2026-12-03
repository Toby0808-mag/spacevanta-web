REQUEST_ID: mto-A-precision-anchors-detail-p1
TYPE: P1 (Special Exception Approved: L3r2-A Industrial Detail Polish + 3-Anchor Visual Mapping + Single-Source FX & Compliance Unification)
KIND: M-E
APPROVED_BY: user
APPROVED_AT: 2026-12-03
STATUS: APPROVED
REQUEST_SHA256: 27de0beff9fd567ab6014bc118ea1598bb10f7377fdce6cfd1ff7ca04a470bd9
CAP_APPROVED: 1680000
BUDGET_POOL: AB_SHARED_WEEKLY_POOL (Standard Tier · Combined P1+P2 Hard Cap: 4,480,000 non-stacking; original V1 2.80M absorbed into P2)
TIER_SCOPE_APPROVED: ALL
SANDBOX_SCOPE: u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/

MANDATORY_CONSTRAINTS:
1. L3r2-A 档位与几何红线：严守 `r2 -> r1 -> Cold 2D` 降级链，绝不升格 `r3` 侵占全站配额；冻结 `SV_MOTHER_MTO_v01.glb` 不动；精雕 `SV_MP_MTO_STAGE_V1C_v02` 与 5+1 子模（重点提升 `P504` / `CONSOLE` / `CABINET` 放大检视工业细节，`SV_MTO_PROXY_PEDESTAL.glb <= 10 KB`），全量满足共享 PBR 材质槽 `<= 12`、`bbox.min.y === 0.0000m`、非流形/边界半边 `= 0`、360° 144 帧零穿底，并同源重烘 7 张 4000–4200K RGBA WebP 冷图（`borderAlphaMax = 0`、`pureBlackPct = 0.00%`、`DeltaE2000 <= 2.0`）。
2. 三锚点可视化映射：不新增热点体系，在 `HS_ENGRAVE_ZONE` 落地动态 `CanvasTexture` 激光铭文预览层，在 `HS_FOOTPRINT_DIM` 落地 `cm/in` 动态公差包络标尺与贴底比例预览，在 `HS_MATERIAL_PROOF` 联动 CNAS/PONY 检定章与实验室档案链。
3. 单源配置与防越界预筛：将 `sv-glb-stage.js` 锚点视角、曲线与令牌色改为单源读取 `mto-stage-v1c.json`；将 `PROHIBITED_RE`（商标/违禁词）与 `CatalogFeedAdapter` 禁限品拦截（带电家电 0 放行、美区 `MTO-CAB-01 -> MTO-PANT-01` 自动改派、加区软体座椅阻断）统一收口至核心状态与提单链。
4. 双前缀与三闸验真：同步刷新两份 `MODEL_MANIFEST.json`（规范键 `sv-model/{assets,product}/mto/*` + 兼容键 `{assets,product}/mto/*`）与 `mto-stage-v1c.json` 的 `sha256 / bytes`；全量过原版 Gate A/B/C（`scripts/model_gate.py EXIT=0` + Khronos `glTF-Validator` 0 Errors / 0 Warnings + `GLTFLoader` & `useGLTF` 含 3000ms 超时回退）及 `STRICT_HEX=1` / 零 `innerHTML` / 零写死价格；严禁修改原 `.request.md`、主干、已封存 `v01 / L5@v01 / L5@v02`、`checkout*`、`protected-data.json` 与 `workers/mto-status`。
