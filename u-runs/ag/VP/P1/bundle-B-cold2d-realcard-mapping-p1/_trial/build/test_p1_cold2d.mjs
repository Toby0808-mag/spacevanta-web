// P1 end-to-end Playwright verification for the S0 Cold 2D real-card mapping layer.
// Checks: 0 WebGL, 0 GLB, CLS=0, >=44x44px hit targets + elementFromPoint on 1280x800 & 375x812,
// 3x2 keyboard nav + Home/End/Esc, CatalogFeedAdapter 45 SKU + warm P3-03->P3-06 + /en-ca/ isolation
// + dynamic blind-insert + bay-6 T3-A->T3-B, static purity (innerHTML=0, STRICT_HEX, prices=0, notranslate),
// and captures evidence PNGs.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { serve, browser, TRIAL, rel } from './pw.mjs';

const EVID = path.join(TRIAL, 'evidence');
const GATES = path.join(TRIAL, 'gates');
fs.mkdirSync(EVID, { recursive: true }); fs.mkdirSync(GATES, { recursive: true });

// Static purity checks on P1 trial deliverables
function staticChecks() {
  const jsFiles = [path.join(TRIAL, 'cold2d/sv-bundle-cold2d-map.js')];
  const cssFiles = [path.join(TRIAL, 'cold2d/sv-bundle-cold2d-map.css')];
  const htmlFiles = [path.join(TRIAL, 'cold2d/demo.html'), path.join(TRIAL, 'showcase/home-core-showcase.html')];
  let innerHtmlHits = 0, cssHexHits = 0, priceHits = 0;
  for (const f of [...jsFiles, ...htmlFiles]) {
    const s = fs.readFileSync(f, 'utf8');
    const ih = s.match(/\.innerHTML\s*=|insertAdjacentHTML/g);
    if (ih) innerHtmlHits += ih.length;
    const pr = s.match(/(\$\d|US\$\d|HK\$\d|£\d|€\d|USD\s*\d)/g);
    if (pr) priceHits += pr.length;
  }
  for (const f of cssFiles) {
    const s = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const hx = s.match(/#[0-9a-fA-F]{3,8}\b/g);
    if (hx) cssHexHits += hx.length;
  }
  const showcase = fs.readFileSync(path.join(TRIAL, 'showcase/home-core-showcase.html'), 'utf8');
  const slotMatches = showcase.match(/data-slot-index="[0-5]"/g) || [];
  const schemaProds = showcase.match(/"bundle_product_[1-6]"/g) || [];
  return {
    innerHTML: innerHtmlHits,
    strictHexCssViolations: cssHexHits,
    hardcodedPrices: priceHits,
    showcaseSlotCards: slotMatches.length,
    showcaseSchemaProducts: schemaProds.length,
    pass: innerHtmlHits === 0 && cssHexHits === 0 && priceHits === 0 && slotMatches.length === 6 && schemaProds.length === 6,
  };
}

const S = await serve();
const b = await browser();
const base = `http://127.0.0.1:${S.port}`;
const demoRel = rel(path.join(TRIAL, 'cold2d/demo.html'));

async function openMonitored(vp, query = '') {
  const ctx = await b.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const glbReqs = [];
  const errs = [];
  page.on('request', (r) => { if (/\.glb(\?|$)/i.test(r.url())) glbReqs.push(r.url()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.addInitScript(() => {
    window.__webglCalls = 0;
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (typeof type === 'string' && /webgl/i.test(type)) window.__webglCalls++;
      return orig.call(this, type, ...rest);
    };
    window.__cls = 0;
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    } catch (_) {}
  });
  await page.goto(`${base}${demoRel}${query}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.__p1Handle), null, { timeout: 10000 });
  await page.waitForTimeout(150);
  return { ctx, page, glbReqs, errs };
}

const report = { gate: 'p1_cold2d_e2e', date: new Date().toISOString(), static: staticChecks(), viewports: {}, scenarios: {}, verdict: null };
let fail = report.static.pass ? 0 : 1;

// 1. Desktop 1280x800 + Mobile 375x812
for (const [name, vp] of [['desktop_1280x800', { width: 1280, height: 800 }], ['mobile_375x812', { width: 375, height: 812 }]]) {
  const { ctx, page, glbReqs, errs } = await openMonitored(vp, '');
  const info = await page.evaluate(() => {
    const host = document.querySelector('.sv-c2d');
    const hrect = host.getBoundingClientRect();
    const proj = window.__p1Handle.getProjection();
    const cells = [...document.querySelectorAll('.sv-c2d__cell')];
    const bays = cells.map((c, i) => {
      const r = c.getBoundingClientRect();
      const b = proj.bays[i];
      const cx = hrect.left + b.center[0] * hrect.width;
      const cy = hrect.top + b.center[1] * hrect.height;
      const hit = document.elementFromPoint(cx, cy);
      return {
        bay: i + 1,
        w: +r.width.toFixed(1),
        h: +r.height.toFixed(1),
        ge44: r.width >= 43.9 && r.height >= 43.9,
        centerHitBay: hit ? hit.getAttribute('data-bay-index') : null,
        hitSelf: hit === c || (hit && c.contains(hit)),
      };
    });
    const brandEls = [...document.querySelectorAll('[translate="no"].notranslate')].map((n) => n.textContent);
    const stats = window.SpaceVanta.catalog.getStats();
    return {
      webglCalls: window.__webglCalls,
      cls: +window.__cls.toFixed(6),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      variant: window.__p1Handle.state.variant,
      bay6Mode: window.__p1Handle.state.bay6.mode,
      llmCallsCount: window.__p1Handle.state.llmCallsCount,
      seedCount: stats.total || stats.seedCount,
      brandProtectedCount: brandEls.length,
      bays,
    };
  });

  // 3x2 keyboard nav test: Bay 0 -> Right(1) -> Down(4) -> Home(3) -> End(5) -> Up(2) -> Enter -> Escape
  await page.evaluate(() => document.querySelector('.sv-c2d__cell[data-bay-index="0"]').focus());
  const kseq = [];
  for (const key of ['ArrowRight', 'ArrowDown', 'Home', 'End', 'ArrowUp']) {
    await page.keyboard.press(key);
    kseq.push(await page.evaluate(() => Number(document.activeElement.getAttribute('data-bay-index'))));
  }
  await page.keyboard.press('Enter');
  const activated = await page.evaluate(() => window.__lastActivate);
  let escaped = false;
  await page.evaluate(() => { window.__esc = false; document.querySelector('[data-sv-cold2d-host]').addEventListener('sv:cold2d:escape', () => { window.__esc = true; }); });
  await page.keyboard.press('Escape');
  escaped = await page.evaluate(() => window.__esc);

  await page.screenshot({ path: path.join(EVID, `p1_s0_${name}.png`), fullPage: false });
  const pass = (
    info.webglCalls === 0 && glbReqs.length === 0 && info.cls === 0 && errs.length === 0 &&
    info.scrollWidth <= vp.width && info.seedCount >= 45 && info.llmCallsCount === 0 &&
    info.brandProtectedCount >= 2 && info.bays.every((x) => x.ge44 && x.hitSelf) &&
    JSON.stringify(kseq) === JSON.stringify([1, 4, 3, 5, 2]) && activated?.bayIndex === 2 && escaped
  );
  if (!pass) fail++;
  report.viewports[name] = { ...info, glbRequests: glbReqs.length, pageErrors: errs, keyboardSeq: kseq, keyboardActivatedBay: activated?.bayIndex, escaped, pass };
  console.log(name, JSON.stringify({ webgl: info.webglCalls, glb: glbReqs.length, cls: info.cls, scrollW: info.scrollWidth, minW: Math.min(...info.bays.map((x) => x.w)), minH: Math.min(...info.bays.map((x) => x.h)), allHit: info.bays.every((x) => x.hitSelf), kseq, pass }));
  await ctx.close();
}

// 2. Warm season thermal swap (May-Sep P3-03 -> P3-06)
{
  const { ctx, page, glbReqs } = await openMonitored({ width: 1280, height: 800 }, '?season=warm&slots=P1-01,P2-01,P3-03,P4-01,P5-01,');
  const st = await page.evaluate(() => window.__p1Handle.state);
  await page.screenshot({ path: path.join(EVID, 'p1_s0_warm_season_swap.png') });
  const pass = st.season === 'warm' && st.slots[2]?.skuId === 'P3-06' && st.slots[2]?.swappedFromSku === 'P3-03' && st.bay6.mode === 'T3-A' && glbReqs.length === 0;
  if (!pass) fail++;
  report.scenarios.warmSeasonSwap = { season: st.season, bay3: st.slots[2], bay6: st.bay6, pass };
  console.log('warmSeasonSwap', JSON.stringify(report.scenarios.warmSeasonSwap));
  await ctx.close();
}

// 3. /en-ca/ non-edible isolation (zero pool_1..3)
{
  const { ctx, page } = await openMonitored({ width: 1280, height: 800 }, '?market=en-ca');
  const st = await page.evaluate(() => window.__p1Handle.state);
  await page.screenshot({ path: path.join(EVID, 'p1_s0_en_ca_isolated.png') });
  const filled = st.slots.filter(Boolean);
  const edibleCount = filled.filter((s) => ['pool_1', 'pool_2', 'pool_3'].includes(s.pool)).length;
  const pass = st.market === 'ca' && filled.length === 5 && edibleCount === 0;
  if (!pass) fail++;
  report.scenarios.enCaIsolation = { market: st.market, filledPools: filled.map((s) => s.pool), edibleCount, pass };
  console.log('enCaIsolation', JSON.stringify(report.scenarios.enCaIsolation));
  await ctx.close();
}

// 4. Dynamic blind-insert SKU + Bay-6 T3-A -> T3-B privilege upgrade
{
  const { ctx, page } = await openMonitored({ width: 1280, height: 800 }, '');
  const before = await page.evaluate(() => ({ bay1: window.__p1Handle.state.slots[0]?.skuId, bay6: window.__p1Handle.state.bay6.mode }));
  await page.evaluate(() => {
    window.SpaceVanta.catalog.registerDynamicItems([{
      id: 'dyn-matcha-99', skuId: 'DYN-99', pool: 'pool_1', title: 'Blind-Insert Ceremonial Matcha Tin',
      maker: 'Uji Lab', formFactor: 'tin_jar', eligible: true,
    }]);
  });
  await page.waitForTimeout(80);
  const afterDyn = await page.evaluate(() => window.__p1Handle.state.slots[0]);
  // Hover & click Bay 6 to trigger T3-A -> T3-B
  await page.click('.sv-c2d__cell[data-bay-index="5"]');
  const afterBay6 = await page.evaluate(() => window.__p1Handle.state.bay6.mode);
  const pass = before.bay6 === 'T3-A' && afterDyn?.skuId === 'DYN-99' && afterDyn?.isDynamic === true && afterBay6 === 'T3-B';
  if (!pass) fail++;
  report.scenarios.dynamicBlindInsertAndBay6 = { before, afterDyn, afterBay6, pass };
  console.log('dynamicBlindInsertAndBay6', JSON.stringify(report.scenarios.dynamicBlindInsertAndBay6));
  await ctx.close();
}

// 5. Composite side-by-side Cold 4000K (on paper) vs S3 4100K visual parity evidence
{
  const cold = await sharp(path.join(TRIAL, 'cold2d/SV_COLD_B_4000K_empty_tray_6bay_desktop.webp'))
    .flatten({ background: { r: 251, g: 247, b: 240 } }).resize(800, 600).png().toBuffer();
  const s3 = await sharp(path.join(TRIAL, 'build/.cache/ref/desktop_s3_4100K.png')).resize(800, 600).png().toBuffer();
  await sharp({ create: { width: 1608, height: 600, channels: 3, background: { r: 228, g: 221, b: 208 } } })
    .composite([{ input: cold, left: 0, top: 0 }, { input: s3, left: 808, top: 0 }])
    .png().toFile(path.join(EVID, 'p1_cold4000K_vs_s34100K_compare.png'));
}

await b.close(); S.close();
report.verdict = fail ? `FAIL (${fail})` : 'PASS';
fs.writeFileSync(path.join(GATES, 'p1_cold2d_verify.json'), JSON.stringify(report, null, 2) + '\n');
console.log('P1 E2E:', report.verdict);
process.exit(fail ? 1 : 0);
