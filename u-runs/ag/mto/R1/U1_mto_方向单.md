# **U1\_mto\_方向单.md（MTO 全生态模型 · R1 · 三合体决胜升 U1）**

* **SHEET\_ID**：`U1-mto-R1`  
* **APPROVAL\_STATUS**：`APPROVED_BY_USER: 2026-11-29`（已批准放行 `ag-u/mto-U1` 沙箱开跑 U2）  
* **USER\_SUPPLEMENT**：交接包必须包含可直接上传部署的实体文件（主题增量 zip、`.glb` \+ `MODEL_MANIFEST.json`、全局驱动/样式与验证件，禁止仅交文字清单），并同步备份至 Google Drive（`DRIVE_SYNCED: yes`）  
* **ITEM**：`model-ecosystem/mto`（+ `model-product/mto` \+ `theme/mto`）  
* **BASE\_L5**：`Drive sv-model/mto/L5/v02/L5_mto_ecosystem_v02_手册.md`（`L5@v02`）  
* **PROTOCOL\_ALIGN**：SpaceVanta 总协议 v3.0（`00–13`，含 `11` 三端交付、`12` 模型资产与全局驱动层、`13` 路径配置）  
* **WINNER\_BASELINE**：三合体决胜母本（`MV-02` 临界阻尼 `zeta=1.0` \+ 4 槽轻量底座 \+ `MV-01` 工艺精雕/5-SKU 真 LOD/`#EDF3EC` \+ `TV-01` 模版微排版与品牌词保护）  
* **ISSUED\_BY**：Gemini ｜ **ISSUED\_AT**：2026-11-29  
* **PROFILE**：`model` ｜ **SANDBOX\_BRANCH**：`ag-u/mto-U1`（唯一总方 Antigravity；算力不足按总协议 v3.0 在 TRACK 写 `STATUS: HANDOVER` 交 Cursor `cu-u/mto-U1` 接管指定 `SCOPE`，用量计入同一 1M 总额）

# **一、机器可读配额与方向头（供 `scripts/u_quota.py check-sheet` 校验）**

```
PROFILE: model
TOKEN_QUOTA: 1000000
POOL_OVERHEAD: 50000
POOL_DIRECTIONS: 750000
POOL_FOLLOWUP: 150000
POOL_SUBMIT_RESERVE: 50000

DIR|D1|缺陷|ag|S|40000|融合 TV-01 与 MV-01 校准：落实 --sv-sage-tint #EDF3EC、BRAND_TERMS.json (translate="no" notranslate)、sv-core.js 默认市场 us 及 web-paths.json 校验 (scripts/paths_check.py)
DIR|D2|缺陷|ag|M|75000|将 MV-02 全局驱动 MtoGlobalDriver.js (zeta=1.0 临界阻尼 + 3s 静默回退) 正式迁入固定路径 web/public/sv-driver/ + components/sv-driver/（保持 public/sv-bundle/ 不动），彻底剥离冗余 mto-geometry.js
DIR|D3|功能|ag|L|150000|融合 MV-02 4 槽轻量骨架与 MV-01 5 款 SKU 真 LOD0>LOD1>LOD2 梯度，深化 SV_MOTHER_MTO_v01 动态挂载并补齐全目录 MODEL_MANIFEST.json（R2 sv-models -> https://assets.spacevanta.com/m/mto/，零 r2.dev，过闸 A/B/C）
DIR|D4|功能|ag|M|75000|落盘 links/LINKS.md（mto-status/shipping-intelligence/market-festival/bundle 标 LINKED；mto-model/catalog 标 DEFERRED）并撰写 deferred/mto-model-worker/PROPOSAL.md；联调已放行 workers/mto-status/（严守 protected-data.json、checkout* 禁动与本地币种/Stripe）
DIR|D5|功能|ag|S|40000|按 02_v2.0 将 G-0 入口槽位（90px 虚线圈）与 9 条 MTO 只读事件契约对接至 design/smart-model/SMART_MODEL_REGISTRY.md（智能模型伪智能体，零 LLM 实时调用、零交易 Fact）
DIR|D6|展示|ag|M|75000|三合体精雕定型：以 MV-02 (BLOCK 708 / PRISM 876 / FOLIO 164 · 60fps · 4 槽) 为底盘嫁接 MV-01 倒角阶梯底座与精密领环槽（压控 BLOCK <= 800 tris 守 60fps），并补齐真实物理 GPU 高 DPI 屏（非仅 SwiftShader）200% 防闪烁验证
DIR|D7|展示|ag|M|75000|融合 TV-01 模版微排版与 Cold 01 样式 2D 映射（S0 严守 0 WebGL/0 GLB、S0->S3 ΔE<=2、Mobile 375px <=2 小行 + D1），并按 11_v1.0 执行 L4 PASS 后清理 _trial/、写 FINAL.md 与三端同发（scripts/delivery_final.py pack/check）
DIR|D8|优化|ag|M|75000|巩固全生态 4 槽共享 PBR 材质标准（<=12 槽）与 MV-01/MV-02 文本面数口径一致（FOLIO 232->176->108），压低移动端着色器编译耗时并确保 V-P6 连续 5 轮 dispose() 零漂移与 E2 换季单实例
```

* **方向池合计**：`605,000 / 750,000`（剩余缓冲 `145,000`；`POOL_SUBMIT_RESERVE = 50,000` 严禁挪用，未用完作废）  
* **前置变体池决算**：`MV-01 (58,400) + MV-02 (52,600) = 111,000 / 150,000`（`model` 档）；`TV-01 = 48,200 / 75,000`（`template` 档）

# **二、逐方向目标、E0 红线与早停条件（D1–D8）**

| 方向 | 类别 / 档位 | 上限 | 核心目标与交付标准 | E0 红线与早停条件 |
| :---- | :---- | :---- | :---- | :---- |
| **D1** | 缺陷 · S | 40,000 | 全站落实 `--sv-sage-tint: #EDF3EC`（`13.89:1` AAA / `5.12:1` AA）、`BRAND_TERMS.json`（`translate="no" class="notranslate"`）、`sv-core.js` 默认市场 `us` 及 `scripts/paths_check.py` 全绿 | 零裸 hex（除 `dna.css`）；固定路径零删改即停 |
| **D2** | 缺陷 · M | 75,000 | 将 MV-02 验过之 `MtoGlobalDriver.js`（`zeta=1.0`、3s 静默回退）迁入固定路径 `web/public/sv-driver/` \+ `components/sv-driver/`，彻底剥离 `mto-geometry.js` 收口为纯 `.glb` \+ 本地 Poster 薄壳 | 严禁触碰 `public/sv-bundle/`；若移除导致 V-P5 断链立即早停报告 |
| **D3** | 功能 · L | 150,000 | 以 MV-02 4 槽轻量骨架承载 MV-01 5 款 SKU 真 `LOD0>LOD1>LOD2` 梯度，深化 `SV_MOTHER_MTO_v01`（0 三角/0 材质）动态挂载，全目录补齐 `MODEL_MANIFEST.json`（R2 `https://assets.spacevanta.com/m/mto/`，禁 `r2.dev`）并过闸 A/B/C | 单文件 ≤ 300MB（仓内 ≤ 90MB）；三层闸全绿即停 |
| **D4** | 功能 · M | 75,000 | 落盘 `links/LINKS.md`（过 `scripts/links_check.py`：`mto-status/shipping-intelligence/market-festival/bundle` 标 `LINKED`；`mto-model/catalog` 标 `DEFERRED`），撰写 `deferred/mto-model-worker/PROPOSAL.md`；联调已验 `workers/mto-status/`（4/4 PASS） | `protected-data.json`、`checkout*`、`workers/mto/` 零触碰；Stripe 不支持币种禁上线/禁替代 |
| **D5** | 功能 · S | 40,000 | 按 `02_v2.0` 将 G-0 入口槽位（`⌀24mm` 虚线圈）与 9 条只读事件汇入 `design/smart-model/SMART_MODEL_REGISTRY.md` 提案稿 | 严禁 LLM 实时工具调用、零化身、零交易 Fact；`?sv_agent=off` 无痕即停 |
| **D6** | 展示 · M | 75,000 | **三合体精雕定型**：以 MV-02（`BLOCK 708 / PRISM 876 / FOLIO 164` · 60fps）为底盘定向嫁接 MV-01 倒角阶梯底座与精密领环槽（压控 `BLOCK ≤ 800 tris` 守 60fps）；**必交真实物理 GPU 高 DPI 屏（非仅 SwiftShader）200% 防闪烁验证**（云端无物理 GPU 时交付一键本地验真页 \+ 窄范围 Cursor HANDOVER TRACK） | `pureBlackPct = 0.00%`、`W/C ≥ 1.60`、冷相 ≤ 8%、不升 `r3`；连续 2 轮无增益早停 |
| **D7** | 展示 · M | 75,000 | 合入 TV-01 模版微排版（Desktop 3 行 SEO、Mobile `375px ≤ 2` 小行 \+ D1、`clip_submit_in_place_ack` `CLS=0`）与 Cold `01` 样式 2D 映射（`S0` `0 WebGL · 0 GLB`、`ΔE≤2`）；按协议 11 预备清理 `_trial/` 与 `FINAL.md` 三端交付链路 | 严禁倒置 `D-09`（`Trust→Motivate→Remember`）；L4 `L4_RESULT: PASS` 后方清 `_trial/` |
| **D8** | 优化 · M | 75,000 | 锁定全生态 4 槽共享 PBR 材质标准（`≪ 12` 槽）并统一 `FOLIO` 文档面数口径（`232→176→108`），确保 `V-P6` 5 轮 `dispose()` 几何体漂移 `0`、E2 换季仅改单实例不染 E0 令牌 | 材质槽 ≤ 12 且视觉与 D6 像素一致即停 |

# **三、沙箱隔离、空转熔断与三端交付纪律（`07_v2.0` \+ `11_v1.0`）**

1. **沙箱隔离**：`ag-u/mto-U1` 只写 `u-runs/ag/mto/R1/`、`_trial/`、学习记录与申请文件，严禁改主干 `web/`、`assets/`、`design/`、`L5/v01/`、`L5/v02/`、`protected-data.json` 及 `checkout*`。  
2. **空转熔断**：单轮空转需用户签发 `RESUME_APPROVED`，连续两轮空转自动退回 Gemini 重做 U1（带 `REDO_OF_RETURN`）。  
3. **先审后清三端交付**：U2 完工提审 U3 逐项审批（`批准 U3-D1..D8`）并获 Gemini 在 `L4_mto_ecosystem_评审.md` 记 `L4_RESULT: PASS` 后，方在 `ag/` 合入分支清理全部 `_trial/`，写 `delivery/<branch>/FINAL.md` 并过 `scripts/delivery_final.py pack/check` 三端同发（GitHub 完整版 PR / Drive 备份 / 对话增量 zip）。正式交接包严禁只交文字索引，必须附带可直接上传部署的实体文件（主题增量 zip、自包含 .glb \+ MODEL\_MANIFEST.json、全局驱动与样式、INCREMENT\_MANIFEST.md 与 CHECKSUMS\_SHA256.txt）并同步备份至 Google Drive（DRIVE\_SYNCED: yes）。

