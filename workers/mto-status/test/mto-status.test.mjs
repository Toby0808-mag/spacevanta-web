import assert from "node:assert/strict";
import test from "node:test";
import { handleRequest, sha256Hex } from "../src/index.js";

/**
 * Minimal in-memory D1 stub for deterministic contract testing of space-vanta-mto-status.
 */
function createMockD1(initialRows = []) {
  const rows = new Map();
  const events = [];
  for (const r of initialRows) {
    rows.set(r.req_id, { ...r });
  }

  return {
    rows,
    events,
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, " ").trim();
      return {
        bind(...params) {
          return {
            async first() {
              if (normalized.startsWith("SELECT * FROM mto_requests WHERE req_id = ?")) {
                const found = rows.get(params[0]);
                return found ? { ...found } : null;
              }
              throw new Error("Unsupported first() SQL: " + normalized);
            },
            async run() {
              if (normalized.startsWith("INSERT INTO mto_status_events")) {
                events.push({
                  req_id: params[0],
                  event_name: params[1],
                  meta_json: params[2],
                  created_at: params[3]
                });
                return { success: true };
              }
              if (normalized.startsWith("UPDATE mto_requests SET status = 'quote_expired'")) {
                const [updatedAt, reqId] = params;
                const r = rows.get(reqId);
                if (r) {
                  r.status = "quote_expired";
                  r.updated_at = updatedAt;
                }
                return { success: true };
              }
              if (normalized.startsWith("UPDATE mto_requests SET status = 'revision_requested'")) {
                const [revCount, specJson, updatedAt, reqId] = params;
                const r = rows.get(reqId);
                if (r) {
                  r.status = "revision_requested";
                  r.revision_count = revCount;
                  r.spec_json = specJson;
                  r.magic_token_hash = null;
                  r.quote_hkd_minor = null;
                  r.quote_issued_at = null;
                  r.quote_expires_at = null;
                  r.approved_at = null;
                  r.updated_at = updatedAt;
                }
                return { success: true };
              }
              if (normalized.startsWith("UPDATE mto_requests SET status = 'approved'")) {
                const [approvedAt, updatedAt, reqId] = params;
                const r = rows.get(reqId);
                if (r) {
                  r.status = "approved";
                  r.approved_at = approvedAt;
                  r.updated_at = updatedAt;
                }
                return { success: true };
              }
              throw new Error("Unsupported run() SQL: " + normalized);
            }
          };
        }
      };
    }
  };
}

test("GET /api/mto/:reqId hides price & currency before approved state", async () => {
  const now = 1_764_300_000_000;
  const tokenHash = await sha256Hex("tok_valid_123");
  const db = createMockD1([
    {
      req_id: "mto_02_pre01",
      track: "02",
      market: "en-us",
      sku: "SV_MTO_SKU_01",
      spec_json: "{}",
      status: "quote_ready",
      revision_count: 0,
      max_revisions: 1,
      magic_token_hash: tokenHash,
      quote_hkd_minor: 144300,
      quote_issued_at: now - 3600_000,
      quote_expires_at: now + 71 * 3600_000,
      approved_at: null,
      created_at: now - 7200_000,
      updated_at: now - 3600_000
    }
  ]);

  const res = await handleRequest(new Request("https://space-vanta-mto-status.huzetao.workers.dev/api/mto/mto_02_pre01"), { MTO_DB: db }, now);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, "quote_ready");
  assert.equal(data.localePrice, undefined);
  assert.equal(data.currency, undefined);
  assert.equal(data.quoteTtl, undefined);
  assert.equal("quote_hkd_minor" in data, false);
});

test("POST /revise enforces Max 1 Revision (409 on 2nd) and invalidates prior Magic Link", async () => {
  const now = 1_764_300_000_000;
  const tokenHash = await sha256Hex("tok_old_magic");
  const db = createMockD1([
    {
      req_id: "mto_02_rev01",
      track: "02",
      market: "en-us",
      sku: "SV_MTO_SKU_02",
      spec_json: "{}",
      status: "quote_ready",
      revision_count: 0,
      max_revisions: 1,
      magic_token_hash: tokenHash,
      quote_hkd_minor: 144300,
      quote_issued_at: now - 3600_000,
      quote_expires_at: now + 71 * 3600_000,
      approved_at: null,
      created_at: now - 7200_000,
      updated_at: now - 3600_000
    }
  ]);

  // 1st revision succeeds & invalidates old Magic Link
  const r1 = await handleRequest(
    new Request("https://space-vanta-mto-status.huzetao.workers.dev/api/mto/mto_02_rev01/revise", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ finish: "surface_satin_slate", note: "Contact alice@example.com for rim polish" })
    }),
    { MTO_DB: db },
    now
  );
  assert.equal(r1.status, 200);
  const d1 = await r1.json();
  assert.equal(d1.status, "revision_requested");
  assert.equal(d1.revisionCount, 1);
  assert.equal(d1.revisionsRemaining, 0);
  assert.equal(d1.magicLinkActive, false);
  assert.equal(d1.priorMagicLinkInvalidated, true);
  assert.equal(d1.localePrice, undefined);
  assert.equal(db.rows.get("mto_02_rev01").spec_json.includes("alice@example.com"), false);

  // Old Magic Link is now rejected on /approve
  const approveOld = await handleRequest(
    new Request("https://space-vanta-mto-status.huzetao.workers.dev/api/mto/mto_02_rev01/approve", {
      method: "POST",
      headers: { "X-MTO-Magic-Token": "tok_old_magic" }
    }),
    { MTO_DB: db },
    now + 1000
  );
  assert.equal(approveOld.status, 409);
  const dOld = await approveOld.json();
  assert.equal(dOld.error, "MAGIC_LINK_INVALIDATED");

  // 2nd revision returns 409 REVISION_LIMIT_REACHED
  const r2 = await handleRequest(
    new Request("https://space-vanta-mto-status.huzetao.workers.dev/api/mto/mto_02_rev01/revise", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ finish: "surface_matte_stone" })
    }),
    { MTO_DB: db },
    now + 2000
  );
  assert.equal(r2.status, 409);
  const d2 = await r2.json();
  assert.equal(d2.error, "REVISION_LIMIT_REACHED");
});

test("POST /approve enforces 72h Quote TTL (410 QUOTE_EXPIRED) and unlocks local currency when valid", async () => {
  const now = 1_764_300_000_000;
  const validToken = "tok_approve_72h";
  const tokenHash = await sha256Hex(validToken);
  const db = createMockD1([
    {
      req_id: "mto_02_ok01",
      track: "02",
      market: "en-gb",
      sku: "SV_MTO_SKU_03",
      spec_json: "{}",
      status: "quote_ready",
      revision_count: 0,
      max_revisions: 1,
      magic_token_hash: tokenHash,
      quote_hkd_minor: 150000, // HKD 1500.00 -> GBP 151.80
      quote_issued_at: now - 3600_000,
      quote_expires_at: now + 71 * 3600_000,
      approved_at: null,
      created_at: now - 7200_000,
      updated_at: now - 3600_000
    },
    {
      req_id: "mto_02_exp01",
      track: "02",
      market: "en-us",
      sku: "SV_MTO_SKU_01",
      spec_json: "{}",
      status: "quote_ready",
      revision_count: 0,
      max_revisions: 1,
      magic_token_hash: tokenHash,
      quote_hkd_minor: 144300,
      quote_issued_at: now - 73 * 3600_000,
      quote_expires_at: now - 1000,
      approved_at: null,
      created_at: now - 75 * 3600_000,
      updated_at: now - 73 * 3600_000
    }
  ]);

  // Valid approve unlocks delivery-market local currency (GBP) with HKD settlement
  const resOk = await handleRequest(
    new Request("https://space-vanta-mto-status.huzetao.workers.dev/api/mto/mto_02_ok01/approve", {
      method: "POST",
      headers: { "X-MTO-Magic-Token": validToken }
    }),
    { MTO_DB: db },
    now
  );
  assert.equal(resOk.status, 200);
  const dOk = await resOk.json();
  assert.equal(dOk.status, "approved");
  assert.equal(dOk.currency, "GBP");
  assert.equal(dOk.settlementCurrency, "HKD");
  assert.equal(dOk.localePrice, "GBP 151.80");
  assert.match(dOk.quoteTtl, /71h window/);

  // Expired >72h returns 410 QUOTE_EXPIRED with zero price fields
  const resExp = await handleRequest(
    new Request("https://space-vanta-mto-status.huzetao.workers.dev/api/mto/mto_02_exp01/approve", {
      method: "POST",
      headers: { "X-MTO-Magic-Token": validToken }
    }),
    { MTO_DB: db },
    now
  );
  assert.equal(resExp.status, 410);
  const dExp = await resExp.json();
  assert.equal(dExp.error, "QUOTE_EXPIRED");
  assert.equal(dExp.localePrice, undefined);
  assert.equal(db.rows.get("mto_02_exp01").status, "quote_expired");
});

test("POST /approve blocks Stripe-unsupported market currency (422) with zero substitution", async () => {
  const now = 1_764_300_000_000;
  const token = "tok_unsup_mkt";
  const tokenHash = await sha256Hex(token);
  const db = createMockD1([
    {
      req_id: "mto_03_unsup01",
      track: "03",
      market: "en-xx",
      sku: "",
      spec_json: "{}",
      status: "quote_ready",
      revision_count: 0,
      max_revisions: 1,
      magic_token_hash: tokenHash,
      quote_hkd_minor: 200000,
      quote_issued_at: now - 1000,
      quote_expires_at: now + 70 * 3600_000,
      approved_at: null,
      created_at: now - 5000,
      updated_at: now - 1000
    }
  ]);

  const res = await handleRequest(
    new Request("https://space-vanta-mto-status.huzetao.workers.dev/api/mto/mto_03_unsup01/approve", {
      method: "POST",
      headers: { "X-MTO-Magic-Token": token }
    }),
    { MTO_DB: db },
    now
  );
  assert.equal(res.status, 422);
  const data = await res.json();
  assert.equal(data.error, "MARKET_CURRENCY_UNSUPPORTED");
  assert.equal(data.localePrice, undefined);
  assert.equal(data.currency, undefined);
});
