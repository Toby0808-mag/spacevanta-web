import {
  VERSION, epoch, equalDigest, evaluateEntitlement, hmac, marketContext, permits, privilegeDb, token, verifyToken
} from "./privilege-policy.js";

const methods = new Map([
  ["/health", "GET"], ["/version", "GET"], ["/privilege/hub", "GET"],
  ["/privilege/access-drops", "GET"], ["/privilege/restock-blueprints", "GET"],
  ["/privilege/preselect", "POST"], ["/privilege/unlock-access", "POST"],
  ["/privilege/freight-eval", "POST"], ["/internal/privilege/validate-claim", "POST"]
]);
const proxy = "/api/promotion/proxy";
const origins = ["https://spacevanta.com", "https://www.spacevanta.com", "https://space-206e.myshopline.com"];
const productIdPattern = /^\d{26}$/;
const variantIdPattern = /^\d{5,40}$/;
const airRequired = (shippingClass) => shippingClass === "air_only" || shippingClass === "air_mto";
const onDemand = (shippingClass) => shippingClass === "on_demand" || shippingClass === "air_mto";
const flag = (value) => value === 0 || value === false ? false : value === 1 || value === true ? true : null;
const json = (data, fallback) => {
  try { return JSON.parse(data); } catch { return fallback; }
};
const marks = (rows) => rows.map(() => "?").join(",");
const rows = async (statement) => (await statement.all()).results ?? [];
const error = (code, status) => ({ status, body: { ok: false, code } });
const result = (body) => ({ body });
const retired = { status: 410, body: { ok: false, retired: true, code: "LOTTERY_RETIRED_V2", replacement: "/privilege/hub" } };

function respond({ body, status = 200 }, origin, env, method) {
  const headers = new Headers({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", Vary: "Origin" });
  if (body) headers.set("Content-Type", "application/json; charset=utf-8");
  const extra = String(env.PROMOTION_EXTRA_ORIGINS ?? "").split(/[\s,]+/).filter((value) => /^https:\/\/[^/*?#@]+$/.test(value));
  if (origin && [...origins, ...extra].includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    if (status === 204) {
      headers.set("Access-Control-Allow-Methods", method + ", OPTIONS");
      headers.set("Access-Control-Allow-Headers", "Content-Type");
      headers.set("Access-Control-Max-Age", "600");
    }
  }
  return new Response(body ? JSON.stringify(body) : null, { status, headers });
}

function shippingClass(product) {
  // Match R47.1 when the product is present in Catalog D1.
  const mto = product.mode === "mto" || product.mode === "ondemand";
  const air = flag(product.air_only) === true;
  return mto ? (air ? "air_mto" : "on_demand") : (air ? "air_only" : "regular");
}

async function catalogItems(env, market, ids) {
  if (!ids.length) return [];
  return rows(env.CATALOG_DB.prepare(`
    SELECT p.product_id, i.sku_id, p.image, p.grams, p.default_variant_id, p.variants_json,
           p.mode, p.air_only,
           i.title, i.edible, i.pool_id, i.discount_eligible, i.eligible_flags,
           o.shopline_variant_id, o.unit_price_cents
    FROM catalog_products p
    JOIN catalog_items i ON i.shopline_product_id = p.product_id
    JOIN catalog_market_offers o ON o.sku_id = i.sku_id
    WHERE p.product_id IN (${marks(ids)}) AND p.status = 'active' AND p.published = 1 AND p.available = 1
      AND i.active = 1 AND i.compliance_status = 'approved' AND o.market = ? AND o.currency = ?
      AND o.in_stock = 1 AND o.checkout_ready = 1 AND o.anti_dumping_blocked = 0
    ORDER BY i.sku_id
  `).bind(...ids, market.market, market.currency));
}

async function poolProducts(env, ids) {
  if (!ids.length) return { active: new Set(), available: new Set() };
  const data = await rows(env.BUNDLE_DB.prepare(`
    SELECT p.product_id, p.variant_id, p.available, c.active AS collection_active
    FROM pool_items p LEFT JOIN pool_collections c ON c.collection_id = p.collection_id
    WHERE p.active = 1 AND p.product_id IN (${marks(ids)})
  `).bind(...ids));
  return {
    active: new Set(data.map(({ product_id }) => product_id)),
    available: new Set(data.filter((row) => row.available === 1 && row.collection_active === 1).map((row) => row.variant_id))
  };
}

function bundleTrack(value) {
  const flags = json(value, []);
  return Array.isArray(flags) && flags.includes("bundle");
}

function viewItem(product, slot, ctx, pool) {
  const id = product.product_id;
  const variantId = product.shopline_variant_id;
  if (!productIdPattern.test(id) || !variantIdPattern.test(variantId)) return null;
  const variants = json(product.variants_json, []);
  const variant = Array.isArray(variants) ? variants.find((entry) => String(entry?.id ?? entry?.variantId) === variantId) : null;
  if (!variant && variantId !== product.default_variant_id) return null;
  const grams = slot?.grams ?? variant?.grams ?? product.grams;
  if (!Number.isSafeInteger(grams) || grams <= 0) return null;
  const edible = flag(product.edible);
  const slotFood = slot ? flag(slot.is_food) : edible;
  const lock = slot ? flag(slot.ca_month1_food_lock) : edible;
  const isFood = edible === true || slotFood === true ? true : edible === false && slotFood === false ? false : null;
  if (ctx.caNonFoodOnly && (isFood !== false || lock !== false)) return null;
  const companion = slot?.slot_kind === "companion";
  if (companion && pool.active.has(id)) return null;
  const effective = shippingClass(product);
  if (slot?.shipping_class_override && slot.shipping_class_override !== effective) return null;
  const bundle = !companion && pool.available.has(variantId) && product.unit_price_cents > 0 &&
    bundleTrack(product.eligible_flags) && product.discount_eligible === 1;
  return {
    product_id: id, variant_id: variantId, title: product.title, image: product.image, grams,
    price_minor: companion ? 0 : product.unit_price_cents, currency: ctx.currency,
    is_food: isFood, ca_month1_food_lock: lock, pool_id: product.pool_id,
    fulfillment_type: onDemand(effective) ? "mto_express" : airRequired(effective) ? "air_only" : "regular",
    effective_shipping_class: effective, requiredMethod: airRequired(effective) ? "air" : null,
    bundle_eligible: bundle, freight_discount_eligible: bundle
  };
}

async function slots(env, ctx, entitlement, kind, season) {
  const records = await rows(privilegeDb(env).prepare(`
    SELECT * FROM privilege_catalog_slots WHERE active = 1 AND slot_kind = ?
      AND (stock_cap IS NULL OR stock_claimed < stock_cap)
      ORDER BY sample_or_drop_id
  `).bind(kind));
  const allowed = records.filter((row) => row.market_allowlist.split(",").map((entry) => entry.trim()).includes(ctx.market) &&
    permits(entitlement, row) && (!row.season || row.season === season) &&
    productIdPattern.test(row.shopline_product_id));
  const ids = [...new Set(allowed.map((row) => row.shopline_product_id))];
  const output = [];
  for (let offset = 0; offset < ids.length; offset += 60) {
    const page = ids.slice(offset, offset + 60);
    const [catalog, pool] = await Promise.all([catalogItems(env, ctx, page), poolProducts(env, page)]);
    const products = new Map(catalog.map((row) => [row.product_id + ":" + row.shopline_variant_id, row]));
    for (const row of allowed) {
      const product = products.get(row.shopline_product_id + ":" + row.shopline_variant_id);
      if (!product) continue;
      const item = viewItem(product, row, ctx, pool);
      if (item && (kind === "companion" || item.price_minor > 0)) {
        output.push({ row, item: { ...item, notes: row.notes, tag: row.tag,
          min_box_count: row.min_box_count, tier_required: row.tier_required } });
      }
    }
  }
  return output;
}

const sample = ({ row, item }) => ({ sample_id: row.sample_or_drop_id, ...item });
const drop = ({ row, item }) => ({ drop_id: row.sample_or_drop_id, ...item });
const matches = (entry, id) => entry.row.sample_or_drop_id === id;
const compactItem = (item) => ({ product_id: item.product_id, variant_id: item.variant_id, quantity: 1,
  price: item.price_minor, grams: item.grams, bundle_eligible: item.bundle_eligible });

async function evaluatedBox(env, ctx, input, selected) {
  if (!Array.isArray(input) || input.length > 60) return { invalid: true, items: [], count: 0 };
  const valid = input.map((line) => ({
    id: line?.product_id ?? line?.productId,
    variant: line?.variant_id ?? line?.variantId,
    units: line?.quantity ?? line?.qty,
    price: line?.price ?? line?.price_minor,
    eligible: line?.bundle_eligible
  }));
  if (valid.some((line) => typeof line.id !== "string" || !productIdPattern.test(line.id) ||
    !Number.isSafeInteger(line.units) || line.units <= 0 || line.units > 99 ||
    (line.price != null && (!Number.isSafeInteger(line.price) || line.price < 0)))) {
    return { invalid: true, items: [], count: 0 };
  }
  const ids = [...new Set(valid.map((line) => line.id))];
  const [catalog, pool] = await Promise.all([catalogItems(env, ctx, ids), poolProducts(env, ids)]);
  const byVariant = new Map(catalog.map((row) => [row.product_id + ":" + row.shopline_variant_id, row]));
  const byProduct = new Map();
  for (const product of catalog) {
    byProduct.set(product.product_id, byProduct.has(product.product_id) ? null : product);
  }
  const items = [];
  let count = 0;
  const skuCounts = new Map();
  for (const line of valid) {
    if (line.id === selected?.product_id) continue;
    const product = line.variant == null ? byProduct.get(line.id) : byVariant.get(line.id + ":" + line.variant);
    const item = product && viewItem(product, null, ctx, pool);
    if (!item) return { invalid: true, items: [], count: 0 };
    const paid = item.bundle_eligible && item.price_minor > 0 && line.price !== 0 && line.eligible !== false;
    if (paid) {
      count += line.units;
      const total = (skuCounts.get(product.sku_id) ?? 0) + line.units;
      if (total > 2 || count > 6) return { invalid: true, items: [], count: 0 };
      skuCounts.set(product.sku_id, total);
    }
    items.push({ ...item, quantity: line.units, paid });
  }
  return { items, count };
}

function boxLane(prefs = {}) {
  const regular = prefs.regularMethod === "air" ? "air" : "sea";
  const mto = prefs.mtoMethod === "air" ? "air" : prefs.mtoMethod === "sea" ? "sea" : regular;
  if (prefs.mergeAllByAir === true) return { regular: "air", mto: "air", combined: true, mergeAll: true };
  return {
    regular, mto,
    combined: prefs.combineNonAir === true && regular === mto
  };
}

function laneAllowed(item, lane, box) {
  const shipping = item.effective_shipping_class;
  if (lane === "air") return true;
  if (lane === "sea") return !airRequired(shipping) && !onDemand(shipping);
  if (!lane) return false;
  if (lane.mergeAll && box.items.length) return true;
  const sameGroup = box.items.some((line) => !airRequired(line.effective_shipping_class) &&
    onDemand(line.effective_shipping_class) === onDemand(shipping));
  if (airRequired(shipping)) {
    return box.items.some((line) => airRequired(line.effective_shipping_class) &&
      line.quantity > 0);
  }
  return sameGroup || (lane.combined && box.items.length > 0);
}

async function preselect(env, ctx, entitlement, body) {
  const list = await slots(env, ctx, entitlement, "companion", body.season);
  const entry = list.find((candidate) => matches(candidate, body.sample_id));
  if (!entry) return error("COMPANION_UNAVAILABLE", 404);
  if (!Number.isSafeInteger(body.box_eligible_count) || body.box_eligible_count < 0 ||
      typeof body.idempotency_key !== "string" || !/^[\w-]{1,128}$/.test(body.idempotency_key)) {
    return error("INVALID_SELECTION", 400);
  }
  if (!laneAllowed(entry.item, body.box_shipping_lane)) return error("COMPANION_LANE_INCOMPATIBLE", 409);
  const needed = Math.max(0, entry.item.min_box_count - body.box_eligible_count);
  if (!env.PRIV_TOKEN_SIGNING_SECRET) return error("SIGNING_UNAVAILABLE", 503);
  const selection = await token(env, "privilege:selection", {
    id: entry.row.sample_or_drop_id, market: ctx.market, season: body.season || null,
    member: entitlement.member, request_id: await hmac(env.PRIV_TOKEN_SIGNING_SECRET, "privilege:selection-key", body.idempotency_key)
  }, 900);
  const member_assertion = entitlement.member ? await token(env, "privilege:member-assertion", {
    member: entitlement.member, market: ctx.market
  }, 900) : undefined;
  return selection ? result({ ok: true, ...ctx, sample_id: body.sample_id, member_assertion,
    status: needed ? "preselected_pending_box_threshold" : "locked_ready",
    needed_count: needed, selection_token: selection, expires_in: 900 }) : error("SIGNING_UNAVAILABLE", 503);
}

async function accessCodeAllowed(env, ctx, entry, request, body, entitlement) {
  if (!env.PRIVILEGE_ACCESS_RATE_LIMIT || !env.PRIV_TOKEN_SIGNING_SECRET) return error("ACCESS_CODE_UNAVAILABLE", 503);
  const client = entitlement.member ?? request.headers.get("CF-Connecting-IP") ?? "unknown";
  const clientKey = await hmac(env.PRIV_TOKEN_SIGNING_SECRET, "privilege:rate-key", client);
  const [limited, global] = await Promise.all([
    env.PRIVILEGE_ACCESS_RATE_LIMIT.limit({ key: "client:" + clientKey }),
    env.PRIVILEGE_ACCESS_RATE_LIMIT.limit({ key: "drop:" + ctx.market + ":" + entry.row.sample_or_drop_id })
  ]);
  if (!limited.success || !global.success) return error("ACCESS_CODE_RATE_LIMIT", 429);
  if (typeof body.access_code !== "string" || !/^[\w-]{8,128}$/.test(body.access_code)) return error("ACCESS_CODE_INVALID", 403);
  const digest = await hmac(env.PRIV_TOKEN_SIGNING_SECRET, "privilege:access-code:" + ctx.market + ":" + entry.row.sample_or_drop_id, body.access_code);
  const candidates = await rows(privilegeDb(env).prepare(`
    SELECT code_hmac FROM privilege_access_codes WHERE market = ? AND drop_id = ? AND active = 1 AND expires_at > ?
  `).bind(ctx.market, entry.row.sample_or_drop_id, epoch()));
  let found = 0;
  for (const candidate of candidates) found |= Number(equalDigest(digest, candidate.code_hmac));
  return found ? null : error("ACCESS_CODE_INVALID", 403);
}

async function unlock(env, ctx, entitlement, request, body) {
  const entry = (await slots(env, ctx, entitlement, "access", body.season)).find((candidate) => matches(candidate, body.drop_id));
  if (!entry) return error("DROP_UNAVAILABLE", 404);
  let channel = entitlement.member && entitlement.public.tier_code.startsWith("PAID_") ? "paid_pass" :
    entitlement.public.tier_code === "FREE_MEMBER" ? "member" : null;
  if (!channel && Array.isArray(body.box_items)) {
    const box = await evaluatedBox(env, ctx, body.box_items);
    if (!box.invalid && box.count >= 6) channel = "full_box";
  }
  if (!channel && body.access_code != null) {
    const failure = await accessCodeAllowed(env, ctx, entry, request, body, entitlement);
    if (failure) return failure;
    channel = "access_code";
  }
  if (!channel) return error("ACCESS_REQUIREMENT_NOT_MET", 403);
  const grant = await token(env, "privilege:access", { id: entry.row.sample_or_drop_id, market: ctx.market,
    member: entitlement.member, channel }, 900);
  if (!grant) return error("SIGNING_UNAVAILABLE", 503);
  return result({ ok: true, ...ctx, channel, access_grant_token: grant, expires_in: 900,
    cart_item: compactItem(entry.item), drop: drop(entry) });
}

async function officialBlueprints(env, ctx, entitlement, season) {
  const entries = await slots(env, ctx, entitlement, "restock", season);
  const groups = new Map();
  for (const { row, item } of entries) {
    if (!row.blueprint_id || !item.bundle_eligible || (ctx.caNonFoodOnly && !["pool_4", "pool_5"].includes(item.pool_id))) continue;
    const group = groups.get(row.blueprint_id) ?? [];
    group.push({ ...item, quantity: row.quantity, available: true });
    groups.set(row.blueprint_id, group);
  }
  return Array.from(groups, ([blueprint_id, items]) => ({
    blueprint_id, items, source: "official",
    units: items.reduce((sum, item) => sum + item.quantity, 0),
    total_minor: items.reduce((sum, item) => sum + item.quantity * item.price_minor, 0),
    currency: ctx.currency
  })).filter((blueprint) => [3, 4, 6].includes(blueprint.units));
}

async function historyBlueprint(env, ctx, entitlement, official) {
  if (!entitlement.member) return null;
  const row = await privilegeDb(env).prepare(`
    SELECT items_json FROM privilege_restock_snapshots WHERE member_hmac_id = ? AND market = ?
    ORDER BY created_at DESC, id DESC LIMIT 1
  `).bind(entitlement.member, ctx.market).first();
  const stored = json(row?.items_json, null);
  if (!Array.isArray(stored)) return null;
  const lines = stored.slice(0, 60).filter((line) => productIdPattern.test(line?.product_id) &&
    variantIdPattern.test(line?.variant_id) && Number.isSafeInteger(line.quantity) && line.quantity > 0 && line.quantity <= 6);
  const ids = [...new Set(lines.map((line) => line.product_id))];
  const [catalog, pool] = await Promise.all([catalogItems(env, ctx, ids), poolProducts(env, ids)]);
  const candidates = official.flatMap((blueprint) => blueprint.items);
  const canadaVerified = ctx.caNonFoodOnly && ids.length ? await rows(env.CATALOG_DB.prepare(`
    SELECT DISTINCT shopline_product_id, pool_id FROM catalog_items
    WHERE shopline_product_id IN (${marks(ids)}) AND edible = 0
      AND pool_id IN ('pool_4','pool_5') AND compliance_status = 'approved'
  `).bind(...ids)) : [];
  const items = lines.flatMap((line) => {
    const offer = catalog.find((entry) => entry.product_id === line.product_id && entry.shopline_variant_id === line.variant_id);
    const item = offer && viewItem(offer, null, ctx, pool);
    if (item?.bundle_eligible) return [{ ...item, quantity: line.quantity, available: true, substitute_item: null }];
    const verified = canadaVerified.find((entry) => entry.shopline_product_id === line.product_id);
    const poolId = ctx.caNonFoodOnly ? verified?.pool_id : offer?.pool_id ?? line.pool_id;
    if (!poolId) return [];
    const replacement = candidates.find((candidate) => candidate.pool_id === poolId &&
      candidate.product_id !== line.product_id);
    if (ctx.caNonFoodOnly) return replacement ? [{ ...replacement, quantity: line.quantity, available: true, substitute_item: {
      ...replacement, quantity: line.quantity
    } }] : [];
    return [{ product_id: line.product_id, variant_id: line.variant_id, quantity: line.quantity,
      available: false, substitute_item: replacement ? { ...replacement, quantity: line.quantity } : null }];
  });
  if (!items.length) return null;
  return { blueprint_id: "recent_box", source: "recent_box", currency: ctx.currency, items,
    total_minor: items.reduce((sum, item) => sum + (item.price_minor ?? 0) * item.quantity, 0),
    units: items.reduce((sum, item) => sum + item.quantity, 0) };
}

function preferences(body) {
  const input = body.shippingPreferences;
  if (input == null) return {};
  if (typeof input !== "object" || Array.isArray(input)) return null;
  for (const key of ["regularMethod", "mtoMethod"]) {
    if (input[key] != null && !["air", "sea"].includes(input[key])) return null;
  }
  for (const key of ["mergeAllByAir", "combineNonAir"]) {
    if (input[key] != null && typeof input[key] !== "boolean") return null;
  }
  return input;
}

function coversBlueprint(box, blueprint) {
  if (!blueprint) return false;
  const remaining = new Map();
  for (const item of box.items.filter((line) => line.paid)) {
    remaining.set(item.variant_id, (remaining.get(item.variant_id) ?? 0) + item.quantity);
  }
  return blueprint.items.every((item) => {
    const variant = item.available ? item.variant_id : item.substitute_item?.variant_id;
    const quantity = (remaining.get(variant) ?? 0) - item.quantity;
    remaining.set(variant, quantity);
    return quantity >= 0;
  });
}

async function freight(env, ctx, entitlement, body) {
  const prefs = preferences(body);
  if (!prefs) return error("INVALID_SHIPPING_PREFERENCES", 400);
  const list = body.companion_sample_id ? await slots(env, ctx, entitlement, "companion", body.season) : [];
  const entry = list.find((candidate) => matches(candidate, body.companion_sample_id));
  if (body.companion_sample_id && !entry) return error("COMPANION_UNAVAILABLE", 404);
  const box = await evaluatedBox(env, ctx, body.box_items, entry?.item);
  if (box.invalid) return error("INVALID_BOX_ITEMS", 400);
  const lane = boxLane(prefs);
  const compatible = !entry || laneAllowed(entry.item, lane, box);
  const alternatives = compatible ? [] : list.filter(({ item }) =>
    item.effective_shipping_class === "regular" && laneAllowed(item, lane, box) &&
    item.min_box_count <= box.count).map(sample);
  const ready = entry && compatible && box.count >= entry.item.min_box_count;
  const seaCount = box.items.filter((item) => item.paid && !airRequired(item.effective_shipping_class) &&
    (onDemand(item.effective_shipping_class) ? lane.mto : lane.regular) === "sea")
    .reduce((sum, item) => sum + item.quantity, 0);
  let perk = false;
  let copay = null;
  if (body.restock_blueprint_id) {
    const [config, official] = await Promise.all([
      privilegeDb(env).prepare("SELECT * FROM privilege_freight_policy WHERE market = ? AND currency = ?").bind(ctx.market, ctx.currency).first(),
      officialBlueprints(env, ctx, entitlement, body.season)
    ]);
    const blueprint = body.restock_blueprint_id === "recent_box" ? await historyBlueprint(env, ctx, entitlement, official) :
      official.find((candidate) => candidate.blueprint_id === body.restock_blueprint_id);
    perk = config?.restock_enabled === 1 && coversBlueprint(box, blueprint);
    copay = perk ? config.air_copay_minor : null;
  }
  return result({ ok: true, ...ctx, companion_lane_compatible: compatible,
    reason: compatible ? null : airRequired(entry.item.effective_shipping_class) ? "companion_requires_air_lane" : "companion_lane_mismatch",
    alternative_samples: alternatives, paid_eligible_count: box.count, sea_perk_unit_count: seaCount,
    quote_companion_item: ready ? { product_id: entry.item.product_id, quantity: 1, price: 0, grams: entry.item.grams } : null,
    restock_perk_eligible: perk, air_copay_minor: copay,
    freight_subsidy_cap_minor: entitlement.public.freight_subsidy_cap_minor });
}

async function validateClaim(env, ctx, body) {
  const selection = await verifyToken(env, "privilege:selection", body.selection_token);
  if (!selection || selection.market !== ctx.market || selection.id !== body.sample_id) return error("INVALID_SELECTION_TOKEN", 403);
  // Member/paid selections can be validated only with a separately verified member assertion.
  const asserted = await verifyToken(env, "privilege:member-assertion", body.member_assertion);
  if (selection.member && (asserted?.member !== selection.member || asserted.market !== ctx.market)) {
    return error("SELECTION_MEMBER_MISMATCH", 403);
  }
  const entitlement = await evaluateEntitlement({ verifiedMemberHmac: selection.member }, env);
  const entry = (await slots(env, ctx, entitlement, "companion", selection.season)).find((candidate) => matches(candidate, selection.id));
  if (!entry) return error("COMPANION_UNAVAILABLE", 404);
  const box = await evaluatedBox(env, ctx, body.box_items, entry.item);
  const prefs = preferences(body);
  if (box.invalid || !prefs) return error("INVALID_BOX_ITEMS_OR_LANE", 400);
  const companion_item = { product_id: entry.item.product_id, variant_id: entry.item.variant_id };
  const evaluated = { ...ctx, sample_id: selection.id, paid_eligible_count: box.count, companion_item };
  const needed = Math.max(0, entry.item.min_box_count - box.count);
  if (needed) return result({ ok: true, ...evaluated, permitted: false, code: "BOX_THRESHOLD_NOT_MET", needed_count: needed });
  if (!laneAllowed(entry.item, boxLane(prefs), box)) {
    return { status: 409, body: { ok: false, ...evaluated, permitted: false, code: "COMPANION_LANE_INCOMPATIBLE" } };
  }
  if (!entry.row.shopline_promotion_ref) {
    return { status: 409, body: { ok: false, ...evaluated, permitted: false, code: "COMPANION_PROMOTION_UNCONFIGURED" } };
  }
  return result({ ok: true, ...evaluated, permitted: true, stacking_mode: "ALONGSIDE_ROUTINE_SAVING",
    discount: { kind: "shopline_auto_gift", promotion_ref: entry.row.shopline_promotion_ref,
      stack_with_routine_saving: true, ...companion_item, quantity: 1 } });
}

async function authenticatedInternal(request, env, raw) {
  if (request.headers.has("Origin") || !env.PRIV_TOKEN_SIGNING_SECRET) return false;
  const stamp = request.headers.get("X-Privilege-Timestamp");
  if (!/^\d{10}$/.test(stamp ?? "") || Math.abs(epoch() - Number(stamp)) > 30) return false;
  const expected = await hmac(env.PRIV_TOKEN_SIGNING_SECRET, "bundle:validate-claim", stamp + "\n" + raw);
  return equalDigest(request.headers.get("X-Privilege-Signature"), expected);
}

async function readBody(request) {
  if (!request.body) return { raw: "", data: null };
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let raw = "", bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 32768) {
        await reader.cancel();
        return { raw: "", data: null, tooLarge: true };
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    const data = json(raw, null);
    return { raw, data: data && typeof data === "object" && !Array.isArray(data) ? data : null };
  } catch {
    return { raw: "", data: null };
  }
}

export async function handleV2(request, env, verifyProxy) {
  const url = new URL(request.url);
  const caPath = url.pathname.startsWith("/en-ca/");
  const pathname = (caPath ? url.pathname.slice(6) : url.pathname).replace(/\/+$/, "");
  const viaProxy = pathname === proxy || pathname.startsWith(proxy + "/");
  let path = viaProxy ? pathname.slice(proxy.length) : pathname;
  if (path === "/api/promotion/health") path = "/health";
  const origin = viaProxy || path.startsWith("/internal/") ? null : request.headers.get("Origin");
  const send = (reply, method) => respond(reply, origin, env, method);
  if (viaProxy && (path === "/draw" || path === "") && request.method === "POST") return send(retired);
  if (viaProxy && ["/reward/claim", "/reward/carted", "/earn", "/earn/checkin", "/rewards"].includes(path)) return send(retired);
  if (viaProxy && (path === "" || path === "/member")) path = "/privilege/hub";
  else if (viaProxy && path === "/ping") path = "/health";
  else if (viaProxy && !path.startsWith("/privilege/")) path = "/privilege" + path;
  const expected = methods.get(path);
  if (!expected) return viaProxy ? send(error("NOT_FOUND", 404)) : null;
  if (!viaProxy && !path.startsWith("/internal/") && request.method === "OPTIONS") return send({ status: 204 }, expected);
  if (request.method !== expected) return send(error("METHOD_NOT_ALLOWED", 405));
  try {
    let customerId;
    if (viaProxy) {
      const checked = await verifyProxy(request, env);
      if (checked.response) return checked.response;
      customerId = checked.verification.customerId || null;
    }
    let body = {};
    if (expected === "POST") {
      const parsed = await readBody(request);
      if (parsed.tooLarge) return send(error("BODY_TOO_LARGE", 413));
      if (!parsed.data) return send(error("INVALID_JSON", 400));
      body = parsed.data;
      if (path.startsWith("/internal/") && !await authenticatedInternal(request, env, parsed.raw)) return send(error("INTERNAL_ONLY", 403));
    }
    const country = body.country ?? url.searchParams.get("country") ?? undefined;
    const requested = body.market ?? url.searchParams.get("market") ?? undefined;
    const ctx = marketContext(caPath ? "ca" : requested, country, env);
    if (typeof country === "string" && ["US", "GB", "CA"].includes(country.toUpperCase()) &&
        country.toLowerCase() !== ctx.market) return send(error("COUNTRY_MARKET_MISMATCH", 400));
    if (path === "/health" || path === "/version") return send(result({ ok: true, version: VERSION, schema_version: "0001", ...ctx }));
    if (!privilegeDb(env) || !env.CATALOG_DB || !env.BUNDLE_DB) return send(error("PRIVILEGE_BINDING_UNAVAILABLE", 503));
    if (path === "/internal/privilege/validate-claim") return send(await validateClaim(env, ctx, body));
    const entitlement = await evaluateEntitlement({ customerId }, env);
    const season = url.searchParams.get("season");
    if (path === "/privilege/hub") {
      const boxCount = url.searchParams.get("boxCount");
      const samples = (await slots(env, ctx, entitlement, "companion", season)).map((entry) => {
        const projected = sample(entry);
        if (boxCount != null && /^[0-6]$/.test(boxCount)) {
          projected.needed_count = Math.max(0, projected.min_box_count - Number(boxCount));
        }
        return projected;
      });
      return send(result({ ok: true, version: VERSION, ...ctx, samples, entitlement: entitlement.public,
        mechanisms: { s1_companion: { samples }, s2_access: { endpoint: "/privilege/access-drops" },
          s3_restock: { endpoint: "/privilege/restock-blueprints" } } }));
    }
    if (path === "/privilege/access-drops") {
      const drops = (await slots(env, ctx, entitlement, "access", season)).map((entry) => {
        const { variant_id, ...preview } = drop(entry);
        return preview;
      });
      return send(result({ ok: true, ...ctx, drops, entitlement: entitlement.public }));
    }
    if (path === "/privilege/restock-blueprints") {
      const blueprints = await officialBlueprints(env, ctx, entitlement, season);
      const recent = await historyBlueprint(env, ctx, entitlement, blueprints);
      return send(result({ ok: true, ...ctx, blueprints: recent ? [recent] : blueprints,
        automatic_charge: false, subscription_required: false }));
    }
    if (path === "/privilege/preselect") return send(await preselect(env, ctx, entitlement, body));
    if (path === "/privilege/unlock-access") return send(await unlock(env, ctx, entitlement, request, body));
    return send(await freight(env, ctx, entitlement, body));
  } catch {
    return send(error("PRIVILEGE_UNAVAILABLE", 503));
  }
}
