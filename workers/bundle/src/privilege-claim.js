const encoder = new TextEncoder();

export async function checkCompanionClaim(env, input) {
  if (input?.selection_token == null && input?.sample_id == null) return null;
  if (String(env.PROMOTION_V2_LIVE).toLowerCase() !== "true" || !env.PROMOTION?.fetch || !env.PRIV_TOKEN_SIGNING_SECRET) {
    return { ok: false, permitted: false, code: "COMPANION_SERVICE_UNAVAILABLE" };
  }
  const body = JSON.stringify({
    market: input.market, country: input.country,
    sample_id: input.sample_id, selection_token: input.selection_token,
    member_assertion: input.member_assertion, shippingPreferences: input.shippingPreferences,
    box_items: input.box_items
  });
  if (encoder.encode(body).length > 32768) return { ok: false, permitted: false, code: "BODY_TOO_LARGE" };
  const stamp = String(Math.floor(Date.now() / 1000));
  const key = await crypto.subtle.importKey("raw", encoder.encode(env.PRIV_TOKEN_SIGNING_SECRET),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode("bundle:validate-claim\n" + stamp + "\n" + body));
  const digest = Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
  try {
    const response = await env.PROMOTION.fetch("https://promotion.internal/internal/privilege/validate-claim", {
      method: "POST", body,
      signal: AbortSignal.timeout(2500),
      headers: { "Content-Type": "application/json", "X-Privilege-Timestamp": stamp, "X-Privilege-Signature": digest }
    });
    const data = await response.json();
    if (data?.permitted === true &&
        (!response.ok || data.stacking_mode !== "ALONGSIDE_ROUTINE_SAVING" ||
          data.discount?.stack_with_routine_saving !== true || !data.discount.promotion_ref)) {
      return { ok: false, permitted: false, code: "COMPANION_CONTRACT_MISMATCH" };
    }
    if (data?.ok === true || data?.ok === false) return data;
  } catch {
    // Keep the existing Bundle result when the optional service is unavailable.
  }
  return { ok: false, permitted: false, code: "COMPANION_SERVICE_UNAVAILABLE" };
}
