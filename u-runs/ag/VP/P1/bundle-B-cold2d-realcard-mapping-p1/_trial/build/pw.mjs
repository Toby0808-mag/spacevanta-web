// Shared headless-Chrome helpers for the P1/V1/P2 trial gates (static server + playwright-core + esbuild).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import * as esbuild from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(here, '../../../../../../..');
export const CACHE = path.join(here, '.cache');

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

/** Static server rooted at the repo. `faults` lets gates inject latency / errors per URL substring. */
export function serve(port = 0, faults = {}) {
  const log = [];
  const srv = http.createServer(async (req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    log.push({ t: Date.now(), url: req.url });
    for (const [needle, f] of Object.entries(faults)) {
      if (req.url.includes(needle)) {
        if (f.delayMs) await new Promise((r) => setTimeout(r, f.delayMs));
        if (f.status) { res.writeHead(f.status); return res.end(f.body || ''); }
        if (f.hang) return; // never answer
        if (f.corrupt) { res.writeHead(200, { 'content-type': 'model/gltf-binary' }); return res.end(Buffer.from('glTF-corrupt')); }
      }
    }
    const p = path.join(REPO, u);
    if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise((ok) => srv.listen(port, '127.0.0.1', () => ok({ srv, port: srv.address().port, log, close: () => srv.close() })));
}

export async function bundle(entry, outName, opts = {}) {
  fs.mkdirSync(CACHE, { recursive: true });
  const outfile = path.join(CACHE, outName);
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'iife', outfile, minify: false, logLevel: 'error',
    nodePaths: [path.join(here, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' }, jsx: 'automatic', ...opts });
  return '/' + path.relative(REPO, outfile);
}

export async function browser(extra = []) {
  return chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', ...extra] });
}

export function rel(p) { return '/' + path.relative(REPO, p); }
export const TRIAL = path.resolve(here, '..');
