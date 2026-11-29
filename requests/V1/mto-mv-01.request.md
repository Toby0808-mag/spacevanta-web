# V1 变体申请单：MV-01（MTO 生态/SKU 工艺精雕与真 LOD 梯度 + --sv-sage-tint 回暖 #EDF3EC）

REQUEST_ID: mto-mv-01
TYPE: V1
ROLE: ag
L5_REF: Drive sv-model/mto/L5/v02/L5_mto_ecosystem_v02_手册.md (L5@v02)
STATUS: PENDING_REVIEW
BASE_ASSET: SV_MP_MTO_BLOCK_v01, SV_MP_MTO_PRISM_v01, SV_MP_MTO_FOLIO_v01, SV_MTO_SKU_01..05_v01 (L5@v01 B0)
HYPOTHESIS: 在严格不触碰 E0 红线（SV_MOTHER_MTO_v01 0 三角锚点、Warm/Cool W>=1.6C 且冷色<=8%、r_target=r2）的前提下，对 Track 01/02/03 生态主体与 5 款跨品类 SKU 实施倒角/接缝槽/微纹理工艺精雕与严格递减的真 LOD0/LOD1/LOD2 梯度，并同步将 --sv-sage-tint 回暖至 L5@v02 校准色值 #EDF3EC（H=111.4°，ink 13.89:1 AAA / ink-muted 5.12:1 AA），可在同机位 100%/200% 近景下显著提升工业精工质感且保持 60fps 与极低显存占用。
BENEFIT: 1) 消除 B0 阶段基础几何体在 200% 特写下的轮廓平直感，强化 SpaceVanta「暖纸之上一条冷色接缝」的精密质感；2) 建立真实 LOD0→LOD1→LOD2 面数递减梯度并配齐 MODEL_MANIFEST.json 与三层闸（A/B/C，含 three.js GLTFLoader + react-three-fiber useGLTF 实载）；3) 将原位提交确认框回暖至 #EDF3EC，在保持 AAA/AA 对比度与 W/C>=2.35 的同时更自然融合暖纸底色。
CAP: 75000 (model 档位复核/追加池 150k 内，M 级单方向上限 75k；U1 沙箱暂不开跑)
WHY_WORTH: MTO 是高客单定制核心入口，客户在 Track 01 展台与 Track 02 拆解定制时会高频近距审视材质倒角与领环接缝；MV-01 通过受控 V1 工艺精雕、真 LOD 梯度与回暖确认框协同优化，可直接在同机位 100%/200% 与 375px 对比图中量化验证视觉与性能双收益，试验件严格隔离于 u-runs/ag/VP/V1/mto-mv-01/_trial/。
DRIVE_SYNCED: yes
SHA256: 11f43049040263d265776d4fe83f333f70eecc9a21d99d291c86523ea75b9762
