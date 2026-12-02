# MTO 生态业务模型 A 代（L5@v02）P2 切换曲线与跨板块同步动效精细度申请

BASE_ASSET: SV_MP_MTO_STAGE_V1C_v01 + MtoGlobalDriver
KIND: M-E
TIER_SCOPE: ALL
HYPOTHESIS: 研磨板块 1 卫星小块切换中心模型的 C2 交互过渡曲线（ZONE: Z3, INTENSITY: I2：旧模型 140ms 微沉淡出、新模型沿临界阻尼 zeta=1.0 在 220ms 内微升落位且零穿底过冲），锁定板块 1→板块 2→板块 3 状态总线刷新 <=120ms（CLS=0.000, INP<=200ms），并严守板块 3 Z1 提交按钮 0ms 零动效阻塞与 3 次连点幂等防重。
BENEFIT: 消除商品切换生硬跳变与过冲穿底，保证桌面 1440×900 与移动 375×812 下三段跨板块实时同步丝滑无位移，且在 prefers-reduced-motion 或 ?sv_motion=off 下强制 0ms 直切降级。
CAP: 2100000
WHY_WORTH: 临界阻尼切换与 <=120ms 跨板块联动直接决定「一核三段同源主轴」的一体化手感，合并入 PROJECT mto-A-L5v02-v01 总包干额度内同步收口。
DRIVE_SYNCED: yes
SHA256: 51cffc27827844cc5a495c9c2afbe28e83c1da781b3df51e70fcc3984a6f13ec
