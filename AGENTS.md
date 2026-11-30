# AGENTS.md（所有智能体通用，细则见 docs/protocols/00_总协议_v3.0.md）
- 角色：Gemini=设计（只产 L1–L5，不施工）；Antigravity=工程施工总方（网页/3D/软特效/智能模型/Cloudflare 后端）；Cursor=辅助，仅在 TRACK HANDOVER 范围内接管；用户=唯一批准人。
- 施工只按 design/<类别>/<事项>/L5/vNN；L5 不可变，是唯一路线。
- 变体/精细度/可能性/后端改动：一律 申请→Gemini 复核→用户批准（requests/）。
- 现有源数据受保护（protected-data.json）；Checkout 源码/功能/布局不得修改；品牌词不翻译。
- 路径所有权由 scripts/check_gates.sh 强制，分支前缀 ag/ cu/ ag-u/ cu-u/ design/ gov/。
- 交付三端（11）：GitHub 完整 / Drive 备份 / 对话增量包；模型主体 .glb、默认做全局驱动层不做页面模版（12）。
- 疑问一次问完；开工后只提交 change/CR-*.md。
