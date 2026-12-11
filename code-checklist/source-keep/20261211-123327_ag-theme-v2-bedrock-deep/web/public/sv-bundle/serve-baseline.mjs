#!/usr/bin/env node
/**
 * Local zero-dependency static server for Bundle Series B (L3r2-B · L5@v03) P3 baseline runtime.
 * Usage: node web/public/sv-bundle/serve-baseline.mjs [--port 4173]
 * Strictly binds 127.0.0.1 (localhost only, 0 external network traffic, Protocol 24 T01 compliant).
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 && args[portIdx + 1] ? Number(args[portIdx + 1]) : Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  let cleanRel = urlPath === '/' ? 'web/public/sv-bundle/bundle-l5v03-baseline.html' : urlPath.replace(/^\/+/, '');
  // Local R2-key aliases for 100% offline Codex P3 runs (0 external CDN)
  const coldMatch = /^product\/[^/]+\/(SV_MPROTO_[^/]+_cold_p2\.webp)$/i.exec(cleanRel);
  if (coldMatch) cleanRel = 'assets/3d/products/bundle_B_mproto/cold/' + coldMatch[1];
  const glbMatch = /^product\/[^/]+\/(SV_MPROTO_[^/]+\.glb)$/i.exec(cleanRel);
  if (glbMatch) cleanRel = 'assets/3d/products/bundle_B_mproto/' + glbMatch[1];
  const fullPath = path.resolve(REPO_ROOT, cleanRel);
  if (!fullPath.startsWith(REPO_ROOT + path.sep) && fullPath !== REPO_ROOT) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found: ' + urlPath);
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${PORT}/web/public/sv-bundle/bundle-l5v03-baseline.html`;
  process.stdout.write(`BUNDLE_L5V03_BASELINE_URL=${url}\n`);
});
