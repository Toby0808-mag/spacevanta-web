# Space Vanta Theme v2.0 — 架构基准校准包（文件 1 + PALETTE v2.0 + 文件 2 + 文件 3）

- **签发时间**：2026-12-06T21:20:00+09:00
- **v4.3 对齐说明**：文件 1、PALETTE 文档以 `Gemini/design/` 中的版本为准（协议 4.3 规定）；`PALETTE_v2.0.json` 与 `sv-palette-v2-ext.css` 已同步对齐（删除 md 未定义的 `--sv-ctx-line`，两处渐变终点改为 md 中的色值，待 Gemini 确认，详见 `palette-v2/PALETTE_v2.0.json` 的 `aligned_to` 字段）。
- **当前推进节点**：Stage 4 前架构校准包已齐备；后续需 Gemini 确认 `aligned_to` 所列的 2 处渐变映射。

## 包内清单
1. **文件 1 — 网页搭建架构基准线（`doc1-web-baseline/`）**
   - `01_SpaceVanta_Theme_v2_Web_Architecture_Baseline_v2.0.md` — 与 Gemini 版一致
   - `WAVE_IMPACT_AND_TYPO_POLICY_v2.0.json` — 机器可读海浪冲击与排版策略（未改动）
   - `BRAND_TERMS_v2.0.json` — 锁死版品牌不翻译词表（与 `design/BRAND_TERMS.json` 一致）
   - `STAGE3_REAUDIT_CHECKLIST_v2.0.md` — Stage 3 分支回查审计单（未改动）
2. **PALETTE v2.0 立项包（`palette-v2/`）**
   - `02_SpaceVanta_PALETTE_v2.0_Charter_And_Spec.md` — 与 Gemini 版一致（立项总纲与 WCAG 实算表）
   - `PALETTE_v2.0.json` — 机器源，已与上述 md 对齐
   - `sv-palette-v2-ext.css` — 增量 CSS 令牌，已与 JSON 对齐
3. **文件 2 — 3D 模型交互定义（`doc2-3d-model/`）**（v4.3 新增到 GitHub 包）
   - `02_SpaceVanta_3D_Model_Interaction_v2.0.md` — 与 Gemini 版一致
4. **文件 3 — Antigravity Skills 安插指令包（`doc3-antigravity-skills/`）**
   - `ANTIGRAVITY_SKILLS_INSTALL_ORDER.md`
   - `skills/` 下 4 个 SKILL.md（与仓库根 `.agent/skills/` 镜像一致）
5. **交付元数据（`交付元数据/UPLOAD_SOURCE.md` & `SHA256SUMS.txt`）**
