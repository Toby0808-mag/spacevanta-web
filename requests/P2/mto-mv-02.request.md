# P2 动效精细度申请单：MV-02（MTO 临界阻尼手感与材质减负）

REQUEST_ID: mto-mv-02
TYPE: P2
ROLE: ag
L5_REF: Drive sv-model/mto/L5/v02/L5_mto_ecosystem_v02_手册.md (L5@v02)
STATUS: PENDING_REVIEW
BASE_ASSET: SV_MP_MTO_BLOCK_v01, SV_MP_MTO_PRISM_v01, SV_MP_MTO_FOLIO_v01, SV_MTO_DRIVER_GLOBAL_V01 (L5@v01 B0)
HYPOTHESIS: 在不改变 L5@v02 既定 6 条 C1 动效框架与规格时长上限（clip_track_morph 320–360ms、clip_sat_arc_swap 320ms、clip_layer_part 260ms、clip_folio_unfold 320ms、clip_submit_in_place_ack ~420ms，且 ?sv_motion=off 下 0ms 直出）的前提下，将弹簧/阻尼曲线研磨为临界阻尼（zeta=1.0，零过冲抖动）并将单场景共享 PBR 材质槽压减至 <= 12、收口全局驱动层至 web/public/sv-driver/，可显著改善 Track 02 拆层阻尼与 Track 02/03 原位提交脉冲手感，同时降低 Mobile 375px GPU Draw Calls 与首帧编译耗时。
BENEFIT: 1) 消除 Track 01 弧线换位与 Track 02 分层拆解末端的轻微弹性余振，达成精密仪器的临界阻尼阻滞手感；2) 共享 PBR 材质槽 <= 12 与纹理/几何减负可降低低端机着色器编译卡顿并确保 V-P6 连续 5 轮 dispose() 内存回归 0 漂移；3) clip_submit_in_place_ack 实机脉冲与原位展开严格保持 CLS=0、零跳转、零滚动，并产出完整三层闸（A/B/C，含 GLTFLoader + useGLTF）实测对比报告。
CAP: 75000 (model 档位复核/追加池 150k 内，M 级单方向上限 75k；U1 沙箱暂不开跑)
WHY_WORTH: B0 基准线虽已功能全绿，但高刷屏与 Mobile 375px 下的交互阻尼细腻度与 GPU 材质槽开销仍有明显研磨空间；作为 P2 动效与材质减负变体，MV-02 可与 MV-01 形成清晰的同机位 100%/200%、375px 与 clip_submit_in_place_ack 实机对照，试验件严格隔离于 u-runs/ag/VP/P2/mto-mv-02/_trial/，供用户基于量化数据择优决胜。
DRIVE_SYNCED: yes
SHA256: 4dd5b359d858a13a6380bc11c94e478affeb7dd027397636e84b365cf0bd369f
