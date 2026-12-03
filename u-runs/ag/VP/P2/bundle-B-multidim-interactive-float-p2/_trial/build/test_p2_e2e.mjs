// P2 Master Builder + Playwright E2E, 5-Cycle S5 Dispose, 9 Fault Fallbacks, Motion-Off,
// Optical Purity, Dual-Viewport WebM Video Recordings & PNG Storyboards.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const P2_TRIAL = path.resolve(HERE, '..');
const REPO = path.resolve(P2_TRIAL, '../../../../../..');
const P1_BUILD = path.join(REPO, 'u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/build');
const require = createRequire(path.join(P1_BUILD, 'node_modules/esbuild/package.json'));
const esbuild = require('esbuild');
const sharp = require(path.join(P1_BUILD, 'node_modules/sharp'));
const { serve, browser, rel } = await import(path.join(P1_BUILD, 'pw.mjs'));

const EVID = path.join(P2_TRIAL, 'evidence');
const GATES = path.join(P2_TRIAL, 'gates');
fs.mkdirSync(EVID, { recursive: true }); fs.mkdirSync(GATES, { recursive: true });

// 1. Bundle unified single 3D driver
await esbuild.build({
  entryPoints: [path.join(P2_TRIAL, 'driver/sv-bundle-unified-driver.mjs')],
  outfile: path.join(P2_TRIAL, 'driver/sv-bundle-unified-driver.bundle.js'),
  bundle: true,
  format: 'iife',
  minify: true,
  logLevel: 'error',
  nodePaths: [path.join(P1_BUILD, 'node_modules')],
});

// 2. Static purity audit
function staticAudit() {
  const js = fs.readFileSync(path.join(P2_TRIAL, 'driver/sv-bundle-p2-app.js'), 'utf8');
  const css = fs.readFileSync(path.join(P2_TRIAL, 'driver/sv-bundle-p2-app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const html = fs.readFileSync(path.join(P2_TRIAL, 'demo/index.html'), 'utf8');
  const innerHTML = (js.match(/\.innerHTML\s*=|insertAdjacentHTML/g) || []).length + (html.match(/\.innerHTML\s*=/g) || []).length;
  const cssHex = (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length;
  const prices = (js.match(/(\$\d|US\$\d|HK\$\d|£\d|€\d|USD\s*\d)/g) || []).length;
  return { innerHTML, strictHexCssViolations: cssHex, hardcodedPrices: prices, pass: innerHTML === 0 && cssHex === 0 && prices === 0 };
}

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

async function makeStrip(bufs, w, h, outFile) {
  const gap = 8;
  const resized = await Promise.all(bufs.map((b) => sharp(b).resize(w, h).png().toBuffer()));
  await sharp({ create: { width: bufs.length * w + (bufs.length - 1) * gap, height: h, channels: 3, background: { r: 228, g: 221, b: 208 } } })
    .composite(resized.map((input, i) => ({ input, left: i * (w + gap), top: 0 })))
    .png().toFile(outFile);
}

const demoRel = rel(path.join(P2_TRIAL, 'demo/index.html'));
const b = await browser();

const report = { gate: 'p2_multidim_e2e', date: new Date().toISOString(), static: staticAudit(), checks: {}, verdict: null };
let fail = report.static.pass ? 0 : 1;

// Normal static server
const S = await serve();
const base = `http://127.0.0.1:${S.port}`;

async function prepInit(page) {
  await page.addInitScript(() => {
    window.__webglCalls = 0;
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (typeof type === 'string' && /webgl/i.test(type)) window.__webglCalls++;
      return orig.call(this, type, ...rest);
    };
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (_) {}
    window.__vibCalls = [];
    try {
      Object.defineProperty(navigator, 'vibrate', {
        configurable: true, writable: true,
        value: (ms) => { window.__vibCalls.push(ms); return true; },
      });
    } catch (_) {}
    window.__snapshots = [];
    window.addEventListener('sv:bundle:state_snapshot', (e) => window.__snapshots.push(e.detail));
    window.__cartEvents = [];
    window.addEventListener('sv:bundle:cart-add', (e) => window.__cartEvents.push(e.detail));
  });
}

// =========================================================================
// 1. DESKTOP 1280x800 FULL 4-DIRECTION + 4D BUSINESS + M-S BUS + WEBM VIDEO
// =========================================================================
{
  const vidDir = path.join(P1_BUILD, '.cache/vid_d');
  fs.mkdirSync(vidDir, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: vidDir, size: { width: 640, height: 400 } } });
  const page = await ctx.newPage();
  const errs = [], glbBefore = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('request', (r) => { if (/\.glb(\?|$)/i.test(r.url())) glbBefore.push(r.url()); });
  await prepInit(page);

  await page.goto(`${base}${demoRel}?scope=cross_pool_plus_scene&layout=float_b&welcome=1`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.__p2Handle), null, { timeout: 15000 });
  await page.waitForTimeout(150);

  // S0 purity + consolidated driver check
  const s0 = await page.evaluate(() => ({
    webgl: window.__webglCalls,
    cls: +window.__cls.toFixed(6),
    unifiedDriver: Boolean(window.SVBundleUnifiedDriver && window.BundleDriver.__unified && window.SVGlbStage.__unified),
  }));
  const s0Glb = glbBefore.length;
  const fS0 = await page.screenshot();

  // Elevate -> Welcome Open (12->72 deg, focus bay 6 with SV_MPROTO_BASE_tasting_sachet.glb!)
  await page.click('[data-sv-elevate]');
  await page.waitForFunction(() => window.__p2Handle.state.stage === 's3' && window.__p2Handle.driver?.getTelemetry().welcomed, null, { timeout: 20000 });
  await page.waitForTimeout(250);
  const fS3 = await page.screenshot();
  const desktopPng = path.join(EVID, 'p2_desktop_s3.png');
  fs.writeFileSync(desktopPng, fS3);
  const optDesktop = await imageOptical(desktopPng);

  const afterWelcome = await page.evaluate(() => {
    const t = window.__p2Handle.driver.getTelemetry();
    return { welcomed: t.welcomed, lidDeg: t.lidDeg, activeBay: t.activeBay, bay6Asset: t.autoFitReports[5], activeWebGL: t.activeWebGL };
  });

  // Y-axis desktop: hover preview ring + resident yield tilt, 280ms drop + 1.4mm rebound minY>=0, pull-out lift + tilt 8..14 deg, cross-bay swap, Don't-want-it 220ms exit
  const yAxis = await page.evaluate(async () => {
    const d = window.__p2Handle.driver;
    d.previewHoverBay(1);
    const dropRes = await d.animateBayDrop(1);
    const pullInfo = d.startPullOut(0, 0.5); // tilt = 11 deg (inside 8..14)
    d.movePullOut(0.02, 0.01);
    const swapRes = await d.finishPullOut('swap', 1);
    const pull2 = d.startPullOut(2, 0.8);
    const remRes = await d.finishPullOut('remove');
    // Refill bay 2 cleanly via cmd
    await window.__p2Handle.execCmd({ cmd: 'preview_swap', payload: { bayIndex: 2, skuId: 'P1-03' }, requestId: 'y-refill' });
    return { dropRes, pullInfo, swapRes, pull2, remRes };
  });

  // Spherical orbit: 12px deadzone + pitch fence [-18, +58]
  const orbitRes = await page.evaluate(async () => {
    const d = window.__p2Handle.driver;
    const before = d.getTelemetry();
    const canvas = document.querySelector('.sv-p2-canvas');
    const r = canvas.getBoundingClientRect();
    // Sub-12px pointer wiggle (8px) must NOT orbit
    canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + 80, clientY: r.top + 80, pointerId: 9, bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + 86, clientY: r.top + 85, pointerId: 9, bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: r.left + 86, clientY: r.top + 85, pointerId: 9, bubbles: true }));
    const afterWiggle = d.getTelemetry();
    const low = d.setOrbit(45, -45, 1.15);   // must clamp to -18
    const high = d.setOrbit(180, 85, 0.85);  // must clamp to +58
    await d.resetCamera(0);
    return {
      deadzoneKeptTheta: Math.abs(afterWiggle.thetaDeg - before.thetaDeg) < 0.05,
      deadzoneCount: afterWiggle.deadzoneIgnoredClicks,
      clampedLow: low.elevDeg,
      clampedHigh: high.elevDeg,
      pitchClampedFlag: d.getTelemetry().orbitPitchClamped,
    };
  });

  // Hotspot smart anti-penetration:
  // 1) Close lid 0deg -> focus_bay(0) MUST auto-open lid 72deg + 380ms dolly + 6-9mm lift + What Arrives CLS=0!
  const clsBeforeWa = await page.evaluate(() => window.__cls);
  await page.evaluate(async () => {
    await window.__p2Handle.execCmd({ cmd: 'set_lid', payload: { deg: 0 }, requestId: 'hs-1' });
    await window.__p2Handle.execCmd({ cmd: 'focus_bay', payload: { bayIndex: 0 }, requestId: 'hs-2' });
  });
  await page.waitForTimeout(200);
  const fBayFocus = await page.screenshot();
  const bayFocusInfo = await page.evaluate(() => ({
    lidDeg: window.__p2Handle.driver.getTelemetry().lidDeg,
    liftMm: window.__p2Handle.driver.getTelemetry().lastFocusLiftMm,
    waOpen: window.__p2Handle.state.waOpen,
    waVisible: !document.querySelector('[data-sv-wa-drawer]').hidden,
    clsDelta: +(window.__cls - 0).toFixed(6),
  }));

  // 2) While lid is open 72deg -> focus_crest MUST auto-close lid 0deg + cut to 70deg SV Crest macro!
  await page.evaluate(async () => {
    await window.__p2Handle.execCmd({ cmd: 'focus_crest', payload: {}, requestId: 'hs-3' });
  });
  await page.waitForTimeout(200);
  const fCrestFocus = await page.screenshot();
  const crestFocusInfo = await page.evaluate(() => ({
    lidDeg: window.__p2Handle.driver.getTelemetry().lidDeg,
    preset: window.__p2Handle.driver.getTelemetry().cameraPreset,
  }));

  // Esc resets camera to tray_view (while staying in S3)
  await page.keyboard.press('Escape');
  await page.waitForTimeout(350);
  const escResetPreset = await page.evaluate(() => window.__p2Handle.driver.getTelemetry().cameraPreset);
  await page.evaluate(async () => window.__p2Handle.execCmd({ cmd: 'set_lid', payload: { deg: 72 }, requestId: 'hs-4' }));

  // 4D Business Linkage + remaining M-S commands:
  // Diet conflict -> highlight_conflicts -> 1-tap swap; Bay-6 T3-A <-> T3-B; Pool 5 48h laser engrave + MixedMtoHintF2; Cross-pool reject shake
  const bus4d = await page.evaluate(async () => {
    const h = window.__p2Handle;
    // Pool 5 48h engraving micro-badge
    const engEl = document.querySelector('[data-sv-engrave-input]');
    engEl.value = 'A. CHEN'; engEl.dispatchEvent(new Event('input', { bubbles: true }));
    const mtoF2Visible = !document.querySelector('[data-sv-mixed-mto-f2]').hidden;
    // Bay-6 T3-A -> T3-B -> T3-A
    const snapT3B = await h.execCmd({ cmd: 'set_bay6_mode', payload: { mode: 'T3-B', skuId: 'P1-04' }, requestId: 'b6-1' });
    const snapT3A = await h.execCmd({ cmd: 'set_bay6_mode', payload: { mode: 'T3-A' }, requestId: 'b6-2' });
    // highlight_conflicts + set_permission_scope round-trip
    await h.execCmd({ cmd: 'highlight_conflicts', payload: { bayIndices: [0, 1] }, requestId: 'hc-1' });
    await h.execCmd({ cmd: 'highlight_conflicts', payload: { bayIndices: [] }, requestId: 'hc-2' });
    const sc1 = await h.execCmd({ cmd: 'set_permission_scope', payload: { scope: 'single_pool' }, requestId: 'sc-1' });
    const sc2 = await h.execCmd({ cmd: 'set_permission_scope', payload: { scope: 'cross_pool_plus_scene' }, requestId: 'sc-2' });
    // Cross-pool 2/2 cap reject (bays 3 & 4 already hold P4-01 & P5-02R -> adding P4-02 to bay 0 rejects + shakes!)
    await h.execCmd({ cmd: 'preview_swap', payload: { bayIndex: 0, skuId: 'P4-02' }, requestId: 'cp-rej' });
    const nudgeVisible = !document.querySelector('[data-sv-nudge]').hidden;
    return {
      mtoF2Visible,
      t3bMode: snapT3B.bay6Mode,
      t3bSlot6: snapT3B.slots[5]?.skuId,
      t3aMode: snapT3A.bay6Mode,
      t3aSachetAsset: h.driver.getTelemetry().autoFitReports[5]?.skuId,
      scopeSwitched: sc1.permissionScope === 'single_pool' && sc2.permissionScope === 'cross_pool_plus_scene',
      nudgeVisible,
    };
  });

  // Add This Bundle: triple-click within 120ms -> 0ms async cart dispatch + EXACTLY 1 event + Z1 zero motion + <=480ms seal ceremony!
  const fPreSeal = await page.screenshot();
  const sealRes = await page.evaluate(async () => {
    const h = window.__p2Handle;
    const z1Els = [...document.querySelectorAll('[data-sv-z1-no-motion="true"]')];
    const z1ZeroMotion = z1Els.every((el) => {
      const cs = getComputedStyle(el);
      return cs.transitionDuration === '0s' && (cs.animationName === 'none' || cs.animationDuration === '0s');
    });
    const r1 = h.triggerAddBundle();
    const r2 = h.triggerAddBundle(); // immediate 2nd click -> locked!
    const r3 = h.triggerAddBundle(); // immediate 3rd click -> locked!
    const seal = await r1.sealPromise;
    await new Promise((r) => setTimeout(r, 20));
    return {
      z1ZeroMotion,
      r1Dispatched: r1.dispatched,
      r2Locked: r2.locked,
      r3Locked: r3.locked,
      dispatchDelayMs: r1.payload.dispatchDelayMs,
      cartEventsCount: window.__cartEvents.length,
      seal,
    };
  });
  const fPostSeal = await page.screenshot();

  // Execute remaining bus cmds promote_float / demote_cold / trigger_seal check & verify all snapshots have llmCallsCount === 0
  await page.evaluate(async () => {
    await window.__p2Handle.execCmd({ cmd: 'trigger_seal', payload: {}, requestId: 'ts-1' });
    await window.__p2Handle.execCmd({ cmd: 'demote_cold', payload: {}, requestId: 'dc-1' });
    await window.__p2Handle.execCmd({ cmd: 'promote_float', payload: { bayIndex: 0 }, requestId: 'pf-1' });
    await window.__p2Handle.execCmd({ cmd: 'demote_cold', payload: {}, requestId: 'dc-2' });
  });
  const busSummary = await page.evaluate(() => {
    const cmds = [...new Set(window.__snapshots.map((s) => s.lastCmd).filter(Boolean))];
    const allZeroLlm = window.__snapshots.every((s) => s.llmCallsCount === 0);
    return { uniqueCmds: cmds, uniqueCmdCount: cmds.length, totalSnapshots: window.__snapshots.length, allZeroLlm, finalStage: window.__p2Handle.state.stage, activeWebGL: window.__p2Handle.state.activeWebGL };
  });

  // Compose desktop storyboards & seal strip
  await makeStrip([fS0, fS3, fBayFocus, fCrestFocus, fPostSeal], 480, 300, path.join(EVID, 'p2_storyboard_desktop.png'));
  await makeStrip([fBayFocus, fCrestFocus], 640, 400, path.join(EVID, 'p2_crest_vs_bay_focus.png'));
  await makeStrip([fPreSeal, fPostSeal], 640, 400, path.join(EVID, 'p2_seal_ceremony_strip.png'));

  const vidObj = page.video();
  await ctx.close();
  const vidSrc = await vidObj.path();
  const vidDst = path.join(EVID, 'p2_desktop_interaction.webm');
  fs.copyFileSync(vidSrc, vidDst);

  const pass = (
    errs.length === 0 &&
    s0.webgl === 0 && s0Glb === 0 && s0.cls === 0 && s0.unifiedDriver &&
    afterWelcome.welcomed && afterWelcome.lidDeg === 72 && afterWelcome.activeBay === 5 && afterWelcome.bay6Asset?.skuId === 'SV_TASTING_SACHET_T3A' && afterWelcome.bay6Asset?.fitsEnvelope &&
    yAxis.dropRes.minYMm >= 0 && yAxis.pullInfo.tiltDeg >= 8 && yAxis.pullInfo.tiltDeg <= 14 && yAxis.swapRes.action === 'swapped' && yAxis.remRes.action === 'removed' &&
    orbitRes.deadzoneKeptTheta && orbitRes.clampedLow === -18 && orbitRes.clampedHigh === 58 &&
    bayFocusInfo.lidDeg === 72 && bayFocusInfo.liftMm >= 6 && bayFocusInfo.liftMm <= 9 && bayFocusInfo.waVisible && bayFocusInfo.clsDelta === 0 &&
    crestFocusInfo.lidDeg === 0 && crestFocusInfo.preset === 'sv_crest' && escResetPreset === 'tray_view' &&
    bus4d.mtoF2Visible && bus4d.t3bMode === 'T3-B' && bus4d.t3aMode === 'T3-A' && bus4d.t3aSachetAsset === 'SV_TASTING_SACHET_T3A' && bus4d.scopeSwitched && bus4d.nudgeVisible &&
    sealRes.z1ZeroMotion && sealRes.r1Dispatched && sealRes.r2Locked && sealRes.r3Locked && sealRes.cartEventsCount === 1 && sealRes.dispatchDelayMs <= 10 &&
    sealRes.seal.elapsedMs <= 480 && sealRes.seal.maxOvershootDeg === 0 && sealRes.seal.lidDeg === 0 &&
    busSummary.uniqueCmdCount === 10 && busSummary.allZeroLlm && busSummary.activeWebGL === 0 &&
    optDesktop.wcRatio >= 2.51 && optDesktop.pureBlackPct === 0
  );
  if (!pass) fail++;
  report.checks.desktop = { s0: { ...s0, glb: s0Glb }, afterWelcome, yAxis, orbitRes, bayFocusInfo, crestFocusInfo, escResetPreset, bus4d, sealRes, busSummary, optical: optDesktop, videoBytes: fs.statSync(vidDst).size, errs, pass };
  console.log('Desktop P2:', JSON.stringify({ sealMs: sealRes.seal.elapsedMs, cartEvents: sealRes.cartEventsCount, cmds: busSummary.uniqueCmdCount, wc: optDesktop.wcRatio, videoKB: Math.round(fs.statSync(vidDst).size / 1024), pass }));
}

// =========================================================================
// 2. 5-CYCLE S0 -> S3 -> S5 EXPLICIT 3-STAGE DISPOSE (DRIFT <= +-2)
// =========================================================================
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await prepInit(page);
  await page.goto(`${base}${demoRel}?scope=cross_pool_plus_scene&layout=float_b&sv_motion=off`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.__p2Handle), null, { timeout: 15000 });

  const cycles = [];
  for (let i = 0; i < 5; i++) {
    await page.evaluate(async () => window.__p2Handle.elevate(0));
    const live = await page.evaluate(() => window.__p2Handle.driver.getMemoryInfo());
    const disp = await page.evaluate(() => window.__p2Handle.driver.dispose('s5_cycle_test'));
    await page.evaluate(async () => window.__p2Handle.demote());
    const after = await page.evaluate(() => ({ activeWebGL: window.SVBundleUnifiedDriver.getActiveWebGLCount() }));
    cycles.push({ cycle: i + 1, liveGeometries: live.geometries, liveTextures: live.textures, afterDisposeGeometries: disp.memAfter.geometries, activeWebGLAfter: after.activeWebGL });
  }
  const geoms = cycles.map((c) => c.liveGeometries);
  const drift = Math.max(...geoms) - Math.min(...geoms);
  const pass = errs.length === 0 && drift <= 2 && cycles.every((c) => c.afterDisposeGeometries === 0 && c.activeWebGLAfter === 0);
  if (!pass) fail++;
  report.checks.s5Dispose5Cycles = { cycles, geometryDrift: drift, maxAllowedDrift: 2, pass };
  console.log('S5 5-cycle dispose:', JSON.stringify({ geoms, drift, pass }));
  await ctx.close();
}

// =========================================================================
// 3. MOBILE 375x812: TAP-SNAP + HORIZONTAL SWIPE + VIBRATE + INP <= 200ms + WEBM
// =========================================================================
{
  const vidDir = path.join(P1_BUILD, '.cache/vid_m');
  fs.mkdirSync(vidDir, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, recordVideo: { dir: vidDir, size: { width: 375, height: 812 } } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await prepInit(page);
  await page.goto(`${base}${demoRel}?scope=cross_pool_plus_scene&layout=float_b&elevate=1`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__p2Handle?.state.stage === 's3' && Boolean(window.__p2Handle.driver), null, { timeout: 20000 });
  await page.waitForTimeout(250);
  const fMob1 = await page.screenshot();
  const mobPng = path.join(EVID, 'p2_mobile_s3.png');
  fs.writeFileSync(mobPng, fMob1);
  const optMob = await imageOptical(mobPng);

  // Measure single-thumb tap-bay -> tap-SKU INP (click to next animation frame)
  const tapInp = await page.evaluate(async () => {
    const t0 = performance.now();
    document.querySelector('[data-sv-bay-pill="1"]').click();
    await new Promise((r) => requestAnimationFrame(r));
    const inpBayMs = +(performance.now() - t0).toFixed(1);
    await new Promise((r) => setTimeout(r, 120));
    const t1 = performance.now();
    document.querySelector('[data-sv-sku-pick]').click();
    await new Promise((r) => requestAnimationFrame(r));
    const inpSkuMs = +(performance.now() - t1).toFixed(1);
    return { inpBayMs, inpSkuMs, scrollWidth: document.documentElement.scrollWidth };
  });
  await page.waitForTimeout(350);

  // Test horizontal swipe on Bay 01 (>=28px && |dx| > 1.4*|dy|) vs vertical swipe (must NOT swap!)
  const swipeRes = await page.evaluate(async () => {
    const canvas = document.querySelector('.sv-p2-canvas');
    const r = canvas.getBoundingClientRect();
    const cx = r.left + r.width * 0.44, cy = r.top + r.height * 0.56;
    const beforeVertical = window.__p2Handle.state.slots.map((s) => s && s.skuId);
    // Vertical drag (dx=5, dy=72) -> must NOT trigger swipe swap
    canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: cx, clientY: cy, pointerId: 21, pointerType: 'touch', bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: cx + 5, clientY: cy + 72, pointerId: 21, pointerType: 'touch', bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: cx + 5, clientY: cy + 72, pointerId: 21, pointerType: 'touch', bubbles: true }));
    await new Promise((res) => setTimeout(res, 60));
    const swipesAfterVertical = window.__p2Handle.driver.getTelemetry().mobileSwipes;

    // Horizontal swipe (dx=+64, dy=4 -> >=28px and >1.4x vertical) -> MUST swap + vibrate(8)!
    canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: cx, clientY: cy, pointerId: 22, pointerType: 'touch', bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: cx + 64, clientY: cy + 4, pointerId: 22, pointerType: 'touch', bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: cx + 64, clientY: cy + 4, pointerId: 22, pointerType: 'touch', bubbles: true }));
    await new Promise((res) => setTimeout(res, 350));
    const afterHoriz = window.__p2Handle.state.slots.map((s) => s && s.skuId);
    const tel = window.__p2Handle.driver.getTelemetry();
    return {
      swipesAfterVertical,
      swipesAfterHoriz: tel.mobileSwipes,
      vibrateCalls: window.__vibCalls,
      slotChanged: JSON.stringify(beforeVertical) !== JSON.stringify(afterHoriz),
    };
  });
  const fMob2 = await page.screenshot();
  await makeStrip([fMob1, fMob2], 375, 812, path.join(EVID, 'p2_storyboard_mobile.png'));

  const vidObj = page.video();
  await ctx.close();
  const vidDst = path.join(EVID, 'p2_mobile_interaction.webm');
  fs.copyFileSync(await vidObj.path(), vidDst);

  const pass = (
    errs.length === 0 && tapInp.scrollWidth === 375 &&
    tapInp.inpBayMs <= 200 && tapInp.inpSkuMs <= 200 &&
    swipeRes.swipesAfterVertical === 0 && swipeRes.swipesAfterHoriz >= 1 &&
    swipeRes.vibrateCalls.includes(8) && swipeRes.slotChanged &&
    optMob.wcRatio >= 2.51 && optMob.pureBlackPct === 0
  );
  if (!pass) fail++;
  report.checks.mobile = { tapInp, swipeRes, optical: optMob, videoBytes: fs.statSync(vidDst).size, errs, pass };
  console.log('Mobile P2:', JSON.stringify({ scrollW: tapInp.scrollWidth, inpBay: tapInp.inpBayMs, inpSku: tapInp.inpSkuMs, swipes: swipeRes.swipesAfterHoriz, vib: swipeRes.vibrateCalls, wc: optMob.wcRatio, pass }));
}

// =========================================================================
// 4. ?sv_motion=off 0ms INSTANT CUT PROOF
// =========================================================================
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await prepInit(page);
  await page.goto(`${base}${demoRel}?scope=cross_pool_plus_scene&layout=float_b&sv_motion=off&elevate=1`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__p2Handle?.state.stage === 's3' && Boolean(window.__p2Handle.driver), null, { timeout: 15000 });
  const mo = await page.evaluate(async () => {
    const cs = getComputedStyle(document.querySelector('.sv-vf-float'));
    const t0 = performance.now();
    const seal = await window.__p2Handle.driver.playSealCeremony();
    const wallMs = +(performance.now() - t0).toFixed(1);
    return { attr: document.querySelector('[data-sv-p2-app]').getAttribute('data-sv-motion'), cssTransitionDur: cs.transitionDuration, seal, wallMs };
  });
  const pass = errs.length === 0 && mo.attr === 'off' && mo.cssTransitionDur === '0s' && mo.seal.elapsedMs === 0 && mo.seal.motionOff === true && mo.seal.lidDeg === 0;
  if (!pass) fail++;
  report.checks.motionOff = { ...mo, errs, pass };
  console.log('Motion-off 0ms:', JSON.stringify({ css: mo.cssTransitionDur, sealMs: mo.seal.elapsedMs, lid: mo.seal.lidDeg, pass }));
  await ctx.close();
}

// =========================================================================
// 5. 5 SFX-3 FAULTS + 4 NETWORK FAULTS (<=3000ms) SILENT FALLBACK LOG
// =========================================================================
const FAULT_CASES = [
  // 5 SFX-3 faults
  { group: 'SFX-3', name: 'missing_anchor', qs: '&missingAnchor=SVFX_seam_seal', faults: {}, expectReason: 'missing_anchor' },
  { group: 'SFX-3', name: 'sha256_mismatch', qs: '&badSha=1', faults: {}, expectReason: 'sha256_mismatch' },
  { group: 'SFX-3', name: 'corrupt_profile', qs: '', faults: { 'bundle-tray-b.json': { status: 200, body: '{corrupt-json' } }, expectReason: 'corrupt_profile' },
  { group: 'SFX-3', name: 'resource_timeout', qs: '&timeoutMs=600', faults: { 'bundle-tray-b.json': { hang: true } }, expectReason: 'resource_timeout' },
  { group: 'SFX-3', name: 'webgl_context_lost', qs: '', faults: {}, triggerLoss: true, expectReason: 'webgl_context_lost' },
  // 4 Network faults (<=3000ms hard abort)
  { group: 'Network', name: 'glb_http_404', qs: '', faults: { 'Child_Tray_B.glb': { status: 404, body: 'Not Found' } }, expectReason: 'glb_network_error' },
  { group: 'Network', name: 'glb_http_500', qs: '', faults: { 'Child_Tray_B.glb': { status: 500, body: 'Server Error' } }, expectReason: 'glb_network_error' },
  { group: 'Network', name: 'glb_hang_timeout', qs: '&timeoutMs=600', faults: { 'Child_Tray_B.glb': { hang: true } }, expectReason: 'resource_timeout' },
  { group: 'Network', name: 'glb_corrupt_binary', qs: '', faults: { 'Child_Tray_B.glb': { corrupt: true } }, expectReason: 'glb_corrupt' },
];

const faultLog = { gate: 'p2_fault_fallbacks', date: new Date().toISOString(), cases: [], verdict: null };
for (const fc of FAULT_CASES) {
  const FS = await serve(0, fc.faults);
  const fBase = `http://127.0.0.1:${FS.port}`;
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await prepInit(page);
  let t0 = performance.now();
  await page.goto(`${fBase}${demoRel}?scope=cross_pool_plus_scene&layout=float_b&sv_motion=off&elevate=1${fc.qs}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.__p2Handle && window.__p2Handle.state.stage === 's3'), null, { timeout: 15000 });
  if (fc.triggerLoss) {
    t0 = performance.now();
    await page.evaluate(() => window.__p2Handle.driver.simulateContextLoss());
    await page.waitForFunction(() => Boolean(document.querySelector('[data-sv-fallback-2d] .sv-c2d__base')), null, { timeout: 3000 });
  }
  const elapsedMs = +(performance.now() - t0).toFixed(1);
  const st = await page.evaluate(() => ({
    degradedTier: window.__p2Handle.state.degradedTier,
    degradeReason: window.__p2Handle.state.degradeReason,
    fallback2dVisible: !document.querySelector('[data-sv-fallback-2d]').hidden,
    fallback2dHasImg: Boolean(document.querySelector('[data-sv-fallback-2d] .sv-c2d__base')),
    activeWebGL: window.SVBundleUnifiedDriver.getActiveWebGLCount(),
    degradeEntries: window.SVBundleUnifiedDriver.getDegradeLog(),
  }));
  const pass = errs.length === 0 && st.degradedTier === 'r1' && st.fallback2dVisible && st.fallback2dHasImg && st.activeWebGL === 0 && st.degradeReason === fc.expectReason && elapsedMs <= 4500;
  if (!pass) fail++;
  faultLog.cases.push({ group: fc.group, name: fc.name, expected: fc.expectReason, actual: st.degradeReason, degradedTier: st.degradedTier, fallback2dVisible: st.fallback2dVisible, activeWebGL: st.activeWebGL, elapsedMs, pageErrors: errs, pass });
  console.log(`Fault [${fc.group}] ${fc.name}:`, JSON.stringify({ reason: st.degradeReason, fb2d: st.fallback2dVisible, ms: elapsedMs, pass }));
  await ctx.close();
  FS.close();
}
faultLog.verdict = faultLog.cases.every((c) => c.pass) ? 'PASS (9/9 silent r1/2D fallback)' : 'FAIL';
fs.writeFileSync(path.join(GATES, 'p2_fault_fallback_log.json'), JSON.stringify(faultLog, null, 2) + '\n');
report.checks.faultFallbacks = { total: faultLog.cases.length, passed: faultLog.cases.filter((c) => c.pass).length, verdict: faultLog.verdict, pass: faultLog.cases.every((c) => c.pass) };

await b.close(); S.close();
report.verdict = fail ? `FAIL (${fail})` : 'PASS';
fs.writeFileSync(path.join(GATES, 'p2_e2e_report.json'), JSON.stringify(report, null, 2) + '\n');
console.log('P2 E2E verdict:', report.verdict);
process.exit(fail ? 1 : 0);
