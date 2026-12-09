# SpaceVanta Theme v2.0 — 跨阶段交接锚点（ANCHOR · Stage 4-A + Wave FX-2 收口 → Stage 4-B 接入跑道）

- **生成时间**: `2026-12-09T12:45:00+08:00`
- **智能体角色**: Antigravity (AG · 前端施工总方)
- **GitHub 仓库**: `Toby0808-mag/spacevanta-web`
- **当前签收分支**: `ag/theme-v2-bedrock-deep`（本地隔离工作树：`/Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1`；未切 `main`，未 `push origin`）
- **三端归档节点（协议 11 v2.1）**: `sv-theme/theme-v2-bedrock-deep/A/X/L5@v03/正式交付/`（沿用主线统一树，保留既有 `L5` 历史目录完整不删）
- **代码冻结基线提交（`web/` 零改动锁）**: `b37dff1304d096610526955af67ed61f2df63ffc`（Gemini `PATCH-FX2-R1 FULL_PASS`）
- **统一地基起点**: `7b25f17`
- **主题根可直传增量包**: `delivery/ag-theme-v2-bedrock-deep/packages/Stage4A_WaveFX2_Bedrock_WebIncrement_b37dff1.zip`
  - **对比区间**: `7b25f17...b37dff1304d096610526955af67ed61f2df63ffc`（`--strip web/ --kind chat`，新增 `4` / 替换 `29` / 删除 `0`，共 34 文件含 `INCREMENT_MANIFEST.md`）
  - **SHA-256**: `b483547328a63ab0dc1205fddccc467f2812878e162b20acc2a73522597bbd70`
- **审批边界声明**: Gemini `FULL_PASS` 为视觉与工程验收签收，不构成合入 `main` 或生产上线批准；后续分支合入与生产推送均须由用户明文批准执行。

---

## 1. Stage 4-A + Wave FX-2 已闭环里程碑链条

| 阶段节点 | 提交 SHA | 状态 | 核心收口内容 |
| :--- | :---: | :---: | :--- |
| **统一源地基融合** | `7b25f17` | `FULL_PASS` | R2.5 去框化底座 + `SV-Spatial-Kernel v2.5` + `SV-FX-Source v1.1` + 8 项纯 `SFX-2` 全局组件融合晋升 |
| **Stage 4-A Batch 1** | `ffa5a73` | `PASS` | `PALETTE v2.0` 6 类目 AAA 延伸色、正式编辑部排版分域锁、文案字典 `v2.2`（去 AI / 9 词 `notranslate` / 三站口径）、SEO 物理隔离墙 `v2.5` |
| **Stage 4-A Batch 2** | `2dca213` | `PASS` | Hero 3 热珠、指导书签、跨页回显与 `2D/3D` 视图记忆、动效梯队去线性、现存 Bundle P1/P2 只读靶机三性压测 |
| **Stage 4-A PATCH_R1** | `2708439` | `PASS` | `F-01 ~ F-06` 校准（标准 6 类目键名、纯 `SFX-2` 边界还原、`SVFrameClock` / `pan-y` / `z1GapPx` 真实遥测、6 空槽端点键名对齐） |
| **Stage 4-A PATCH_R2** | `35972ad` | `FULL_PASS` | `V-01 ~ V-08` 全量 20/20 双端实图视觉签收（Metal WebGL2 托盘实景、按钮词距、Cart 4B 样本图、`/en-ca/` 纯器物主图、2D 单一芯片） |
| **Wave FX-2 v1.1** | `09d0a5c` | `PASS` | `NB-01 ~ NB-03` 前置收口 + 5 项外挂插件（`SFX-1-OPENING-SEAM`、`SFX-4-HERO-GLASS`、`SFX-4-SPATIAL-CARD-PLANE`、`SFX-4-CRAFT-LAYERS-PORTAL`、`SFX-4-WORKBENCH-2D-DEPTH`） |
| **Wave FX-2 PATCH-FX2-R1** | `b37dff1` | **`FULL_PASS`** | `FX2-01 ~ FX2-05` 集中收口（移动端 2D `overflowX === 0`、单行胶囊 + `offsetLeft/offsetWidth` 1.5px 蓝缝滑轨、Hero `Z-Front > Z-Mid > Z-Back` 零压覆眉标、移动端工艺升维窗 `Close` + 无腰斩、`endTransformsNone === true`） |

---

## 2. 冻结红线与核心验真基线（Stage 4-B 继承不回退）

- **18 个 Stage 1 `L5@v02` 冻结地基文件**: `0 bytes diff`（永久只读）
- **`web/public/sv-driver/fx/sv-fx-source-core.js`**: `0 bytes diff`（`v1.1.0`，`10,738 B` gz 封顶只读）
- **`web/theme.config.json`**: `0 bytes diff`（Stage 4-A 全程未触碰，留待 Stage 4-B 按配置单专项切流）
- **`web/sections/sv-page-bundle-v2.html`**: `0 bytes diff` vs `7b25f17`（`NB-02` 已完整还原，零合流冲突隐患）
- **现存 Bundle P1/P2 只读资产**: `assets/3d/ecosystem/*` 与 `web/public/sv-model/space/*` 全程 `0 bytes diff`
- **零私有模版蔓延**: `web/templates/` 新增文件数 `=== 0`
- **性能与合规实测（`b37dff1`）**:
  - `STRICT_HEX=1 bash scripts/check_gates.sh` **12/12 全绿**（0 裸 Hex、0 `!important`、0 `@layer sv.locks`）
  - 全套双端实机截图纯白 `#FFFFFF` 像素合计 **`0`**
  - Home 首屏 `CLS === 0`、`lcpMs: 80.9ms`、`maxLongTaskMs === 0`；Wave FX-2 外挂增量 JS `9,966 B` gz、CSS `3,894 B` gz
  - `maxContexts === 1`（Wave FX-2 零新增 WebGL 上下文）；SEO 4 态（`r3 / r2 / r1 / jsDisabled`）SHA-256 漂移 **`0.0%`**
  - `/checkout*`（`LOCK-Z0`）、`Z1` 交易主区（`LOCK-Z1`）、`policy-lite` 物理短路零侵入；`/en-ca/` 首月锁非食饮 `Pool 4+5`；唯一商业主体广东空间跨境（`USCC: 91441900MAD1567G0A`）

---

## 3. 地基占位声明与 Stage 4-B 预留接口映射表

当前地基为**纯前端冻结快照**，所有后端实网链路与 3D 模型远端资产均通过标准化端口安全静默兜底，可直接平滑切入 Stage 4-B：

| 预留通道 / 配置键 | 当前 Stage 4-A 状态 | 前端已就绪接收层 | Stage 4-B / 后续接入方式 |
| :--- | :--- | :--- | :--- |
| **`bundle` ↔ `shipping` 实网报价链**（`sv_bundle_worker_url` / `sv_shipping_worker_url`） | `web/theme.config.json` 保持空槽（静默 `UNLINKED`，零报错，消费本地 DDP/阶梯规则兜底） | `SVModelDataPort` + `sv-tpl-runtime.js` + `sv_allowed_worker_origins` 白名单校验器已就绪 | **Stage 4-B 首要切流项**：按用户签发的 Stage 4-B 配置单注入已验证 Worker URL 与白名单域名，跑通 Bundle 凑单阶梯折 × 跨境 DDP 运费联动 |
| **`catalog` 商品主数据链**（`sv_catalog_worker_url`） | 空槽 `UNLINKED`（当前按 `metadata-c03-v1.json` 43 款增强元数据 + 4000K 本地干净样本运行） | `LIVE_WORKER > C-03 > STATIC_FALLBACK` 三级优先级链路已锁定（含 `clean_override_url` 与 `/en-ca/` 12 款非食饮过滤锁） | Stage 4-B 注入实网 Catalog Worker 后自动升格至第一优先级，断网/超时无感回退 C-03 |
| **其余业务端点**（`promotion` / `mto` / `festival`） | 空槽 `DEFERRED` / `UNLINKED` 静默占位 | 6 端点统一状态机已就绪，未配置端点绝不抛异常或阻塞首屏渲染 | 不阻塞 Stage 4-B 核心切流；待 Codex 对应沙盒签收后按配置单逐项点亮 |
| **Bundle / MTO 3D 模型远端实体**（`sv_models_base` / `SVMeshAssetSource`） | 保持只读本地夹具与 4000K 实拍占位 / 2.5D 兜底工作台（模型尚未上传对象存储） | `SVModelDataPort`、`SVMeshAssetSource`（预留 `glb-ktx2` 切口）与 `sv-page-bundle-v2.html` 零改动契约已就绪 | 待 Codex P3（`cx-p3/bundle-B-v2-hardening`）与模型专项线（`ag/model-deep-bundle` / `ag/model-deep-mto`）完成并由用户上传远端存储后平滑替换 URL 基址 |

---

## 4. 新对话启动 Stage 4-B 接续操作指引

1. **检出与基线核验**:
   - 进入工作树 `/Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1`（或从 `ag/theme-v2-bedrock-deep` 切出用户指定的 Stage 4-B 施工分支）：
     ```bash
     git status -sb
     git log -2 --oneline
     ```
   - 核对 `web/` 代码与 `b37dff1304d096610526955af67ed61f2df63ffc` 完全一致（`git diff b37dff1304 -- web/` 预期为空）。
2. **Stage 4-B 开工前置输入**:
   - 读取本锚点文件（`verify/ag/ANCHOR_STAGE4A_WAVEFX2_TO_4B.md` 或 `delivery/ag-theme-v2-bedrock-deep/ANCHOR.md`）。
   - 接收用户签发的 **Stage 4-B 切流配置单**（含 `web/theme.config.json` 目标端点、允许源白名单、以及 `requests/BACKEND/` 或 Codex 契约对齐口径）。
   - **分工铁律**：前端（Antigravity）仅按获批配置单与前端消费层（`web/theme.config.json` / `web/public/sv-templates/*`）接入联调，**严禁触碰 `workers/`、`contracts/`、真实密钥或生产后端写入**（后端与安全兜底由 Codex 独立负责，生产部署由用户执行）。
3. **Stage 4-B 联调必守不变量**:
   - 18 个 Stage 1 `L5@v02` 冻结文件与 `sv-fx-source-core.js` 继续保持 `0 bytes diff`；
   - `/checkout*`（`LOCK-Z0`）零脚本注入、`Z1` 价格/主 CTA 节点（`LOCK-Z1`）零动效包裹、`0` 裸 Hex、`0 px #FFFFFF`、`0` `HK$/HKD`、`/en-ca/` 非食饮锁与 SEO 4 态 `0.0%` 漂移全程不回退。
