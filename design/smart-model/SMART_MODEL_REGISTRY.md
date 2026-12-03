# SMART_MODEL_REGISTRY（智能模型 G-0 契约登记表）

> 协议依据：`docs/protocols/02_Gemini模型与智能模型设计协议_v2.0.md`。
> 格式：`SMART|<slot_id>|<事项>|<模式>|<入站事件>|<出站事件>|<熔断>|<禁止项>|<契约实现>|<状态>`

SMART|AGENT_SLOT_BUNDLE_G0|model/bundle|pseudo_agent_deterministic_readonly|sv:bundle:focus_bay{bayIndex:1..6}; sv:bundle:focus_sv{}; sv:bundle:toggle_lid{targetDeg?:0/12/72}|sv:bundle:state_snapshot{lidDeg,activeHotspot,focusedBay,motionOff,smartModelBound}|?sv_agent=off → 槽位 display:none、0 请求、Bundle 100% 独立运行|LLM 实时工具调用=0；化身/吉祥物=0；交易 fact（价格/库存/ETA/结账态）=0；商业键注入一律拦截|web/public/sv-bundle/（源实现：u-runs/ag/bundle/R1/D5/smartModelG0Contract.mjs；U1-bundle-R1 U3-D5 & L4_RESULT: PASS）|SUPERSEDED_BY_L5V03

## L5@v03（序列A · 历史封存 · 2026-12-01）

SMART|AGENT_SLOT_BUNDLE_G0|model-ecosystem/bundle|pseudo_agent_deterministic_readonly|sv:bundle:focus_bay{bayIndex:1..6}; sv:bundle:focus_sv{}; sv:bundle:toggle_lid{targetDeg?:0/12/72}|sv:bundle:state_snapshot{lidDeg,activeHotspot,focusedBay,motionOff,smartModelBound,llmCallsCount:0}|?sv_agent=off -> display:none, height:0, 0 requests, Bundle 100% standalone|LLM实时工具调用=0; 化身/吉祥物/眼睛/光污染=0; 交易fact(price/currency/inventory/stock/eta/checkout)=0; 非法商业键与prompt注入入口100%拦截|web/public/sv-bundle/BundleDriver.js (G-0 readonly contract integrated)|ARCHIVED_SERIES_A

## L5@v01（序列B · 唯一母模型三态架构 & 四轨优胜定型版 · 2026-12-01）

> 来源：`design/smart-model/SMART_MODEL_REGISTRY_bundle_B_v01.md`；L4：`design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_B_VP_showdown.md`；L5：`design/model-ecosystem/bundle/B/L5/v01/L5_bundle_B_v01_手册.md`。

SMART|AGENT_SLOT_BUNDLE_B_G0|model-ecosystem/bundle/B|pseudo_agent_deterministic_readonly|sv:bundle:focus_bay{bayIndex:1..6}; sv:bundle:focus_sv{}; sv:bundle:toggle_lid{targetDeg?:0/12/72}; sv:bundle:filter_diet{tag?:nut_free|caffeine_free|zero_sugar|vegan}|sv:bundle:state_snapshot{viewMode,lidDeg,activeHotspot,focusedBay,skuId,labReportRef,motionOff,smartModelBound,llmCallsCount:0}|?sv_agent=off -> display:none, height:0, 0 requests, Bundle 100% standalone|LLM实时工具调用=0; 化身/吉祥物/眼睛/光污染=0; 交易fact(price/currency/inventory/stock/eta/checkout)=0; 非法商业键与prompt注入100%拦截|web/public/sv-bundle/BundleDriver.js (Series B G-0 readonly lab bar integrated)|ACTIVE_G0_B_L5V01

## L5@v03（序列B · L3r2-B 唯一实体源模型 + 四方向互动悬浮 & M-S 确定性总线 · 2026-12-04）

> 来源：`design/smart-model/SMART_MODEL_REGISTRY_delta_MS_BUNDLE_B_TRAY_01.md`；`APPROVED_BY: user`（2026-12-04）；L4：`design/model-ecosystem/bundle/B/L4/L4_REVIEW_bundle_L3r2_B_P1V1P2_FINAL.md`（`L4_RESULT: PASS`）；挂点：`SVFX_ms_dock` (`[0.160, 0.000, 0.065]` m)；源模型：`Child_Tray_B` (`lod0: 20a3ad113e9d833d1872565f35126d4ce53e7a5c2450f01f021ef5b6a5827e41`, `lod1: 8bbc601e173a96de0735d9a5c362abe68a86eaa6b19e5732597ffda8bb150735`, `lod2: 034c3cf5ccff6778c33c3681a11470955d9701c2f86c088fa721030a54785c1c`) + `SV_MPROTO_BASE_tasting_sachet.glb` (`f08a311b61f39e3b4b9017bb2105bd8f5df6f828e2dafbd83ed4f2f7252c3dbf`)；SFX-3 Profile：`web/public/sv-driver/fx/model/profiles/bundle-tray-b.json` (`schema_version: 2.0.0`, `sha256: 5c7ff1170f4cde31ebcc0529a3e21adb0ae53b6a553f35afb3860e8ba4191ef3`)；Authority：`single_pool | cross_pool_plus_scene | ms_embedded`。

SMART|MS-BUNDLE-B-TRAY-01|model-ecosystem/bundle/B|pseudo_agent_deterministic_readonly|sv:bundle:cmd{v1.0: focus_bay, focus_crest, set_lid, preview_swap, highlight_conflicts, set_bay6_mode, set_permission_scope, trigger_seal, promote_float, demote_cold}|sv:bundle:state_snapshot{schema:"sv-bundle-state/1.0",permissionScope,layoutVariant,activeHotspot,focusedBay,lidDeg,bay6Mode,bays,motionOff,smartModelBound,llmCallsCount:0}|?sv_agent=off -> display:none, height:0, 0 requests, Bundle 100% standalone|LLM实时工具调用=0; 化身/吉祥物/眼睛/光污染=0; 交易fact(price/currency/inventory/stock/eta/checkout)=0; 越权修改Checkout=0; 非法商业键与prompt注入入口100%拦截|web/public/sv-bundle/sv-bundle-unified-driver.bundle.js (SVBundleUnifiedDriver single WebGL <=1; backward-compatible with AGENT_SLOT_BUNDLE_B_G0)|ACTIVE_G0_B_L5V03
