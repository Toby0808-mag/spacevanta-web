# P2 专项升级申请（暂不施工，待基础版全过且批准后启动）：POOL-04 Cart `SFX-2-FSP` 多阶梯动效精细度与可视化里程碑升级

REQUEST_ID: pool04-cart-fsp-milestone-sweep-p2
TYPE: P2
BASE_ASSET: page-cart
KIND: W
TIER_SCOPE: ALL
MOUNT_SLOTS:
  - data-sv-vp-slot="cart-fsp-milestone"
  - data-sv-vp-slot="cart-routine-upsell"
UPGRADE_DIMENSIONS:
  - Motion Precision (Z4 ONLY): 在 `cart-fsp-milestone` 进度轨上精细打磨三档（Free Sea DDP / 8% Saving / US $130 Air Co-Pay Waiver）刻度锚点与 `<= 550ms cubic-bezier(0.22, 1, 0.36, 1)` 单次蓝缝光扫，数字与 `Z1` 结算按钮严格 0ms 静止
  - Visual/Layout: 于 `cart-routine-upsell` 空位增设「距下一省钱档位还差 1 件」极简温润补充条（纯 CSS 暖象牙卡，0% 金属、0% 光晕）
  - Degraded Fallback: 严格保持 Worker 超时/空值整块 `hidden` 与 `prefers-reduced-motion` 全静默终态
HYPOTHESIS: 将多档位里程碑视觉化收口于 Z4 进度条，既能让买手直观理解折前免邮与 $130 Air Waiver 规则，又不制造 Z1 焦虑弹窗。
BENEFIT: 提升客单与箱体满载率，同时坚守 `0%` 金属/`0%` 光晕与 `LOCK-Z0` Checkout 零侵入红线。
CAP: 14000 tokens
WHY_WORTH: 动效曲线与双端对比非常适合阶段二用 `generative_ui` 交互微调控件确认后落地。
DRIVE_SYNCED: yes
SHA256: e94773479cda703ae6f4cd86dc57ad445ad16a457c10c45928cdb8c764ec29d7
