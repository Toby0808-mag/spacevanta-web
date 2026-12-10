
test("Shipping R47.1 counts companion weight but excludes the zero-price non-pool gift from Sea Perk", async () => {
  await bundleDb.prepare("UPDATE pool_collections SET min_distinct = 1 WHERE collection_id = ?").bind(regularPool.id).run();
  await catalogDb.prepare("INSERT INTO catalog_products (product_id, title) VALUES (?, ?)").bind(ids.outside, "Companion fixture").run();
  const base = { product_id: ids.regular, quantity: 3, price: 6000, grams: 400 };
  const gift = { product_id: ids.outside, quantity: 1, price: 0, grams: 3600 };
  const shippingPreferences = { regularMethod: "sea", mtoMethod: "sea", combineNonAir: true };
  const run = async (items) => {
    const amountMinor = items.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const grams = items.reduce((sum, line) => sum + line.grams * line.quantity, 0);
    const count = items.reduce((sum, line) => sum + line.quantity, 0);
    const productIds = items.map((line) => line.product_id);
    return quote({ regular: { productIds, amountMinor, grams, count } }, shippingPreferences, { body: {
      items, productIds, itemQuantities: items.map(({ product_id, quantity }) => ({ product_id, quantity })), combine: true
    } });
  };
  const three = await run([base]);
  const boxed = await run([base, gift]);
  const four = await run([{ ...base, quantity: 4 }]);
  assert.equal(three.bundleSeaPerk.eligible, false);
  assert.equal(boxed.bundleSeaPerk.eligible, false);
  assert.equal(four.bundleSeaPerk.eligible, true);
  const before = method(three.groups.combinedNonAir, "sea");
  const after = method(boxed.groups.combinedNonAir, "sea");
  assert.equal(boxed.groups.combinedNonAir.count, 4);
  assert.ok(after.normalRateMinor > before.normalRateMinor, JSON.stringify({ before: before.normalRateMinor, after: after.normalRateMinor }));
});
