# SMART_MODEL_REGISTRY（智能模型 G-0 契约登记表）

> 协议依据：`docs/protocols/02_Gemini模型与智能模型设计协议_v2.0.md`。
> 格式：`SMART|<slot_id>|<事项>|<模式>|<入站事件>|<出站事件>|<熔断>|<禁止项>|<契约实现>|<状态>`

SMART|AGENT_SLOT_BUNDLE_G0|model/bundle|pseudo_agent_deterministic_readonly|sv:bundle:focus_bay{bayIndex:1..6}; sv:bundle:focus_sv{}; sv:bundle:toggle_lid{targetDeg?:0/12/72}|sv:bundle:state_snapshot{lidDeg,activeHotspot,focusedBay,motionOff,smartModelBound}|?sv_agent=off → 槽位 display:none、0 请求、Bundle 100% 独立运行|LLM 实时工具调用=0；化身/吉祥物=0；交易 fact（价格/库存/ETA/结账态）=0；商业键注入一律拦截|web/public/sv-bundle/（源实现：u-runs/ag/bundle/R1/D5/smartModelG0Contract.mjs；U1-bundle-R1 U3-D5 & L4_RESULT: PASS）|ACTIVE
