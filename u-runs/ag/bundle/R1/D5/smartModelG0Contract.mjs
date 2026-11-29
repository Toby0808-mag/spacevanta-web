/**
 * SpaceVanta U1-bundle-R1 · D5 Sandbox Prototype:
 * Smart Model (Pseudo-Agent / 伪智能体) G-0 Slot & Read-Only Event Contract
 *
 * Strictly obeys docs/protocols/02_Gemini模型与智能模型设计协议_v2.0.md:
 * - ZERO LLM calls, ZERO LLM tool-calling, ZERO external AI APIs
 * - ZERO mascot / avatar / animated character
 * - ZERO commercial facts (price / inventory / ETA / checkout state)
 * - Strictly deterministic read-only CustomEvent contract:
 *     Inbound:  sv:bundle:focus_bay { bayIndex: 1..6 }
 *               sv:bundle:focus_sv  {}
 *               sv:bundle:toggle_lid { targetDeg?: 0|12|72 }
 *     Outbound: sv:bundle:state_snapshot { lidDeg, activeHotspot, focusedBay, motionOff, smartModelBound }
 * - Silently collapses (display: none, 0px height) when ?sv_agent=off is active.
 * - Independent degradation: when smart model is unmounted, Bundle operates 100% normally.
 */

export const SMART_MODEL_G0_CONTRACT = Object.freeze({
  slotId: "AGENT_SLOT_BUNDLE_G0",
  registryRef: "design/smart-model/SMART_MODEL_REGISTRY.md",
  protocolVersion: "02_Gemini模型与智能模型设计协议_v2.0",
  mode: "pseudo_agent_deterministic_readonly",
  llmToolCallingAllowed: false,
  avatarAllowed: false,
  commercialFactAllowed: false,
  allowedInboundEvents: Object.freeze([
    "sv:bundle:focus_bay",
    "sv:bundle:focus_sv",
    "sv:bundle:toggle_lid"
  ]),
  outboundEvent: "sv:bundle:state_snapshot",
  forbiddenPayloadKeys: Object.freeze([
    "price", "currency", "inventory", "stock", "eta", "checkout", "prompt", "llm", "tool_call"
  ])
});

export function validateContractPayload(eventName, detail = {}) {
  if (!SMART_MODEL_G0_CONTRACT.allowedInboundEvents.includes(eventName)) {
    return { valid: false, reason: "disallowed_event_name" };
  }
  const keys = Object.keys(detail || {});
  for (const k of keys) {
    if (SMART_MODEL_G0_CONTRACT.forbiddenPayloadKeys.some((f) => k.toLowerCase().includes(f))) {
      return { valid: false, reason: `forbidden_key:${k}` };
    }
  }
  if (eventName === "sv:bundle:focus_bay") {
    const idx = Number(detail.bayIndex);
    if (!Number.isInteger(idx) || idx < 1 || idx > 6) {
      return { valid: false, reason: "invalid_bay_index" };
    }
  }
  if (eventName === "sv:bundle:toggle_lid" && detail.targetDeg !== undefined) {
    if (![0, 12, 72].includes(Number(detail.targetDeg))) {
      return { valid: false, reason: "invalid_lid_angle" };
    }
  }
  return { valid: true };
}

export function attachSmartModelG0Bridge(targetBus, stageController, opts = {}) {
  const isAgentOff = () => {
    if (opts.agentOff) return true;
    if (typeof document !== "undefined" && document.documentElement) {
      if (document.documentElement.getAttribute("data-sv-agent") === "off") return true;
    }
    if (typeof window !== "undefined" && window.SpaceVanta?.flags?.isAgentOff?.()) return true;
    return false;
  };

  let activeHotspot = null;
  let focusedBay = null;
  let lidDeg = 0;

  function emitSnapshot(sourceEvent) {
    const snapshot = {
      slotId: SMART_MODEL_G0_CONTRACT.slotId,
      sourceEvent,
      lidDeg,
      activeHotspot,
      focusedBay,
      llmCallsCount: 0,
      smartModelBound: !isAgentOff()
    };
    targetBus.dispatchEvent(new CustomEvent(SMART_MODEL_G0_CONTRACT.outboundEvent, { detail: snapshot }));
    return snapshot;
  }

  const listeners = [];
  function bind(evtName, handler) {
    const fn = (e) => {
      if (isAgentOff()) return; // Silent no-op under ?sv_agent=off
      const detail = (e && e.detail) || {};
      const check = validateContractPayload(evtName, detail);
      if (!check.valid) return;
      handler(detail);
      emitSnapshot(evtName);
    };
    targetBus.addEventListener(evtName, fn);
    listeners.push([evtName, fn]);
  }

  bind("sv:bundle:focus_bay", (detail) => {
    // Anti-interpenetration rule: focusing a bay automatically opens lid to 72 deg if closed
    if (lidDeg < 72) {
      lidDeg = 72;
      stageController?.setLidDeg?.(72);
    }
    activeHotspot = "HS_BAY_GRID";
    focusedBay = Number(detail.bayIndex);
    stageController?.setCameraPreset?.("bay_grid");
  });

  bind("sv:bundle:focus_sv", () => {
    lidDeg = 0;
    stageController?.setLidDeg?.(0);
    activeHotspot = "HS_SV_CREST";
    focusedBay = null;
    stageController?.setCameraPreset?.("sv_crest");
  });

  bind("sv:bundle:toggle_lid", (detail) => {
    lidDeg = detail.targetDeg !== undefined ? Number(detail.targetDeg) : (lidDeg >= 72 ? 0 : 72);
    stageController?.setLidDeg?.(lidDeg);
  });

  return {
    contract: SMART_MODEL_G0_CONTRACT,
    getState: () => ({ lidDeg, activeHotspot, focusedBay, agentOff: isAgentOff(), llmCallsCount: 0 }),
    detach: () => {
      for (const [evt, fn] of listeners) targetBus.removeEventListener(evt, fn);
    }
  };
}
