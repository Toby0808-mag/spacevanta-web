<!-- 落库来源：Google Drive 文档 1z4-jJtqJsEGkpiptgisUPvtjm-FvoiP6ffLGCyhXR6M（txt 导出逐字转存；design/ 分支按用户文字/Drive 交接规则落库，2026-12-01） -->

SMART_MODEL_REGISTRY_bundle_v03.md（序列A · Bundle 智能模型 G-0 正式登记稿 · L5@v03）
* 协议依据：00_总协议_v3.0.md · 02_Gemini模型与智能模型设计协议_v2.0.md §2–§4 · L5@v03 §1/§6
* 设计侧落盘目标：由 design/ 分支合入主干 design/smart-model/SMART_MODEL_REGISTRY.md（原 AGENT_ASSET_REGISTRY_bundle.md 保持受保护不删不改）
* 序列与状态：序列A（第一代 Bundle 模型）· G-0 确定性只读契约就绪（APPROVED_L5_V03）


________________


一、标准注册表条目（机器可读行）
SMART|AGENT_SLOT_BUNDLE_G0|model-ecosystem/bundle|pseudo_agent_deterministic_readonly|sv:bundle:focus_bay{bayIndex:1..6}; sv:bundle:focus_sv{}; sv:bundle:toggle_lid{targetDeg?:0/12/72}|sv:bundle:state_snapshot{lidDeg,activeHotspot,focusedBay,motionOff,smartModelBound,llmCallsCount:0}|?sv_agent=off -> display:none, height:0, 0 requests, Bundle 100% standalone|LLM实时工具调用=0; 化身/吉祥物/眼睛/光污染=0; 交易fact(price/currency/inventory/stock/eta/checkout)=0; 非法商业键与prompt注入入口100%拦截|web/public/sv-bundle/BundleDriver.js (G-0 readonly contract integrated)|ACTIVE_G0_L5V03

________________


二、冻结安全边界与防穿模联动契约
1. 定位与命名收口：正式确立为 智能模型（伪智能体），严格限定在预设规则与确定性只读事件总线内响应，全链路 llmToolCallingAllowed = false、llmCallsCount === 0。
2. 视觉安全区规格：仅在页面右下安全区保留直径 24mm（90px）空心纯虚线圈（零填充、零光晕、零拟人化身），Mobile 375px 视口强制保留右侧安全内边距确保 slotRectRight <= 375 零裁切。
3. 防穿模确定性联动：当盒盖处于闭盖（0°）或微启（12°）态收到 sv:bundle:focus_bay{bayIndex} 时，驱动层必须先自动开盖至 72° 再聚焦对应槽位；收到 sv:bundle:focus_sv{} 时自动闭盖至 0° 切入约 70° 斜俯角特写。
4. 一键无痕熔断：URL 或配置带 ?sv_agent=off 时，槽位立即 display: none、height: 0、事件总线静默忽略，Bundle 装盒与加购主流程 100% 独立运行。