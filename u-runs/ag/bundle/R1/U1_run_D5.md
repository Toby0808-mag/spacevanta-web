SHEET: u-runs/ag/bundle/R1/U1_bundle_方向单.md
DIR_ID: D5
POOL: DIRECTIONS
TOKENS_USED: 32000
RESULT: 有结论·正向

# U1 运行记录 · D5（智能模型 / 伪智能体 G-0 入口槽位与只读事件契约）

## 1. 方向假设与协议 v2.0 红线核对
- **依据协议**：严格遵守 `docs/protocols/02_Gemini模型与智能模型设计协议_v2.0.md` §2–§4。
- **红线守卫**：
  - **零 LLM 实时工具调用**（`llmToolCallingAllowed: false`, `llmCallsCount === 0`）；
  - **零化身 / 零吉祥物 / 零溢光**（仅保留 G-0 90px 空心虚线安全区占位）；
  - **零商业 fact**（价格、库存、ETA、Checkout 均禁止进入事件载荷）；
  - **独立降级**：智能模型缺失或 `?sv_agent=off` 时，G-0 无痕折叠且 Bundle 独立业务 100% 正常运行。

## 2. 沙箱产出与 Playwright 375px 实测结果
- 只读事件契约原型：`u-runs/ag/bundle/R1/D5/smartModelG0Contract.mjs`
- 实测报告：`u-runs/ag/bundle/R1/D5/d5_contract_report.json`

| 验证项 | 实测结果 | 判定 |
|---|---|---|
| 入站只读事件白名单 | `sv:bundle:focus_bay` / `sv:bundle:focus_sv` / `sv:bundle:toggle_lid` 全部确定性响应 | PASS |
| 出站状态快照 `sv:bundle:state_snapshot` | 3/3 正确回传 `lidDeg` / `activeHotspot` / `focusedBay` / `llmCallsCount: 0` | PASS |
| 闭盖防穿模联动 | 闭盖派发 `focus_bay(3)` 自动先开盖 `72°` 再聚焦 `HS_BAY_GRID` | PASS |
| 非法载荷拦截（`llm_prompt` / `price` / `checkout_commit`） | 3/3 全部在入口校验拦截，零执行 | PASS |
| 375px 移动端右缘不裁切 | `scrollWidth = 375`, `slotRectRight = 375`, 零横滚、零右缘裁切 | PASS |
| `?sv_agent=off` 无痕消失 | `display: none`, `height: 0`, 事件总线静默忽略 | PASS |
| 注册表对齐 | `slotId: AGENT_SLOT_BUNDLE_G0` → 对齐 `design/smart-model/SMART_MODEL_REGISTRY.md` | PASS |

## 3. 停止条件与 U3 建议
- 达到早停条件：「事件契约与注册表对齐且 `?sv_agent=off` 实测通过即停」。
- **建议批复**：`批准 U3-D5`。

## R1 增补 · 协议 v3.0+11/12/13（2026-11-29，方向单 D9 增补版）
- **SMART_MODEL_REGISTRY**：施工方无权写 `SMART_MODEL_REGISTRY*`。待落盘条目放在 `staged/design/smart-model/D5_entry_for_smart_model_registry.draft.md`，L4 PASS 后由 Gemini 经 design/ 分支落盘（用户 2026-11-29 裁定）。旧 AGENT_ASSET_REGISTRY 未动。零 LLM 调用、零化身、零 fact 与上轮实测一致。
