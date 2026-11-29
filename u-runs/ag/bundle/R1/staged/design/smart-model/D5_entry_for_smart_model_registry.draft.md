# SMART_MODEL_REGISTRY（智能模型登记 · 待落盘稿）

> **状态：DRAFT_FOR_GEMINI。** 这是 Antigravity 在沙箱 `ag-u/bundle-U1` 里按 U1-bundle-R1 D5 写的**待落盘稿**。
> 施工方不得写 `design/smart-model/SMART_MODEL_REGISTRY*`（`scripts/check_gates.sh` 设计侧受保护文件）。
> 按用户 2026-11-29 裁定：L4 PASS 后由 **Gemini 经 design/ 分支** 落盘到 `design/smart-model/SMART_MODEL_REGISTRY.md`。
> 旧 `AGENT_ASSET_REGISTRY_bundle.md` 保持受保护，不改不删（协议 02 §3）。

依据：`docs/protocols/02_Gemini模型与智能模型设计协议_v2.0.md` §3–§4 · L5@v02 · U1-bundle-R1 D5

## 登记格式
`SMART|<slot_id>|<事项>|<模式>|<入站事件>|<出站事件>|<熔断>|<禁止项>|<契约实现>|<状态>`

## 条目
SMART|AGENT_SLOT_BUNDLE_G0|model/bundle|pseudo_agent_deterministic_readonly|sv:bundle:focus_bay{bayIndex:1..6}; sv:bundle:focus_sv{}; sv:bundle:toggle_lid{targetDeg?:0/12/72}|sv:bundle:state_snapshot{lidDeg,activeHotspot,focusedBay,motionOff,smartModelBound}|?sv_agent=off → 槽位 display:none、0 请求、Bundle 100% 独立运行|LLM 实时工具调用=0；化身/吉祥物=0；交易 fact（价格/库存/ETA/结账态）=0；商业键注入一律拦截|u-runs/ag/bundle/R1/D5/smartModelG0Contract.mjs（沙箱实现，U3 批准后由 ag/ 分支迁入 web/public/sv-bundle/ 专属驱动）|DRAFT_FOR_GEMINI

## 实测证据（沙箱）
- `u-runs/ag/bundle/R1/D5/d5_contract_report.json`：3 类入站事件确定性响应；6 类非法商业键 100% 拦截；LLM 调用计数 0；375px 右缘不裁切；`?sv_agent=off` 槽位无痕折叠，Bundle 主流程不受影响。
