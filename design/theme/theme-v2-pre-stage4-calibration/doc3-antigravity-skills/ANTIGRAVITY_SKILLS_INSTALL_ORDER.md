# 文件三：Antigravity 施工方 Skills 安插总指令文件（Theme v2.0 网页搭建 & 3D 模型专属）

- **签发时间**：2026-12-06T21:20:00+09:00
- **适用对象**：Antigravity 前端施工方（`ag/` / `ag-u/` 分支，依《总协议 v4.2》仅操作前端视觉、交互、3D 渲染与软特效）
- **安插目标目录**：项目仓库根目录 `.agent/skills/`（若 Antigravity 运行环境使用 `.antigravity/skills/` 或 `.cursor`/自定义 skills 目录，保持 4 个子目录原名与 `SKILL.md` 结构原样同步）
- **同步配套引用**：
  - 上游架构标准：`doc1-web-baseline/01_SpaceVanta_Theme_v2_Web_Architecture_Baseline_v2.0.md`
  - 色彩扩展标准：`palette-v2/PALETTE_v2.0.json` & `sv-palette-v2-ext.css`
  - 后续 Stage 4 3D 细节标尺：待签发之《文件二：3D 全生态业务模型 & 3D 商品建模交互式定义》

---

## 一、本次安插的 4 项核心 Skills 总览与自动触发路由

| 编号 | Skill 目录名 | 负责领域 | 自动触发场景 |
| :---: | :--- | :--- | :--- |
| **S-01** | `sv-web-wave-architecture` | 网页搭建基准架构 | 任何模板/页面开发、Stage 3 分支复核、布局排版、SEO 隔离、2D 兜底与跨页视图记忆开发。 |
| **S-02** | `sv-palette-v2-and-softfx` | PALETTE v2.0 色板与软特效 | 任何样式编写、类目延伸色挂载、SFX-1~4 动效与 `r3/r2/r1` 降级、WCAG 对比度自检。 |
| **S-03** | `sv-3d-ecosystem-ascension` | 全生态 3D 业务模型页内升维 | Bundle / MTO / Scene 3D 独立空间施工、模型内全功能直操与信息栏承载、Desktop 8K/12K 与 Mobile 375px 视觉压迫触感调优。 |
| **S-04** | `sv-3d-product-r2-and-gates` | 3D 商品建模集成与红线门禁 | PDP/Collection `M-P` 商品 3D 挂接、`HS_<n>`/`SVFX_*` 锚点配置、R2 `assets.spacevanta.com` / KTX2 / SHA256 校验、五类故障注入与 18 冻结地基自检。 |

---

## 二、给 Antigravity 的标准安装与激活指令（可直接复制下发）

```text
【系统级技能装配指令 · Space Vanta Theme v2.0】
请将随附包内 `doc3-antigravity-skills/skills/` 下的 4 个独立技能目录原样安插至仓库 `.agent/skills/`：
1. `.agent/skills/sv-web-wave-architecture/SKILL.md`
2. `.agent/skills/sv-palette-v2-and-softfx/SKILL.md`
3. `.agent/skills/sv-3d-ecosystem-ascension/SKILL.md`
4. `.agent/skills/sv-3d-product-r2-and-gates/SKILL.md`

装配与执行铁律：
1. 不得私自删减或弱化任一 SKILL.md 中的硬红线（18 个 Stage 1 L5@v02 冻结地基零改动、LOCK-Z0 Checkout 0% 侵入、LOCK-Z1 交易区零动效、Trust Policy 0 容忍、零裸 Hex、零纯白 #FFFFFF、零 HK$、广东空间跨境唯一主体）。
2. 不得触碰 `workers/`、`contracts/`、`design/` 与 `protected-data.json`；前端仅按契约只读消费 Worker 接口。
3. 装配完成后，先基于 `sv-web-wave-architecture` 与 `sv-3d-product-r2-and-gates` 协助开展 Stage 3 终审分支回查（确认地基牢固度与兼容/扩容/延伸三性）；待《文件二》确认签发后，立刻全量启用 4 项 Skills 切入 Stage 4 施工。
4. 装配完毕请回传 4 个 `SKILL.md` 的落盘路径与 SHA256 校验确认。
```

---

## 三、Skills 优先级与冲突裁决
- 当多个 Skill 同时命中（例如在 Bundle 页同时做 3D 升维与 PALETTE v2.0 换色），遵循总协议冲突优先级：**用户明文指令 > 10 全局协议 > 00 总协议 > `LOCK-Z0 / LOCK-Z1 / 18 冻结地基` > 各 Skill 专项规则**。
- 待《文件二（3D 模型交互定义）》正式定稿后，仅需对 `S-03` 与 `S-04` 追加增量交互参数表，无需推翻重装。
