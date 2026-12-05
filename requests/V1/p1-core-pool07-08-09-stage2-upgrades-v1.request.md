# V1 专项升级统一申请（暂不施工，待基础版全过且 Gemini 复核 + 用户批准后启动）：P1 核心业务组（POOL-07 Scene / POOL-08 Custom Studio MTO / POOL-09 Privilege）阶段二升级评估与合并提案

REQUEST_ID: p1-core-pool07-08-09-stage2-upgrades-v1
TYPE: V1
BASE_ASSET: page-scene,page-mto,page-privilege
KIND: W
TIER_SCOPE: ALL
MOUNT_SLOTS:
  - POOL-07: data-sv-vp-slot="scene-overlabel-compare", data-sv-vp-slot="scene-3d-lookbook-stage"
  - POOL-08: data-sv-vp-slot="mto-3d-dimension-preview", data-sv-vp-slot="mto-tariff-route-matrix"
  - POOL-09 (HOLD_AT_L5_RECOMMENDED): data-sv-vp-slot="privilege-tasting-wheel-free-selector", data-sv-vp-slot="privilege-micro-lot-timeline"
UPGRADE_ASSESSMENT_BY_TEMPLATE:
  - RECOMMENDED_STAGE2 · POOL-07 (Scene 枢纽与详情页):
    - Visual/Interactive (`generative_ui` + `web-app-development`): 将 `scene-overlabel-compare` 从当前双按钮切换抽屉升级为可拖拽「原装内袋封口 vs 东莞 FDA/FSA/CFIA 英文合规覆标」左右滑幕比对器（支持触控与键盘无障碍调节，零外部大库），直观消除海外买手对原产与英文覆标的疑虑。
    - Mobile UX (`375px`): 在 `scene-3d-lookbook-stage` 增加移动端热点编号与底部紧凑说明条联动，并在保持 `UK <= £135` 税限锁与 `Z1` 零动画的前提下强化 4+1 混血套装与 Bundle 2 件换装（`crossPoolLimit=2`）的可视化对比。
  - RECOMMENDED_STAGE2 · POOL-08 (Custom Studio / MTO 双轨工艺页):
    - Feature/Generative UI (`generative_ui` + `web-app-development`): 在 `mto-3d-dimension-preview` 挂载实时毫米尺寸平面/立面比例蓝图预览（随 `width_cm` 30–240cm 与 `depth_cm` 20–70cm 及材质岩板/304 钢/桦木联动重绘，不改已锁 `U1-mto-R1` 3D 驱动层），显著降低 `$0` 可行性询价前的尺码理解成本。
    - Layout/Compliance UX: 在 `mto-tariff-route-matrix` 将 US / UK 0% 关税 / CA 关税拦截清单升级为一眼可读的三站清关决策对照卡（继续 100% 强制锁死美加高关税禁区并彻底剥离标准小家电）。
  - KEEP_AT_L5_RECOMMENDED · POOL-09 (Privilege 特权页):
    - Assessment: 施工与 Playwright 实测表明当前 `L5@v01` 静奢三段结构（无订阅首屏 + 贯穿式 `--sv-fx-seam-grad` 蓝缝三段轴 + 当季 3 款 `$0` 试吃小样预选墙）已完全达成去转盘/去 `HK$` 的高级静奢目标；**不建议做重度交互升级或游戏化组件**，仅在 Gemini 认为必要时于 `privilege-micro-lot-timeline` 追加轻量静态季度小批量微烘排期条，否则建议直接保留 `L5@v01`。
HYPOTHESIS: 将阶段二算力精准聚焦在 POOL-07（双态覆标滑幕比对）与 POOL-08（实时毫米尺寸蓝图 + 三站关税决策卡）两处高转化痛点，同时保持 POOL-09 静奢克制，可在不超 DNA 金属/光晕配额且零破坏已锁 3D 驱动的前提下最大化首单信任与 MTO 有效询价转化。
BENEFIT: 一份统一申请覆盖整个 P1 核心业务组（含明确“建议升级”与“建议维持 L5”的客观实测结论），便于 Gemini 一次性裁决并避免对非必要页面过度施工。
CAP: 24000 tokens
WHY_WORTH: 全部升级挂载口（`data-sv-vp-slot`）已在 P1 `L5@v01` 底座完整预留并通过真机 Playwright 验证；批准后可直接按 `web-app-development` + `generative_ui` 分槽位精准落位。
DRIVE_SYNCED: yes
SHA256: 9c795938ca6327c25ac2ca39c7544478a34c6b1479c94e964bde2760d5078f4f
