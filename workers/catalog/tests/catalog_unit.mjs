/**
 * Unit tests for workers/catalog Compliance Sanitizer & metafield extraction (zero network / zero prod DB).
 */
import assert from 'node:assert/strict';
import { evaluateProductCompliance } from '../src/sanitizer.js';
import { extractMetafields } from '../src/shoplineSync.js';

const cases = [
  { name: 'FDA natural honey blocked', input: { title: 'Raw Lychee Honey 250g', poolId: 'pool_2' }, wantStatus: 'quarantined' },
  { name: 'Novel food Lion\'s Mane blocked', input: { title: 'Organic Lion\'s Mane Mushroom Coffee', poolId: 'pool_1' }, wantStatus: 'quarantined' },
  { name: 'Short-shelf dairy nama choco blocked', input: { title: 'Fresh Dairy Nama Chocolate', poolId: 'pool_3', complianceExt: { shelf_life_days: 30 } }, wantStatus: 'quarantined' },
  { name: 'Dairy-free pure cocoa-butter choco allowed', input: { title: '48h Laser-Engraved Pure Cocoa-Butter Dairy-Free Dark Choco Wood Box', poolId: 'pool_5', complianceExt: { shelf_life_days: 270 } }, wantStatus: 'approved' },
  { name: 'Built-in lithium without UN38.3 blocked', input: { title: 'Cordless Grinder with Built-in Lithium Battery', poolId: 'pool_4' }, wantStatus: 'quarantined' },
  { name: 'Zero-lithium USB-C lamp allowed', input: { title: 'USB-C Plug-In Warm White-Noise Sleep Lamp (Zero Lithium)', poolId: 'pool_5' }, wantStatus: 'approved' },
  { name: 'Powered Dishwasher blocked', input: { title: 'Compact Countertop Dishwasher', poolId: 'pool_4' }, wantStatus: 'quarantined' },
  { name: 'US wooden bedroom cabinet rerouted on mto_bespoke', input: { title: 'Wooden Bedroom Cabinet 40cm', poolId: 'mto_bespoke', complianceExt: { us_reroute_sku: 'MTO-PANT-01' } }, wantStatus: 'approved', wantUsBlocked: 1, wantUsReroute: 'MTO-PANT-01' },
  { name: 'CA upholstered seating blocked in CA', input: { title: 'Upholstered Fabric Chair', poolId: 'mto_bespoke' }, wantStatus: 'approved', wantCaBlocked: 1 }
];

for (const c of cases) {
  const res = evaluateProductCompliance(c.input);
  assert.equal(res.complianceStatus, c.wantStatus, `${c.name}: status mismatch`);
  if (c.wantUsBlocked) {
    assert.equal(res.marketBlocks.us?.antiDumpingBlocked, 1, `${c.name}: expected US block`);
    assert.equal(res.marketBlocks.us?.customsRerouteSku, c.wantUsReroute, `${c.name}: expected US reroute`);
  }
  if (c.wantCaBlocked) {
    assert.equal(res.marketBlocks.ca?.antiDumpingBlocked, 1, `${c.name}: expected CA block`);
  }
}

const mf = extractMetafields([
  { namespace: 'sv_catalog', key: 'pool_id', value: 'pool_1' },
  { namespace: 'sv_catalog', key: 'form_factor', value: 'stick_box' },
  { namespace: 'other', key: 'ignore', value: 'x' }
], 'sv_catalog');
assert.equal(mf.pool_id, 'pool_1');
assert.equal(mf.form_factor, 'stick_box');
assert.equal(mf.ignore, undefined);

console.log(`PASS: catalog_unit (${cases.length} sanitizer cases + metafield extraction)`);
