# V1 网页模版变体申请单：TV-01（MTO 网页模版正式交付前固定一轮变体）

REQUEST_ID: mto-tv-01
TYPE: V1
ROLE: ag
L5_REF: Drive sv-model/mto/L5/v02/L5_mto_ecosystem_v02_手册.md (L5@v02 §9.3 & 06_变体与精细度协议_v1.0 §3.7)
STATUS: PENDING_REVIEW
BASE_ASSET: MTO_THEME_SECTIONS_V02 (mto-mother, mto-status, mto-child-hot, mto-child-cold · L5@v01 B0)
HYPOTHESIS: 依据 06_变体与精细度协议_v1.0 §3.7（网页模版在正式交付前默认固定跑一轮变体，本事项未标注 NO_VARIANT），在严格锁定 E0 红线（D-09 Trust→Motivate→Remember 顺序、Mobile 375px 模型上方 <= 2 小行 + D1 吸附栏、submit_in_place_ack 零跳转/CLS=0、G-0 槽位、品牌词 translate="no" notranslate、零裸 hex）的基础上，围绕 Track 01 卫星块交互排版密度、Track 03 场景卡网格与三翼表单阅读节奏、Remember 条卡片视觉层级及 --sv-sage-tint (#EDF3EC) 原位确认条微排版进行受控参数级 V1 探索，可提升 Desktop 首屏信息清晰度与 Mobile 375px 单手转化可达性。
BENEFIT: 1) 严格履行协议 06 网页模版固定一轮变体制度，提供可横向评分（L4 九维 D-01..D-09）的实机对照方案；2) 在 1440x900 与 375x812 双端对比图中直观检验 clip_submit_in_place_ack 原位轻提示、mto-whisper-i1 (<=80ms) 与 Remember 追踪条的首屏视觉平衡；3) 同步验证 L5@v02 私有路径规范（sections/sv-mto/ 与 public/sv-mto/）与全局驱动层 web/public/sv-driver/ 的对接纯净度，试验件严格隔离于 u-runs/ag/VP/V1/mto-tv-01/_trial/。
CAP: 75000 (template 档位复核/追加池 75k 内，L 级单方向上限 75k；U1 沙箱暂不开跑)
WHY_WORTH: 本事项为网页模版与 3D 生态复合交付，L5@v02 明确未标注 NO_VARIANT 且要求正式交付前完成固定一轮模版变体验证；通过 TV-01 输出同机位 100%/200%、375px 与 clip_submit_in_place_ack 实机对比图和 L4 九维评分表，可在零破坏 B0 基线的前提下为用户锁定最优可合入模版形态。
DRIVE_SYNCED: yes
SHA256: e6d4ffe755a34442f77c23d06a44837ca1eed53ee90acdae5642e1009e8ed6be
