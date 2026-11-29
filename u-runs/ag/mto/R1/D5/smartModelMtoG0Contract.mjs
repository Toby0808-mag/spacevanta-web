/**
 * D5 Smart Model (Pseudo-Agent) G-0 Registry Contract (Protocol 02 v2.0).
 * Zero LLM real-time tool calls, zero avatar, zero commercial Fact emission.
 */
export const SMART_MODEL_SLOT_MTO_G0 = Object.freeze({
  id: "SMART_MODEL_SLOT_MTO_G0",
  role: "NONE",
  diameterPx: 90,
  killSwitchQuery: "?sv_agent=off",
  llmToolCallingAllowed: false,
  commercialFactEmissionAllowed: false,
  readOnlyEvents: Object.freeze([
    "sv:mto:01:focusSatellite",
    "sv:mto:01:swapCenter",
    "sv:mto:mother:highlightAnchor",
    "sv:mto:02:openAnchor",
    "sv:mto:02:ackSubmit",
    "sv:mto:03:unfoldFolio",
    "sv:mto:03:ackSubmit",
    "sv:mto:cold:promotePreview",
    "sv:mto:whisper:announce"
  ])
});
