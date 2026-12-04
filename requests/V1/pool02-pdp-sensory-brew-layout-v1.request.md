# V1 专项升级申请（暂不施工，待基础版全过且批准后启动）：POOL-02 PDP 感官冲调与排版结构升级

REQUEST_ID: pool02-pdp-sensory-brew-layout-v1
TYPE: V1
BASE_ASSET: page-pdp
KIND: W
TIER_SCOPE: ALL
MOUNT_SLOTS:
  - data-sv-vp-slot="pdp-gallery-zoom"
  - data-sv-vp-slot="pdp-ddp-timeline"
  - data-sv-vp-slot="pdp-routine-crossfeed"
UPGRADE_DIMENSIONS:
  - Page/Layout: 在 L5@v01 55/45 双栏基础上，增设高对比「30-Second Brew & Serving Ratio」视觉卡槽与桌面端图廊贴边吸顶节奏（Z1 零动画区保持 0% 侵入）
  - Feature/Content: 接入公开 `metafields` 过敏原速览表（Nut-Free / Allergen Check）+ 生成式 `web-app-development` 美学风味坐标图（零第三方弹窗脚本）
  - Visual: 仅在 E1 档内精修四态图廊标题蒙层与鼠尾草绿质检抽屉排版层级（严禁动 E0 底色与 LOCK-Z0）
HYPOTHESIS: 单品验证页在保留冷静 L5 秩序下，增加一眼可读的 30 秒冲调比例与过敏原速查排版，可降低买手加购前疑虑并提升进入 `/pages/bundles` 配组转化率。
BENEFIT: 兼顾首屏 3 秒可读性与深度配料/制法透明度，强化高意图买手信任并保持 `CLS = 0` 与 Z1 零动画纪律。
CAP: 18000 tokens
WHY_WORTH: 复用已预留的 `data-sv-vp-slot` 挂载口，不改 PDP 底层加购与 Worker 契约，可于第二阶段直接运用 `web-app-development` + `generative_ui` 输出可视化对照后批复合入。
DRIVE_SYNCED: yes
SHA256: d794786b4139c5fbe108bc7bde22eee36a6a6a232622714c4d8717ad28c1e100
