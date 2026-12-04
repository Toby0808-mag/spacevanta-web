# P1 专项升级申请（暂不施工，待基础版全过且批准后启动）：POOL-03 Collection 触控筛选抽屉与快捷预览体验升级

REQUEST_ID: pool03-collection-mobile-filter-sheet-p1
TYPE: P1
BASE_ASSET: page-collection
KIND: W
TIER_SCOPE: ALL
MOUNT_SLOTS:
  - data-sv-vp-slot="col-filter-drawer"
  - data-sv-vp-slot="col-card-quicklook"
  - data-sv-vp-slot="col-catalog-adapter"
UPGRADE_DIMENSIONS:
  - Interaction/UX (Mobile 375px): 将顶部 6 分类 + 4 饮食胶囊在移动端收拢为单行横滑 + 底部可关闭筛选面板，防止筛选条占满首屏并保持 `scrollWidth === 375`
  - Feature: 在 `col-card-quicklook` 挂载口增加轻量零动画单品成分/合规覆标快览卡，减少跳转中断
  - Content/Catalog Hook: 预留 `col-catalog-adapter` 在后端 `catalog` Worker 开放后自动接入批次库存与推荐排序
HYPOTHESIS: 移动端单手筛选面板与卡片级合规快览可将饮食胶囊组合筛选触达率与 INP 响应手感再提升一档，同时零干扰首屏货盘浏览。
BENEFIT: 解决多饮食胶囊叠加筛选在 375px 窄屏下的纵向占用，保留 CA 首月食饮门控 100% 强制锁。
CAP: 16000 tokens
WHY_WORTH: 基于 `sv-global-collection` 预留挂载口渐进增强，不改动既有筛选逻辑与 CA 门控硬规则。
DRIVE_SYNCED: yes
SHA256: d1d11603ec2031d31ff9d8d9bc9bab1255ae288f4ad84d829793e30235dd9594
