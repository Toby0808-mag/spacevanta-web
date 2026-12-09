# SpaceVanta Theme v2.0 — 跨阶段交接锚点（Stage 4-B 收口 → Batch 1 Single-Focus Precision Runs）

- **状态标牌**: `[DONE · FULL_PASS] Stage 4-B Bundle <-> Shipping Live Cutover + 4-State Postcode/Remote Surcharge + Global SVCustomerHelp CLOSED @ 0c70156e67`
- **生成时间**: `2026-12-09T15:50:00+08:00`
- **智能体角色**: Antigravity (AG · 前端施工总方)
- **GitHub 仓库**: `Toby0808-mag/spacevanta-web`
- **当前签收分支**: `ag/theme-v2-bedrock-deep`（本地隔离工作树：`/Users/huzetao/Downloads/spacevanta-web/.worktrees/stage4a-batch1`；代码冻结基线 `0c70156e67b3ca77322254b89e073cdbe1d45928`；未切 `main`，未 `push origin`）
- **三端归档节点（协议 11 v2.1）**: `sv-theme/theme-v2-bedrock-deep/A/X/L5@v03/正式交付/`
- **统一地基起点**: `7b25f17` → **Stage 4-A + FX2 打包锚点**: `7a4b32ad4dcc22323aaead815a8b3e4db06fe88f`（代码 `b37dff1`）→ **Stage 4-B 代码冻结**: `0c70156e67b3ca77322254b89e073cdbe1d45928`
- **Stage 4-B 纯前端增量包**: `delivery/ag-theme-v2-bedrock-deep/packages/Stage4B_LiveCutover_WebIncrement_0c70156.zip`
  - **对比区间**: `7a4b32ad4dcc22323aaead815a8b3e4db06fe88f..0c70156e67b3ca77322254b89e073cdbe1d45928`（`--strip web/ --kind chat`，新增 `2` / 替换 `9` / 删除 `0`，共 12 文件含 `INCREMENT_MANIFEST.md`，标注 `UNIFIED_BEDROCK_BASE: 7b25f17`）
  - **SHA-256（见 `Stage4B_LiveCutover_SHA256SUMS.txt`）**: `fb1a5daea04f211e5d532f75a9e8d972b4a5f3cf74a053122d331a003fc82be6`
- **复核与安全并审说明**:
  - Gemini L4 视觉与交互复核：`FULL_PASS`；
  - Codex §4A.1-3 安全送审单 `verify/ag/REQ_CODEX_STAGE4B_SECURITY_R1.md` 已就绪并归档，按用户安排留待**正式发布前统一执行前后端数据链路安全并审**；
  - Gemini `FULL_PASS` 不构成对 `main` 合入或生产上线的批准；合入与生产推送均须由用户明文批准执行。

---

## 1. Stage 4-A → Stage 4-B 已闭环里程碑链条

| 阶段节点 | 关键提交 SHA | 状态 | 核心收口内容 |
| :--- | :---: | :---: | :--- |
| **统一源地基融合** | `7b25f17` | `FULL_PASS` | R2.5 去框化底座 + `SV-Spatial-Kernel v2.5` + `SV-FX-Source v1.1` + 8 项纯 `SFX-2` 全局组件融合 |
| **Stage 4-A + Wave FX-2 收口** | `b37dff1` / `7a4b32ad` | `FULL_PASS` | PALETTE v2.0、文案字典 v2.2、SEO 隔离墙 v2.5、Wave FX-2 5 项插件与 3D 升维底座 |
| **Stage 4-B 实网切流** | `259cb39` | `PASS` | `web/theme.config.json` 显式白名单收口（0 通配符 / 0 `catalog`）、`bundle-r004` 3 路由接入、`001H-R47.1` `POST /quote` 4+1 模式、邮编四态 Fail-Open + Remote 独立附加费、全局 `SVCustomerHelp` |
| **PATCH-S4B-R1 集中微修补** | `0c70156e67` / `9768d9b` | **`FULL_PASS`** | `S4B-V01`（WhatsApp 深墨色 + 抽屉打开/3D 升维 `STATE_2_ASCENDED` 隐藏浮窗）、`S4B-V02`（Bundle `460px` 舞台占位卡 + Cart 偏好卡 4 项勾选框露全）、`S4B-V03`（39 款实网缩略图 `0` 缺失）、`S4B-V04`（`/en-ca/` 隐藏 4 枚食品忌口胶囊）、`S4B-V05`（跨站英镑/加元实时重定价 `£108.68`） |

---

## 2. 冻结红线与实测全绿基线（Batch 1 继承不回退）

- **代码零变更校验**: `git diff 0c70156e67..HEAD -- web/ links/LINKS.md` === **`0 bytes diff`**；
- **18 个 Stage 1 `L5@v02` 冻结地基文件**、`sv-fx-source-core.js`、`sv-page-bundle-v2.html`、`assets/3d/ecosystem/ag`、`web/public/sv-model/space`、`workers/`、`contracts/`、`protected-data.json`、`design/`、`web/templates/`、`/checkout*`（`LOCK-Z0`）：全程 **`0 bytes diff`**；
- **全局红线**: `STRICT_HEX=1 bash scripts/check_gates.sh` 12/12 全绿（0 裸 Hex、0 `!important`、0 `@layer sv.locks`）；全套 8 张 PNG `0 px #FFFFFF`；Mobile 375px `overflowX === 0`；SEO 4 态 SHA-256 漂移 `0.0%`；Brand Terms `unwrappedCount === 0`；`llmCallsCount === 0`；`maxContexts === 1`；`0` `HK$/HKD`；`0` Cocoa 混入。

---

## 3. 下一阶段入口（Batch 1 Single-Focus Precision Runs）

1. **下一阶段路线**：
   - **`Batch 1 Single-Focus Precision Runs (Run 1-A 4K Perf -> Run 1-B Visual Presence & P1 -> Run 1-C Component Tactile P2)`**
2. **前置输入与边界**：
   - 保持 `web/` 代码起点与 `0c70156e67b3ca77322254b89e073cdbe1d45928` 完全一致（Stage 4-B 实网白名单、邮编门控与 `SVCustomerHelp` 逻辑不回退）；
   - 仍严守 18 个冻结文件、`sv-fx-source-core.js`、`sv-page-bundle-v2.html`、`/checkout*` 与后端目录零改动红线；
   - 工具清单继续严格受 `tools/TOOL_POLICY.json`（及授权子集 `T01, T04, T05, T09, T10, T12`）约束。
