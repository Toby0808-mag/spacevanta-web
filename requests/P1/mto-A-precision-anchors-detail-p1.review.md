REQUEST_ID: mto-A-precision-anchors-detail-p1
TYPE: P1 (L3r2-A Industrial Detail Polish + Frozen 3-Anchor Visual Mapping + Single-Source FX & Compliance Pre-Screen Unification)
KIND: M-E
TIER_SCOPE: ALL
REVIEWED_BY: Gemini
REVIEWED_AT: 2026-12-03
BASE_ASSET_VERIFIED: SV_MP_MTO_STAGE_V1C_v02 (sha256: f05f554b7c61c211ef8172a12373b060c392f6479c4b4f4dac846d4aa86c2a45) + SV_MTO_PROD_{P505,P508,P504,CABINET,CONSOLE}_v02 + SV_MTO_PROXY_PEDESTAL
REQUEST_SHA256: 27de0beff9fd567ab6014bc118ea1598bb10f7377fdce6cfd1ff7ca04a470bd9
CAP_REQUESTED: 1680000
VERDICT: PASS_WITH_L3R2_CEILING_LOCK

PROTOCOL_EXCEPTION_LOG:
- 依协议 17 §3 明文登记特批：本 P1 除热点与标尺交互层研磨外，同步承接 L3r2-A 5+1+1 资产在放大检视态下的工业倒角/质感精雕与 Cold 2D 同源重烘；严守 `r2 -> r1 -> Cold 2D` 档位红线，绝不升格 `r3` 侵占全站 2 款商品配额，绝不新增热点体系，绝不动冻结根 `SV_MOTHER_MTO_v01.glb`（sha256: fe38fb07809ce6fdcca297cbc92cc336312f164c61db472aa72d02eade3adf58）。

EXECUTION_CONSTRAINTS:
1. 几何精度与零穿底硬闸：精修 `SV_MP_MTO_STAGE_V1C_v02` 与 5 款主力子模（重点补足 `P504` 128 tris、`CONSOLE` 152 tris、`CABINET` 216 tris 在放大检视态下的工业倒角与质感层次）及 `SV_MTO_PROXY_PEDESTAL`（维持 <= 10,240 B）；全量 `LOD0/LOD1/LOD2` 共享 PBR 材质槽 <= 12、水密闭合（nonManifoldHalfEdges = 0, boundaryHalfEdges = 0）、`bbox.min.y === 0.0000m`、360° 144 帧采样 0 穿底 0 悬浮；同步离线重烘 7 张 4000–4200K RGBA WebP 冷图（`borderAlphaMax = 0`、`pureBlackPct = 0.00%`、`DeltaE2000 <= 2.0`）。
2. 三锚点可视化映射（不增新热点体系）：
   - `HS_ENGRAVE_ZONE`：挂载动态 `CanvasTexture` 激光铭文预览层，实时将用户输入的 ASCII 文本按蚀刻质感映射至对应器物铭牌/杯领安全区（自动字号适配防溢出）。
   - `HS_FOOTPRINT_DIM`：挂载轻量 3D 公差包络标尺线，支持 `cm / in` 切换与 `W × D × H` 实时比例微调预览（严守贴底不穿模）。
   - `HS_MATERIAL_PROOF`：提供检定章高亮反馈，绑定 CNAS / PONY 报告编号与市场前缀实验室链接。
3. 单源配置与防越界预筛归一：修复 `sv-glb-stage.js` 硬编码偏航角（`0.24/-0.56/0.86`）与裸色值（`0x9fc4a2`）漂移，改为单源读取 `web/public/sv-driver/fx/model/profiles/mto-stage-v1c.json`；将 `PROHIBITED_RE`（Defense #4 商标/违禁词）与 `CatalogFeedAdapter` 禁限品（带电家电 100% 阻断、美区 `/en-us/` 自动路由 `MTO-CAB-01 -> MTO-PANT-01`、加区软体座椅拦截）统一收口至核心控制层并覆盖全部输入与提单链。
4. 沙箱、双前缀哈希与技术三闸：试验产物仅写 `u-runs/ag/VP/P1/mto-A-precision-anchors-detail-p1/_trial/`；同步刷新两份 `MODEL_MANIFEST.json`（规范键 `sv-model/{assets,product}/mto/*` + 兼容键 `{assets,product}/mto/*`）与 `mto-stage-v1c.json` 的 `sha256 / bytes`；全量通过原版 Gate A/B/C（`scripts/model_gate.py EXIT=0` + Khronos `glTF-Validator` 0 Errors / 0 Warnings + `GLTFLoader` & `useGLTF` 含 3000ms 超时回退 Cold 2D）及 `STRICT_HEX=1`。
