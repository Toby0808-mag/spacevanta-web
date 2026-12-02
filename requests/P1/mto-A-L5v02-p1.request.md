# MTO 生态业务模型 A 代（L5@v02）P1 零穿模校准与热点交互精细度申请（吸收原挂起单并按 v3.9 补齐分级口径）

BASE_ASSET: SV_MP_MTO_STAGE_V1C_v01 + SV_MTO_PROD_01..04_v01
KIND: M-E
TIER_SCOPE: ALL
HYPOTHESIS: 吸收合并原挂起单 mto-child-p1-clipping-and-detail-v01 并对齐 v3.9 规范：全量校准 SV_MTO_PROD_01..04_v02.glb（含 lod1/lod2）原点与包围盒，确保挂载至中心主方块顶面时 bbox.min.y===0.0000m；.glb 本体仅保留真实空节点锚点 HS_ENGRAVE_ZONE、HS_FOOTPRINT_DIM、HS_MATERIAL_PROOF（hotspot_min=3），双端屏幕投影热区强制 >=44px×44px，保留 12px 拖拽死区防误触，并实现板块 1 3D 热点与板块 2 工程检定卡的双向焦点联动。
BENEFIT: 达成 360° 环绕 144 帧采样 0 穿底、0 悬浮，完整支持键盘 Tab/Enter/Esc 无障碍聚焦与归焦，用户在板块 2 切换公差档位或点击材质检定项时板块 1 模型同步旋转对准对应锚点并高亮标尺。
CAP: 3360000
WHY_WORTH: 零穿模与真实工程公差锚点双向映射是 L5@v02「提交定制可行性评估请求」专业可信度的硬性几何前提，合并入 PROJECT mto-A-L5v02-v01 总包干额度内一次性根治。
DRIVE_SYNCED: yes
SHA256: acb08505d723ada408cb2797d2709b0abf6451b3be5736436e276abdf598cf9d
