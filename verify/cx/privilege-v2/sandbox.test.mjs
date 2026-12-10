import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import promotion from "../../../workers/promotion/src/index.js";
import bundle from "../../../workers/bundle/src/index.js";
import { epoch, hmac, token } from "../../../workers/promotion/src/privilege-policy.js";

const signing = randomUUID();
const proxySecret = randomUUID();
const id = (index) => String(index).padStart(26, "1");
const variant = (index) => String(index).padStart(26, "2");
const lines = (quantity) => [1, 9, 10].flatMap((key, offset) => {
  const n = Math.min(2, quantity - offset * 2);
  return n > 0 ? [{ product_id: id(key), variant_id: variant(key), quantity: n, price: 1800 }] : [];
});
const selected = { sample_id: "regular", box_eligible_count: 3, box_shipping_lane: "sea", idempotency_key: "example" };
const ddl = readFileSync(new URL("../../../workers/promotion/migrations/0001_privilege_v2_source_and_paid_reserve.sql", import.meta.url), "utf8");

function d1() {
  const sql = new DatabaseSync(":memory:");
  let writes = 0;
  return {
    sql,
    get writes() { return writes; },
    prepare(query) {
      const statement = sql.prepare(query);
      const api = (params) => ({
        bind: (...args) => api(args),
        first: async () => statement.get(...params) ?? null,
        all: async () => ({ results: statement.all(...params) }),
        run: async () => { writes++; return statement.run(...params); }
      });
      return api([]);
    }
  };
}

async function fixture(t) {
  const DB = d1(), CATALOG_DB = d1(), BUNDLE_DB = d1();
  t.after(() => [DB, CATALOG_DB, BUNDLE_DB].forEach((db) => db.sql.close()));
  DB.sql.exec("CREATE TABLE privilege_prizes(id TEXT PRIMARY KEY, probability_weight INTEGER); INSERT INTO privilege_prizes VALUES ('original', 7)");
  DB.sql.exec(ddl);
  DB.sql.exec(ddl);
  CATALOG_DB.sql.exec(`
    CREATE TABLE catalog_products(product_id TEXT, image TEXT, grams INTEGER, default_variant_id TEXT, variants_json TEXT,
      mode TEXT, air_only INTEGER, mto_customizable INTEGER, lane_label TEXT, status TEXT, published INTEGER, available INTEGER);
    CREATE TABLE catalog_items(sku_id TEXT, shopline_product_id TEXT, title TEXT, edible INTEGER, pool_id TEXT,
      discount_eligible INTEGER, eligible_flags TEXT, active INTEGER, compliance_status TEXT);
    CREATE TABLE catalog_market_offers(sku_id TEXT, shopline_variant_id TEXT, unit_price_cents INTEGER, market TEXT,
      currency TEXT, in_stock INTEGER, checkout_ready INTEGER, anti_dumping_blocked INTEGER);
  `);
  BUNDLE_DB.sql.exec(`
    CREATE TABLE pool_items(product_id TEXT, variant_id TEXT, available INTEGER, collection_id TEXT, active INTEGER);
    CREATE TABLE pool_collections(collection_id TEXT, active INTEGER, title TEXT, link TEXT, code_key TEXT, min_distinct INTEGER);
    CREATE TABLE settings(key TEXT, value TEXT);
    CREATE TABLE cycles(id TEXT, starts_at TEXT, ends_at TEXT, active INTEGER, label TEXT);
    CREATE TABLE tiers(cycle_id TEXT, min_units INTEGER, percent INTEGER);
    CREATE TABLE codes(cycle_id TEXT, collection_id TEXT, min_units INTEGER, code TEXT, percent INTEGER);
    CREATE TABLE thanks_rules(active INTEGER, id TEXT, product_ids TEXT, min_units INTEGER, percent INTEGER, code TEXT);
    INSERT INTO pool_collections VALUES ('core',1,'Core','/pages/bundles','core',1);
  `);
  for (let i = 1; i <= 10; i++) {
    CATALOG_DB.sql.prepare("INSERT INTO catalog_products VALUES (?,?,?,?,?,?,?,?,?,'active',1,1)")
      .run(id(i), "https://fixture.invalid/photo", 120, variant(i), "[]", i === 3 ? "air_only" : "regular",
        Number(i === 3), 0, "regular");
    CATALOG_DB.sql.prepare("INSERT INTO catalog_items VALUES (?,?,?,?,?,1,'[\"bundle\"]',1,'approved')")
      .run("sku" + i, id(i), "Fixture " + i, Number(i === 4), i === 4 ? "pool_1" : "pool_4");
    for (const [market, currency] of Object.entries({ us: "USD", gb: "GBP", ca: "CAD" })) {
      CATALOG_DB.sql.prepare("INSERT INTO catalog_market_offers VALUES (?,?,?,?,?,1,1,0)")
        .run("sku" + i, variant(i), market === "gb" ? 1300 : 1800, market, currency);
    }
  }
  for (const sku of [1, 9, 10]) {
    BUNDLE_DB.sql.prepare("INSERT INTO pool_items VALUES (?,?,1,'core',1)").run(id(sku), variant(sku));
  }
  const add = (kind, key, index, { food = 0, lock = 0, threshold = 3, tier = "FREE_GUEST",
    blueprint = null, units = 1, availableFrom = null } = {}) =>
    DB.sql.prepare(`INSERT INTO privilege_catalog_slots
      (slot_kind,sample_or_drop_id,shopline_product_id,shopline_variant_id,market_allowlist,is_food,ca_month1_food_lock,
       min_box_count,tier_required,stock_cap,shopline_promotion_ref,blueprint_id,quantity,available_from)
      VALUES (?,?,?,?,'us,gb,ca',?,?,?,?,10,'fixture-gift',?,?,?)`)
      .run(kind, key, id(index), variant(index), food, lock, threshold, tier, blueprint, units, availableFrom);
  add("companion", "regular", 2);
  add("companion", "air", 3);
  add("companion", "food", 4, { food: 1, lock: 1 });
  add("companion", "tier-b", 5, { threshold: 6 });
  add("companion", "paid-only", 6, { threshold: 6, tier: "PAID_PASS" });
  add("companion", "unknown-ca", 7, { lock: null });
  add("access", "drop", 2);
  add("access", "food-drop", 4, { food: 1, lock: 1 });
  add("access", "paid-drop", 6, { tier: "PAID_PASS", availableFrom: epoch() + 1800 });
  for (const size of [3, 4, 6]) {
    for (const [i, line] of lines(size).entries()) {
      add("restock", "restock-" + size + "-" + i, [1, 9, 10][i],
        { blueprint: "box-" + size, units: line.quantity });
    }
  }
  DB.sql.exec("INSERT INTO privilege_freight_policy VALUES ('us','USD',1,350)");
  let hits = 0;
  const env = { PRIVILEGE_DB: DB, CATALOG_DB, BUNDLE_DB, PRIV_TOKEN_SIGNING_SECRET: signing, SHOPLINE_PROXY_APP_SECRET: proxySecret,
    PRIVILEGE_ACCESS_RATE_LIMIT: { limit: async ({ key }) => ({ success: !key.startsWith("client") || ++hits <= 3 }) } };
  const request = async (path, body, headers = {}, method = body === undefined ? "GET" : "POST", target = promotion, bindings = env) => {
    const response = await target.fetch(new Request("https://fixture.invalid" + path, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body)
    }), bindings);
    return { status: response.status, headers: response.headers, data: response.status === 204 ? null : await response.json() };
  };
  return { env, request, add };
}

function signedPath(path, customer = "sandbox-member", secret = proxySecret) {
  const params = new URLSearchParams({ customer_id: customer, handle: "space-206e", path_prefix: "/apps/privilege",
    timestamp: String(epoch()) });
  params.sort();
  params.set("sign", createHmac("sha256", secret).update(params.toString()).digest("hex"));
  return "/api/promotion/proxy/" + path + "?" + params;
}

async function claimHeaders(body) {
  const stamp = String(epoch());
  return { "X-Privilege-Timestamp": stamp,
    "X-Privilege-Signature": await hmac(signing, "bundle:validate-claim", stamp + "\n" + JSON.stringify(body)) };
}

for (const [market, currency] of Object.entries({ us: "USD", gb: "GBP", ca: "CAD" })) {
  test("hub top-level contract for " + market, async (t) => {
    const { request } = await fixture(t);
    const { data, status } = await request("/privilege/hub?market=" + market);
    assert.equal(status, 200);
    assert.equal(data.market, market);
    assert.equal(data.currency, currency);
    assert.equal(data.caNonFoodOnly, market === "ca");
    assert.equal(data.version, "promotion-r200-privilege-v2");
    assert.deepEqual(data.entitlement.tier_code, "FREE_GUEST");
    assert.deepEqual(data.mechanisms.s1_companion.samples, data.samples);
    const item = data.samples.find((sample) => sample.sample_id === "regular");
    assert.equal(item.product_id, id(2));
    assert.equal(item.price_minor, 0);
    assert.equal(item.grams, 120);
    assert.equal(item.bundle_eligible || item.freight_discount_eligible, false);
  });
}

for (const origin of ["https://spacevanta.com", "https://www.spacevanta.com", "https://space-206e.myshopline.com"]) {
  test("exact CORS preflight for " + origin, async (t) => {
    const { request } = await fixture(t);
    const { status, headers } = await request("/privilege/hub", undefined, { Origin: origin }, "OPTIONS");
    assert.equal(status, 204);
    assert.equal(headers.get("Access-Control-Allow-Origin"), origin);
    assert.equal(headers.get("Access-Control-Allow-Credentials"), null);
  });
}

test("foreign origins have no CORS permission", async (t) => {
  const { request } = await fixture(t);
  const { headers } = await request("/privilege/hub", undefined, { Origin: "https://spacevanta.com.fixture.invalid" });
  assert.equal(headers.get("Access-Control-Allow-Origin"), null);
});

test("default market is us/USD, including with obsolete HK defaults", async (t) => {
  const { request, env } = await fixture(t);
  env.DEFAULT_MARKET = "hk";
  const { data } = await request("/version");
  assert.equal(data.market, "us");
  assert.equal(data.currency, "USD");
});

test("v2 migration is idempotent and preserves lottery weight data", async (t) => {
  const { env } = await fixture(t);
  assert.equal(env.PRIVILEGE_DB.sql.prepare("SELECT probability_weight FROM privilege_prizes").get().probability_weight, 7);
  assert.equal(env.PRIVILEGE_DB.sql.prepare("SELECT count(*) AS n FROM privilege_catalog_slots").get().n, 16);
});

test("old draw and suffix-stripped POST retire without storage", async (t) => {
  const { env, request } = await fixture(t);
  for (const path of ["/api/promotion/proxy/draw", "/api/promotion/proxy"]) {
    const { data, status } = await request(path, {});
    assert.equal(status, 410);
    assert.deepEqual(data, { ok: false, retired: true, code: "LOTTERY_RETIRED_V2", replacement: "/privilege/hub" });
  }
  assert.equal(env.PRIVILEGE_DB.writes, 0);
});

test("valid App Proxy membership reaches the v2 core", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request(signedPath("member"));
  assert.equal(data.entitlement.tier_code, "FREE_MEMBER");
  assert.doesNotMatch(JSON.stringify(data), /sandbox-member/);
});

test("forged App Proxy signature is rejected", async (t) => {
  const { request } = await fixture(t);
  const { status } = await request(signedPath("member", "sandbox-member", randomUUID()));
  assert.equal(status, 401);
});

test("unsigned customer_id cannot grant membership", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request("/privilege/hub?customer_id=sandbox-member");
  assert.equal(data.entitlement.tier_code, "FREE_GUEST");
});

test("CA S1 explicitly filters food and missing lock", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request("/en-ca/privilege/hub?market=us");
  assert.equal(data.market, "ca");
  assert.ok(data.samples.length > 0);
  assert.ok(data.samples.every((item) => item.is_food === false && item.ca_month1_food_lock === false));
});

test("CA S2 does not list or unlock food", async (t) => {
  const { request } = await fixture(t);
  const list = await request("/privilege/access-drops?market=ca");
  assert.deepEqual(list.data.drops.map((drop) => drop.drop_id), ["drop"]);
  assert.equal((await request(signedPath("unlock-access"), { market: "ca", drop_id: "food-drop" })).status, 404);
});

test("CA S3 uses non-food Pool 4 or 5", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request("/privilege/restock-blueprints?market=ca");
  assert.deepEqual(data.blueprints.map((box) => box.units), [3, 4, 6]);
  assert.ok(data.blueprints.flatMap((box) => box.items).every((item) => item.is_food === false && item.pool_id === "pool_4"));
});

test("CA guessed food sample fails closed", async (t) => {
  const { request } = await fixture(t);
  assert.equal((await request("/privilege/preselect", { ...selected, market: "ca", sample_id: "food" })).status, 404);
});

test("CA destination cannot select US rules", async (t) => {
  const { request } = await fixture(t);
  assert.equal((await request("/privilege/freight-eval", { market: "us", country: "CA", box_items: [] })).status, 400);
});

test("standard companion waits until three paid units", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request("/privilege/preselect", { ...selected, box_eligible_count: 2 });
  assert.equal(data.status, "preselected_pending_box_threshold");
  assert.equal(data.needed_count, 1);
  assert.ok(data.selection_token);
});

test("high tier waits until six paid units", async (t) => {
  const { request } = await fixture(t);
  const waiting = await request("/privilege/preselect", { ...selected, sample_id: "tier-b", box_eligible_count: 5 });
  const ready = await request("/privilege/preselect", { ...selected, sample_id: "tier-b", box_eligible_count: 6 });
  assert.equal(waiting.data.needed_count, 1);
  assert.equal(ready.data.status, "locked_ready");
});

test("anonymous repeats never reserve inventory or write D1", async (t) => {
  const { env, request } = await fixture(t);
  const responses = await Promise.all(Array.from({ length: 32 }, () => request("/privilege/preselect", selected)));
  assert.ok(responses.every((entry) => entry.status === 200));
  assert.equal(env.PRIVILEGE_DB.writes, 0);
  assert.equal(env.PRIVILEGE_DB.sql.prepare("SELECT sum(stock_claimed) AS claims FROM privilege_catalog_slots").get().claims, 0);
  assert.equal(env.PRIVILEGE_DB.sql.prepare("SELECT count(*) AS n FROM privilege_claim_ledger").get().n, 0);
});

test("companion also in active paid pool is withheld", async (t) => {
  const { env, request } = await fixture(t);
  env.BUNDLE_DB.sql.prepare("INSERT INTO pool_items VALUES (?,?,1,'core',1)").run(id(2), variant(2));
  const { data } = await request("/privilege/hub");
  assert.ok(data.samples.every((item) => item.sample_id !== "regular"));
});

test("S2 member unlock provides a paid add-to-cart payload", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request(signedPath("unlock-access"), { drop_id: "drop" });
  assert.equal(data.channel, "member");
  assert.equal(data.cart_item.price, 1800);
  assert.equal(data.cart_item.bundle_eligible, false);
  assert.ok(data.access_grant_token);
});

test("S2 full-box unlock verifies current products and quantities", async (t) => {
  const { request } = await fixture(t);
  const route = "/privilege/unlock-access";
  assert.equal((await request(route, { drop_id: "drop", box_eligible_count: 6 })).status, 403);
  assert.equal((await request(route, { drop_id: "drop", box_items: lines(6) })).data.channel, "full_box");
  assert.equal((await request(route, { drop_id: "drop", box_items: lines(6).map((item) => ({ ...item, price: 0 })) })).status, 403);
});

test("S2 verified historical code is scoped to market, drop and expiry", async (t) => {
  const { request, env } = await fixture(t);
  const value = randomUUID();
  env.PRIVILEGE_DB.sql.prepare("INSERT INTO privilege_access_codes VALUES (?,'us','drop',?,1)")
    .run(await hmac(signing, "privilege:access-code:us:drop", value), epoch() + 100);
  const route = "/privilege/unlock-access";
  assert.equal((await request(route, { drop_id: "drop", access_code: value })).data.channel, "access_code");
  assert.equal((await request(route, { market: "gb", drop_id: "drop", access_code: value })).status, 403);
});

test("S2 limits invalid passcode attempts", async (t) => {
  const { request } = await fixture(t);
  const statuses = [];
  for (let i = 0; i < 4; i++) statuses.push((await request("/privilege/unlock-access", { drop_id: "drop", access_code: "invalid123" })).status);
  assert.deepEqual(statuses, [403, 403, 403, 429]);
});

test("restock history has current local price and same-pool substitute", async (t) => {
  const { request, env } = await fixture(t);
  const member = await hmac(signing, "privilege:member", "sandbox-member");
  env.PRIVILEGE_DB.sql.prepare("INSERT INTO privilege_restock_snapshots VALUES ('recent',?,'us',?,?)")
    .run(member, JSON.stringify([{ product_id: id(8), variant_id: variant(8), quantity: 3, pool_id: "pool_4" }]), epoch());
  const { data } = await request(signedPath("restock-blueprints"));
  assert.equal(data.blueprints[0].blueprint_id, "recent_box");
  assert.equal(data.blueprints[0].items[0].available, false);
  assert.equal(data.blueprints[0].items[0].substitute_item.price_minor, 1800);
  assert.equal(data.automatic_charge || data.subscription_required, false);
});

test("two paid units and a gift never qualify", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request("/privilege/freight-eval", { box_items: [...lines(2), { product_id: id(2), quantity: 1, price: 0 }], companion_sample_id: "regular" });
  assert.equal(data.paid_eligible_count, 2);
  assert.equal(data.sea_perk_unit_count, 2);
  assert.equal(data.quote_companion_item, null);
});

test("three paid units and a gift count as three, with gift weight preserved", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request("/privilege/freight-eval", { box_items: [...lines(3), { product_id: id(2), quantity: 1, price: 0 }], companion_sample_id: "regular" });
  assert.equal(data.paid_eligible_count, 3);
  assert.equal(data.sea_perk_unit_count, 3);
  assert.deepEqual(data.quote_companion_item, { product_id: id(2), quantity: 1, price: 0, grams: 120 });
});

test("sea box blocks air-only gift and returns same-lane substitute", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request("/privilege/freight-eval", { box_items: lines(3), companion_sample_id: "air", shippingPreferences: { regularMethod: "sea", mergeAllByAir: false } });
  assert.equal(data.companion_lane_compatible, false);
  assert.equal(data.reason, "companion_requires_air_lane");
  assert.equal(data.quote_companion_item, null);
  assert.ok(data.alternative_samples.some((entry) => entry.sample_id === "regular"));
});

test("explicit merge by air permits the air companion", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request("/privilege/freight-eval", { box_items: lines(3), companion_sample_id: "air", shippingPreferences: { mergeAllByAir: true } });
  assert.equal(data.companion_lane_compatible, true);
  assert.equal(data.sea_perk_unit_count, 0);
  assert.equal(data.quote_companion_item.product_id, id(3));
});

test("restock subsidy requires the named blueprint and actual lines", async (t) => {
  const { request } = await fixture(t);
  const route = "/privilege/freight-eval";
  const good = await request(route, { box_items: lines(3), restock_blueprint_id: "box-3" });
  const bad = await request(route, { box_items: lines(2), restock_blueprint_id: "box-3" });
  assert.equal(good.data.restock_perk_eligible, true);
  assert.equal(good.data.air_copay_minor, 350);
  assert.equal(bad.data.restock_perk_eligible, false);
});

test("public requests cannot reach internal claim validation", async (t) => {
  const { request } = await fixture(t);
  const path = "/internal/privilege/validate-claim";
  assert.equal((await request(path, {})).status, 403);
  assert.equal((await request(path, {}, { ...await claimHeaders({}), Origin: "https://spacevanta.com" })).status, 403);
});

test("internal payload authentication rejects body tampering", async (t) => {
  const { request } = await fixture(t);
  const path = "/internal/privilege/validate-claim";
  assert.equal((await request(path, { sample_id: "another" }, await claimHeaders({ sample_id: "regular" }))).status, 403);
});

test("refreshed internal claim invalidates after falling below the paid threshold", async (t) => {
  const { request, env } = await fixture(t);
  const { data } = await request("/privilege/preselect", selected);
  const claim = { sample_id: "regular", selection_token: data.selection_token, box_items: lines(3) };
  const path = "/internal/privilege/validate-claim";
  const allowed = await request(path, claim, await claimHeaders(claim));
  assert.equal(allowed.data.permitted, true);
  assert.equal(allowed.data.discount.stack_with_routine_saving, true);
  assert.equal(allowed.data.stacking_mode, "ALONGSIDE_ROUTINE_SAVING");
  assert.equal(allowed.data.discount.promotion_ref, "fixture-gift");
  const short = { ...claim, box_items: lines(2) };
  const reduced = await request(path, short, await claimHeaders(short));
  assert.equal(reduced.data.permitted, false);
  assert.equal(reduced.data.needed_count, 1);
  assert.equal(env.PRIVILEGE_DB.writes, 0);
});

test("expired selections cannot authorize a claim", async (t) => {
  const { request, env } = await fixture(t);
  const claim = { sample_id: "regular", selection_token: await token(env, "privilege:selection", { id: "regular", market: "us" }, -1), box_items: lines(3) };
  assert.equal((await request("/internal/privilege/validate-claim", claim, await claimHeaders(claim))).status, 403);
});

function bundleBindings(env) {
  const keys = [1, 2, 5, 9, 10];
  const catalog = Object.fromEntries(keys.map((key) => ["SKU" + key, {
    skuId: "SKU" + key, title: "Sandbox", pool: "pool_4", shoplineProductId: id(key),
    variantId: variant(key), unitPriceCents: 1800, currency: "USD", checkoutReady: true, discountEligible: true
  }]));
  return { DB: env.BUNDLE_DB, DEFAULT_MARKET: "us", PRIV_TOKEN_SIGNING_SECRET: signing, PROMOTION_V2_LIVE: "true",
    CATALOG: { fetch: () => Response.json({ currency: "USD", resolved: catalog, poolCatalog: Object.values(catalog) }) },
    PROMOTION: { fetch: (url, options) => promotion.fetch(new Request(url, options), env) } };
}

function giftTestBays(count) {
  return [1, 1, 9, 9, 10, 10].slice(0, count).map((key) => ({ skuId: "SKU" + key }))
    .concat({ skuId: "SKU2" });
}

test("Bundle keeps the valid companion alongside 5%, 8%, and 10% Routine Saving", async (t) => {
  const { request, env } = await fixture(t);
  const bindings = bundleBindings(env);
  for (const [count, percent] of [[3, 5], [4, 8], [6, 10]]) {
    const sampleId = count === 6 ? "tier-b" : "regular";
    const { data } = await request("/privilege/preselect", { ...selected, sample_id: sampleId, box_eligible_count: count });
    const giftBays = giftTestBays(count);
    if (count === 6) giftBays[giftBays.length - 1] = { skuId: "SKU5" };
    const { data: evaluation } = await request("/bundle/evaluate", {
      bays: giftBays, sample_id: sampleId, selection_token: data.selection_token
    }, {}, "POST", bundle, bindings);
    assert.equal(evaluation.companion.permitted, true);
    assert.equal(evaluation.companion.stacking_mode, "ALONGSIDE_ROUTINE_SAVING");
    assert.equal(evaluation.tier.discountPct, percent);
    assert.equal(evaluation.discountResolution.discountCode, "SV-ROUTINE-" + percent);
    assert.equal(evaluation.cartPlan.clearDiscountCode, false);
    assert.equal(evaluation.eligiblePaidCount, count);
    assert.equal(evaluation.pricing.preDiscountSubtotalCents, count * 1800);
    assert.equal(evaluation.pricing.discountAmountCents, count * 1800 * percent / 100);
  }
});

test("Bundle evaluates two paid plus a gift below the 5% and claim thresholds", async (t) => {
  const { request, env } = await fixture(t);
  const { data } = await request("/privilege/preselect", selected);
  const { data: evaluation } = await request("/bundle/evaluate", {
    bays: [{ skuId: "sku1" }, { skuId: "sku9" }, { skuId: "sku2" }],
    box_items: [...lines(3), { product_id: id(2), quantity: 1, price: 0 }],
    sample_id: "regular", selection_token: data.selection_token
  }, {}, "POST", bundle, bundleBindings(env));
  assert.equal(evaluation.eligiblePaidCount, 2);
  assert.equal(evaluation.companion.permitted, false);
  assert.equal(evaluation.companion.needed_count, 1);
  assert.equal(evaluation.tier.discountPct, 0);
  assert.equal(evaluation.pricing.preDiscountSubtotalCents, 3600);
  const { data: cart } = await request("/bundle/match-cart", {
    items: [
      { sku: "SKU1", quantity: 1, price: 1800 },
      { sku: "SKU9", quantity: 1, price: 1800 },
      { sku: "SKU2", quantity: 1, price: 0 }
    ]
  }, {}, "POST", bundle, bundleBindings(env));
  assert.equal(cart.counts.eligiblePaidUnits, 2);
  assert.equal(cart.pricing.preDiscountSubtotalCents, 3600);
  assert.equal(cart.tier.discountPct, 0);
});

test("paid feature flag keeps paid slots isolated and active pass unlocks without code change", async (t) => {
  const { request, env } = await fixture(t);
  const member = await hmac(signing, "privilege:member", "sandbox-member");
  env.PRIVILEGE_DB.sql.exec("INSERT INTO privilege_tiers VALUES ('PAID_PASS',1,1,600,1)");
  env.PRIVILEGE_DB.sql.prepare("INSERT INTO privilege_member_entitlements VALUES (?,'PAID_PASS','pass','active',?,?,NULL,'{}')")
    .run(member, epoch() - 60, epoch() + 600);
  const path = signedPath("hub");
  const disabled = await request(path);
  assert.equal(disabled.data.entitlement.tier_code, "FREE_MEMBER");
  assert.ok(disabled.data.samples.every((item) => item.sample_id !== "paid-only"));
  env.PAID_PRIVILEGE_ENABLED = "true";
  const enabled = await request(path);
  assert.equal(enabled.data.entitlement.tier_code, "PAID_PASS");
  assert.ok(enabled.data.samples.some((item) => item.sample_id === "paid-only"));
  assert.equal(enabled.data.entitlement.freight_subsidy_cap_minor, 600);
  const drop = await request(signedPath("unlock-access"), { drop_id: "paid-drop" });
  assert.equal(drop.data.channel, "paid_pass");
  const freight = await request(signedPath("freight-eval"), { box_items: lines(3), restock_blueprint_id: "box-3" });
  assert.equal(freight.data.freight_subsidy_cap_minor, 600);
});

test("a missing Shopline gift mapping cannot suppress Routine Saving", async (t) => {
  const { request, env } = await fixture(t);
  env.PRIVILEGE_DB.sql.prepare("UPDATE privilege_catalog_slots SET shopline_promotion_ref = NULL WHERE sample_or_drop_id = 'regular'").run();
  const { data } = await request("/privilege/preselect", selected);
  const claim = { sample_id: "regular", selection_token: data.selection_token, box_items: lines(3) };
  const rejected = await request("/internal/privilege/validate-claim", claim, await claimHeaders(claim));
  assert.equal(rejected.status, 409);
  assert.equal(rejected.data.code, "COMPANION_PROMOTION_UNCONFIGURED");
  const { data: result } = await request("/bundle/evaluate", {
    bays: giftTestBays(3), sample_id: "regular", selection_token: data.selection_token
  }, {}, "POST", bundle, bundleBindings(env));
  assert.equal(result.companion.permitted, false);
  assert.equal(result.eligiblePaidCount, 3);
  assert.equal(result.tier.discountPct, 5);
  assert.equal(result.pricing.preDiscountSubtotalCents, 5400);
});

test("inconsistent class override is withheld before Shipping can split a gift", async (t) => {
  const { request, env } = await fixture(t);
  env.PRIVILEGE_DB.sql.prepare("UPDATE privilege_catalog_slots SET shipping_class_override = 'air_only' WHERE sample_or_drop_id = 'regular'").run();
  const { data } = await request("/privilege/hub");
  assert.ok(data.samples.every((item) => item.sample_id !== "regular"));
});

test("a member claim requires its own signed member assertion", async (t) => {
  const { request } = await fixture(t);
  const { data } = await request(signedPath("preselect"), selected);
  const path = "/internal/privilege/validate-claim";
  const payload = { sample_id: "regular", selection_token: data.selection_token, box_items: lines(3) };
  assert.equal((await request(path, payload, await claimHeaders(payload))).status, 403);
  const authorized = { ...payload, member_assertion: data.member_assertion };
  assert.equal((await request(path, authorized, await claimHeaders(authorized))).data.permitted, true);
});

test("full-box access rejects a six-unit duplicate of one variant", async (t) => {
  const { request } = await fixture(t);
  const body = { drop_id: "drop", box_items: [{ ...lines(2)[0], quantity: 6 }] };
  assert.equal((await request("/privilege/unlock-access", body)).status, 403);
});
