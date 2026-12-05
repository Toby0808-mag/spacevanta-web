# V1 专项升级申请（暂不施工，待基础版全过且批准后启动）：POOL-12 冲调指南交互式「30cm 台面空间 + 30 秒冲调」工具卡升级

REQUEST_ID: pool12-journal-interactive-brew-guide-v1
TYPE: V1
BASE_ASSET: page-editorial
KIND: W
TIER_SCOPE: ALL
MOUNT_SLOTS:
  - data-sv-vp-slot="journal-brew-calculator"
  - data-sv-vp-slot="about-hub-timeline"
UPGRADE_DIMENSIONS:
  - Feature/Interactive Content: 在 `journal-brew-calculator` 挂载口运用 `generative_ui` + `web-app-development` 嵌入交互式「桌面宽度（25cm–45cm）+ 冷/热双冲调比例（3s Espresso / Matcha / Oat）」计算器组件，实时生成对应 3–6 件配组推荐直通 `/pages/bundles`
  - Page/Layout: 在 `about-hub-timeline` 增加「原料产地 → 东莞 CNAS/PONY 核验 → 英文合规覆标 → DDP 合箱发运」视觉化节点时间线
  - SEO/Structured UX: 为 3 篇指南补充 HowTo JSON-LD（不含虚假评分），与现有 `Article` / `BreadcrumbList` 互补强化长尾词抓取
HYPOTHESIS: 用实用交互计算器把长尾阅读流量自然转换为 Scene 与 Bundle 选品意图，比纯静态文本更容易在桌面端产生高停留与双向点击。
BENEFIT: 强化内容转化同时保持 `metal <= 12%` 与 Zero Dark-Pattern 纪律，POOL-13（`NO_VARIANT`）完全不受影响。
CAP: 16000 tokens
WHY_WORTH: 已预留清晰挂载口与洁净样式层，阶段二可直接以 `generative_ui` 产出互动控件并与你联调拍板。
DRIVE_SYNCED: yes
SHA256: c6837359eff657ab134194c44c86116df33f66f2bed864d8c335cbf3b65ddd21
