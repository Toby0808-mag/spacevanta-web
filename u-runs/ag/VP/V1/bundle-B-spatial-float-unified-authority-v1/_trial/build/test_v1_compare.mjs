// V1 build + Playwright A/B quantified comparison (Float-A vs Float-B) + permissionScope E2E suite.
// Uses P1's shared svtools node_modules (zero duplicated dependencies).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const V1_TRIAL = path.resolve(HERE, '..');
const REPO = path.resolve(V1_TRIAL, '../../../../../..');
const P1_BUILD = path.join(REPO, 'u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/build');
const require = createRequire(path.join(P1_BUILD, 'node_modules/esbuild/package.json'));
const esbuild = require('esbuild');
const sharp = require(path.join(P1_BUILD, 'node_modules/sharp'));
const { serve, browser, rel } = await import(path.join(P1_BUILD, 'pw.mjs'));

const EVID = path.join(V1_TRIAL, 'evidence');
const GATES = path.join(V1_TRIAL, 'gates');
fs.mkdirSync(EVID, { recursive: true }); fs.mkdirSync(GATES, { recursive: true });

// 1. Bundle V1 singleton 3D stage
await esbuild.build({
  entryPoints: [path.join(V1_TRIAL, 'shell/sv-bundle-stage-v1.mjs')],
  outfile: path.join(V1_TRIAL, 'shell/sv-bundle-stage-v1.bundle.js'),
  bundle: true,
  format: 'iife',
  minify: true,
  logLevel: 'error',
  nodePaths: [path.join(P1_BUILD, 'node_modules')],
});

// 2. Static purity audit
function staticAudit() {
  const js = fs.readFileSync(path.join(V1_TRIAL, 'shell/sv-bundle-float-shell.js'), 'utf8');
  const css = fs.readFileSync(path.join(V1_TRIAL, 'shell/sv-bundle-float-shell.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const html = fs.readFileSync(path.join(V1_TRIAL, 'demo/index.html'), 'utf8');
  const innerHtmlHits = (js.match(/\.innerHTML\s*=|insertAdjacentHTML/g) || []).length + (html.match(/\.innerHTML\s*=/g) || []).length;
  const cssHexHits = (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length;
  const priceHits = (js.match(/(\$\d|US\$\d|HK\$\d|£\d|€\d|USD\s*\d)/g) || []).length;
  return { innerHTML: innerHtmlHits, strictHexCssViolations: cssHexHits, hardcodedPrices: priceHits, pass: innerHtmlHits === 0 && cssHexHits === 0 && priceHits === 0 };
}

// Compute W/C ratio and pureBlackPct directly on a rendered PNG buffer
async function imageOptical(pngPath) {
  const { data, info } = await sharp(pngPath).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height;
  let warm = 0, cool = 0, black = 0;
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r === 0 && g === 0 && b === 0) black++;
    const rf = r / 255, gf = g / 255, bf = b / 255;
    const mx = Math.max(rf, gf, bf), mn = Math.min(rf, gf, bf), d = mx - mn;
    if (d <= 1e-6 || mx <= 1e-6) continue;
    const s = d / mx;
    let h = 0;
    if (mx === rf) h = (60 * ((gf - bf) / d) + 360) % 360;
    else if (mx === gf) h = (60 * ((bf - rf) / d) + 120) % 360;
    else h = (60 * ((rf - gf) / d) + 240) % 360;
    if ((h <= 70 || h >= 330) && s >= 0.015) warm++;
    else if (h >= 180 && h <= 265 && s >= 0.04) cool++;
  }
  return { wcRatio: +(warm / Math.max(cool, 1)).toFixed(3), pureBlackPct: +(black / n * 100).toFixed(4) };
}

const S = await serve();
const b = await browser();
const base = `http://127.0.0.1:${S.port}`;
const demoRel = rel(path.join(V1_TRIAL, 'demo/index.html'));

async function openPage(vp, qs) {
  const ctx = await b.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const glbReqs = [], errs = [];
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
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (_) {}
  });
  await page.goto(`${base}${demoRel}${qs}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.__v1Handle), null, { timeout: 15000 });
  await page.waitForTimeout(250);
  return { ctx, page, glbReqs, errs };
}

const report = { gate: 'v1_comparison_and_e2e', date: new Date().toISOString(), static: staticAudit(), s0Purity: null, variants: {}, scopes: {}, decision: null, verdict: null };
let fail = report.static.pass ? 0 : 1;

// A. S0 purity before elevation + S0->S3->S4 Esc lifecycle
{
  const { ctx, page, glbReqs, errs } = await openPage({ width: 1280, height: 800 }, '?scope=cross_pool_plus_scene&layout=float_b');
  const s0 = await page.evaluate(() => ({ webgl: window.__webglCalls, cls: +window.__cls.toFixed(6), stage: window.__v1Handle.state.stage }));
  const s0Glb = glbReqs.length;
  // Click elevate -> S3
  await page.click('[data-sv-elevate]');
  await page.waitForFunction(() => window.__v1Handle.state.stage === 's3' && window.__v1Handle.state.activeWebGL === 1, null, { timeout: 15000 });
  await page.waitForTimeout(350);
  const s3 = await page.evaluate(() => ({ activeWebGL: window.__v1Handle.state.activeWebGL, stage: window.__v1Handle.state.stage, glbLoaded: window.__v1Handle.state.autoFitReports.filter(Boolean).length }));
  // Esc -> S4 -> S0
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__v1Handle.state.stage === 's0' && window.__v1Handle.state.activeWebGL === 0, null, { timeout: 5000 });
  const s4 = await page.evaluate(() => ({ stage: window.__v1Handle.state.stage, activeWebGL: window.__v1Handle.state.activeWebGL, focusedBack: document.activeElement?.hasAttribute('data-sv-elevate') }));
  const pass = s0.webgl === 0 && s0Glb === 0 && s0.cls === 0 && s3.activeWebGL === 1 && s3.glbLoaded === 5 && s4.stage === 's0' && s4.activeWebGL === 0 && s4.focusedBack && errs.length === 0;
  if (!pass) fail++;
  report.s0Purity = { s0: { ...s0, glb: s0Glb }, s3, s4, errs, pass };
  console.log('S0->S3->S4', JSON.stringify(report.s0Purity));
  await ctx.close();
}

// B. Float-A vs Float-B same-camera comparison at Desktop 1280x800 & Mobile 375x812
const FIXED_BAYS = 'P1-01,P1-02,P1-03,P4-01,P5-02R,';
for (const layout of ['float_a', 'float_b']) {
  report.variants[layout] = {};
  for (const [vpName, vp] of [['desktop', { width: 1280, height: 800 }], ['mobile', { width: 375, height: 812 }]]) {
    const { ctx, page, errs } = await openPage(vp, `?scope=cross_pool_plus_scene&layout=${layout}&bays=${FIXED_BAYS}&elevate=1`);
    await page.waitForFunction(() => window.__v1Handle.state.stage === 's3' && window.__v1Handle.state.autoFitReports.filter(Boolean).length === 5, null, { timeout: 15000 });
    await page.waitForTimeout(350);

    const shotPath = path.join(EVID, `v1_${layout}_${vpName}.png`);
    await page.screenshot({ path: shotPath });
    const optical = await imageOptical(shotPath);

    const metrics = await page.evaluate(() => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const frame = document.querySelector('[data-sv-3d-frame]').getBoundingClientRect();
      const stageCol = document.querySelector('[data-sv-stage-col]').getBoundingClientRect();
      const panel = document.querySelector('[data-sv-float-panel]').getBoundingClientRect();
      const panelMain = document.querySelector('.sv-vf-panel-main');
      const pmRect = panelMain.getBoundingClientRect();
      const grid = document.querySelector('[data-sv-sku-grid]');
      const gRect = grid.getBoundingClientRect();
      const clipL = Math.max(gRect.left, pmRect.left), clipR = Math.min(gRect.right, pmRect.right);
      const clipT = Math.max(gRect.top, pmRect.top), clipB = Math.min(gRect.bottom, pmRect.bottom);
      const cards = [...document.querySelectorAll('[data-sv-sku-pick]')];
      const visibleCards = cards.filter((c) => {
        const r = c.getBoundingClientRect();
        return r.left >= clipL - 2 && r.right <= clipR + 2 && r.top >= clipT - 2 && r.bottom <= clipB + 2;
      }).length;
      const bay3 = document.querySelector('[data-sv-bay-pill="2"]').getBoundingClientRect();
      const sku0 = cards[0].getBoundingClientRect();
      const cta = document.querySelector('[data-sv-add-bundle]');
      const ctaR = cta.getBoundingClientRect();
      const dist = (a, b) => Math.hypot((a.left + a.width / 2) - (b.left + b.width / 2), (a.top + a.height / 2) - (b.top + b.height / 2));
      const z1NoMotionEls = [...document.querySelectorAll('[data-sv-z1-no-motion="true"]')];
      const z1ZeroMotion = z1NoMotionEls.every((el) => {
        const cs = getComputedStyle(el);
        return cs.transitionDuration === '0s' && (cs.animationName === 'none' || cs.animationDuration === '0s');
      });
      const bayPills = [...document.querySelectorAll('[data-sv-bay-pill]')];
      const minBayTouch = Math.min(...bayPills.map((b) => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height)));
      return {
        viewport: [vw, vh],
        scrollWidth: document.documentElement.scrollWidth,
        stage3dPx: [Math.round(frame.width), Math.round(frame.height)],
        stage3dAreaPct: +((frame.width * frame.height) / (vw * vh) * 100).toFixed(1),
        stageColHeightVh: +(stageCol.height / vh * 100).toFixed(1),
        panelHeightVh: +(panel.height / vh * 100).toFixed(1),
        visibleSkuCardsNoScroll: visibleCards,
        pickerRequiresHorizontalScroll: grid.scrollWidth > grid.clientWidth + 2,
        pointerTravelPx: Math.round(dist(bay3, sku0) + dist(sku0, ctaR)),
        z1CtaAboveFold: ctaR.bottom <= vh + 1 && ctaR.top >= 0,
        z1ZeroMotion,
        slotTruthListCount: document.querySelectorAll('[data-sv-slot-ssot="1"]').length,
        minBayTouchPx: +minBayTouch.toFixed(1),
        activeWebGL: window.__v1Handle.state.activeWebGL,
        llmCallsCount: window.__v1Handle.state.llmCallsCount,
        allFitsEnvelope: window.__v1Handle.state.autoFitReports.filter(Boolean).every((r) => r.fitsEnvelope && r.finalMinYMm === 0),
        brandProtectedCount: document.querySelectorAll('[translate="no"].notranslate').length,
      };
    });

    // On mobile, also test magnetic drawer detent toggle (62vh -> 76vh)
    let mobileDetentOk = true;
    if (vpName === 'mobile') {
      await page.click('[data-sv-sheet-toggle]');
      await page.waitForTimeout(100);
      const expH = await page.evaluate(() => +(document.querySelector('[data-sv-float-panel]').getBoundingClientRect().height / window.innerHeight * 100).toFixed(1));
      mobileDetentOk = expH >= 74 && expH <= 78;
      metrics.mobileExpandedPanelVh = expH;
    }

    const pass = (
      errs.length === 0 &&
      metrics.scrollWidth === vp.width &&
      metrics.slotTruthListCount === 1 &&
      metrics.activeWebGL === 1 &&
      metrics.z1CtaAboveFold &&
      metrics.z1ZeroMotion &&
      metrics.allFitsEnvelope &&
      metrics.llmCallsCount === 0 &&
      optical.wcRatio >= 2.51 &&
      optical.pureBlackPct === 0 &&
      (vpName === 'desktop' || (Math.abs(metrics.stageColHeightVh - 38) <= 1.5 && Math.abs(metrics.panelHeightVh - 62) <= 1.5 && mobileDetentOk))
    );
    if (!pass) fail++;
    report.variants[layout][vpName] = { ...metrics, ...optical, errs, pass };
    console.log(layout, vpName, JSON.stringify({ areaPct: metrics.stage3dAreaPct, visCards: metrics.visibleSkuCardsNoScroll, hScroll: metrics.pickerRequiresHorizontalScroll, travelPx: metrics.pointerTravelPx, wc: optical.wcRatio, scrollW: metrics.scrollWidth, pass }));
    await ctx.close();
  }
}

// Compose side-by-side Float-A vs Float-B comparison images
for (const [vpName, w, h] of [['desktop', 1280, 800], ['mobile', 375, 812]]) {
  const aImg = await sharp(path.join(EVID, `v1_float_a_${vpName}.png`)).toBuffer();
  const bImg = await sharp(path.join(EVID, `v1_float_b_${vpName}.png`)).toBuffer();
  await sharp({ create: { width: w * 2 + 12, height: h, channels: 3, background: { r: 228, g: 221, b: 208 } } })
    .composite([{ input: aImg, left: 0, top: 0 }, { input: bImg, left: w + 12, top: 0 }])
    .png().toFile(path.join(EVID, `v1_compare_${vpName}_A_vs_B.png`));
}

// C. PermissionScope & Business Compliance E2E
// C1: single_pool (Home) -> 1 pool tab only, lossless parameterised handoff URL
{
  const { ctx, page } = await openPage({ width: 1280, height: 800 }, '?scope=single_pool&layout=float_b&elevate=1');
  await page.waitForFunction(() => window.__v1Handle.state.stage === 's3', null, { timeout: 15000 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(EVID, 'v1_scope_single_pool.png') });
  const r = await page.evaluate(() => ({
    poolTabs: document.querySelectorAll('[data-sv-pool-tab]').length,
    dietHidden: document.querySelector('[data-sv-diet-row]').hidden,
    sceneHidden: document.querySelector('[data-sv-scene-row]').hidden,
    jumpVisible: !document.querySelector('[data-sv-standalone-jump]').hidden,
    handoffUrl: window.__v1Handle.state.handoffUrl,
    slots: window.__v1Handle.state.slots.filter(Boolean).map((s) => s.pool),
  }));
  const pass = r.poolTabs === 1 && r.dietHidden && r.sceneHidden && r.jumpVisible && r.handoffUrl.includes('bays=P1-01') && r.handoffUrl.includes('scope=cross_pool_plus_scene') && r.slots.every((p) => p === 'pool_1');
  if (!pass) fail++;
  report.scopes.single_pool = { ...r, pass };
  console.log('scope single_pool', JSON.stringify(report.scopes.single_pool));
  await ctx.close();
}

// C2: cross_pool_plus_scene -> cross-pool limit <=2 + Scene Hero P4-01 & P5-02R bayAutoMountAdapter + 4 diet pills + 1-tap swap + 48h engrave
{
  const { ctx, page } = await openPage({ width: 1280, height: 800 }, '?scope=cross_pool_plus_scene&layout=float_b&bays=P1-01,P1-02,P1-03,P4-01,P5-02R,&elevate=1');
  await page.waitForFunction(() => window.__v1Handle.state.stage === 's3' && window.__v1Handle.state.autoFitReports.filter(Boolean).length === 5, null, { timeout: 15000 });
  // Try adding a 3rd cross-pool item into Bay 01 (currently primary pool_1) -> must be rejected at 2/2!
  const capRes = await page.evaluate(async () => window.__v1Handle.mountSceneHero('P4-01', 0));
  const nudgeText = await page.textContent('[data-sv-nudge]');
  // Direct Scene mount into Bay 04 (replacing existing cross-pool P4-01 with P5-02R, then back to P4-01) -> bayAutoMountAdapter minY=0
  const fitP5 = await page.evaluate(async () => window.__v1Handle.mountSceneHero('P5-02R', 3));
  const fitP4 = await page.evaluate(async () => window.__v1Handle.mountSceneHero('P4-01', 3));
  // Toggle caffeine-free diet pill (P1-01 coffee conflicts!) -> conflict banner appears -> 1-tap same-pool swap clears conflicts
  await page.click('[data-sv-diet-pill="caffeine-free"]');
  const conflictsBefore = await page.evaluate(() => window.__v1Handle.state.conflicts.length);
  await page.click('[data-sv-swap-conflicts]');
  await page.waitForTimeout(200);
  const conflictsAfter = await page.evaluate(() => window.__v1Handle.state.conflicts.length);
  // 48h laser engrave input (Pool 5 present)
  await page.fill('[data-sv-engrave-input]', 'A. CHEN');
  const engrave = await page.evaluate(() => window.__v1Handle.state.engraveText);
  const pass = (
    capRes.ok === false && capRes.reason === 'cross_pool_limit' && /2 \/ 2/.test(nudgeText) &&
    fitP5.ok && fitP5.fit?.fitsEnvelope && fitP5.fit?.finalMinYMm === 0 &&
    fitP4.ok && fitP4.fit?.fitsEnvelope && fitP4.fit?.finalMinYMm === 0 &&
    conflictsBefore >= 1 && conflictsAfter === 0 && engrave === 'A. CHEN'
  );
  if (!pass) fail++;
  report.scopes.cross_pool_plus_scene = { capRes, fitP5: fitP5.fit, fitP4: fitP4.fit, conflictsBefore, conflictsAfter, engrave, pass };
  console.log('scope cross_pool_plus_scene', JSON.stringify({ capBlocked: !capRes.ok, fitP4Ok: fitP4.fit?.fitsEnvelope, fitP5Ok: fitP5.fit?.fitsEnvelope, conflictsBefore, conflictsAfter, engrave, pass }));
  await ctx.close();
}

// C3: ms_embedded (inline, non-modal, read-only, llmCallsCount === 0)
{
  const { ctx, page } = await openPage({ width: 1280, height: 800 }, '?scope=ms_embedded&layout=float_b');
  await page.waitForFunction(() => window.__v1Handle.state.stage === 's3', null, { timeout: 15000 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(EVID, 'v1_scope_ms_embedded.png') });
  const r = await page.evaluate(() => ({
    ariaModal: document.querySelector('.sv-vf-float').getAttribute('aria-modal'),
    positionCss: getComputedStyle(document.querySelector('.sv-vf-float')).position,
    addHidden: document.querySelector('[data-sv-add-bundle]').hidden,
    skuHidden: document.querySelector('[data-sv-sku-grid]').hidden,
    llmCallsCount: window.__v1Handle.state.llmCallsCount,
    activeWebGL: window.__v1Handle.state.activeWebGL,
  }));
  const pass = r.ariaModal === 'false' && r.positionCss === 'relative' && r.addHidden && r.skuHidden && r.llmCallsCount === 0 && r.activeWebGL === 1;
  if (!pass) fail++;
  report.scopes.ms_embedded = { ...r, pass };
  console.log('scope ms_embedded', JSON.stringify(report.scopes.ms_embedded));
  await ctx.close();
}

// C4: Compliance edges — /en-ca/ isolation, warm P3-03->P3-06, empty Handle safe preview dim
{
  const { ctx, page } = await openPage({ width: 1280, height: 800 }, '?scope=cross_pool_plus_scene&layout=float_b&market=en-ca&emptyHandle=1&elevate=1');
  await page.waitForFunction(() => window.__v1Handle.state.stage === 's3', null, { timeout: 15000 });
  const ca = await page.evaluate(() => ({
    market: window.__v1Handle.state.market,
    pools: [...document.querySelectorAll('[data-sv-pool-tab]')].map((el) => el.getAttribute('data-sv-pool-tab')),
    slotPools: window.__v1Handle.state.slots.filter(Boolean).map((s) => s.pool),
    ctaDisabled: document.querySelector('[data-sv-add-bundle]').disabled,
  }));
  await ctx.close();

  const w = await openPage({ width: 1280, height: 800 }, '?scope=cross_pool_plus_scene&layout=float_b&season=warm&bays=P1-01,P1-02,P3-03,P4-01,P5-01,&elevate=1');
  await w.page.waitForFunction(() => window.__v1Handle.state.stage === 's3', null, { timeout: 15000 });
  const warm = await w.page.evaluate(() => ({ season: window.__v1Handle.state.season, bay3: window.__v1Handle.state.slots[2] }));
  await w.ctx.close();

  const pass = ca.market === 'ca' && JSON.stringify(ca.pools) === JSON.stringify(['pool_4', 'pool_5']) &&
    ca.slotPools.every((p) => p === 'pool_4' || p === 'pool_5') && ca.ctaDisabled === true &&
    warm.season === 'warm' && warm.bay3?.skuId === 'P3-06' && warm.bay3?.swappedFromSku === 'P3-03';
  if (!pass) fail++;
  report.scopes.compliance = { ca, warm, pass };
  console.log('compliance', JSON.stringify(report.scopes.compliance));
}

// D. Quantified decision between Float-A and Float-B
const aD = report.variants.float_a.desktop;
const bD = report.variants.float_b.desktop;
let scoreA = 0, scoreB = 0;
if (aD.stage3dAreaPct > bD.stage3dAreaPct) scoreA++; else scoreB++;
if (aD.visibleSkuCardsNoScroll > bD.visibleSkuCardsNoScroll) scoreA += 2; else scoreB += 2;
if (!aD.pickerRequiresHorizontalScroll && bD.pickerRequiresHorizontalScroll) scoreA += 2;
else if (!bD.pickerRequiresHorizontalScroll && aD.pickerRequiresHorizontalScroll) scoreB += 2;
if (aD.pointerTravelPx < bD.pointerTravelPx) scoreA++; else scoreB++;
if (aD.wcRatio >= bD.wcRatio) scoreA++; else scoreB++;
const winner = scoreB >= scoreA ? 'float_b' : 'float_a';
report.decision = {
  winner,
  loserSwitchableViaParam: winner === 'float_b' ? 'float_a' : 'float_b',
  scorecard: { float_a: scoreA, float_b: scoreB },
  summary: `Selected ${winner} as P2 default based on measured desktop ergonomics (3D stage area ${bD.stage3dAreaPct}% vs ${aD.stage3dAreaPct}%, visible SKU cards ${bD.visibleSkuCardsNoScroll} vs ${aD.visibleSkuCardsNoScroll}, horizontal scroll ${bD.pickerRequiresHorizontalScroll} vs ${aD.pickerRequiresHorizontalScroll}, pointer travel ${bD.pointerTravelPx}px vs ${aD.pointerTravelPx}px); loser remains live-switchable via layoutVariant parameter for L4 user override.`,
};

await b.close(); S.close();
report.verdict = fail ? `FAIL (${fail})` : 'PASS';
fs.writeFileSync(path.join(GATES, 'v1_comparison_report.json'), JSON.stringify(report, null, 2) + '\n');
console.log('V1 verdict:', report.verdict, 'Winner:', winner);
process.exit(fail ? 1 : 0);
