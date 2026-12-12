import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const base = process.argv[2] || 'fb8cad73df4dcf46b24fc063b693d746854c1163';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const template = 'web/public/sv-templates/sv-tpl-order-tracking';
const section = 'web/sections/sv-page-order-tracking-v2.html';
const manifest = 'web/templates/page.order-tracking.json';
const preview = 'verify/ag/order-tracking-v2/';
const webFiles = new Set([section, manifest, template + '.css', template + '.js', template + '-adapter.js']);
const locks = [
  ':(glob)checkout*', ':(glob)checkout*/**', ':(glob)**/checkout*', ':(glob)**/checkout*/**',
  'workers/', 'contracts/', 'protected-data.json', 'tools/TOOL_POLICY.json', '.gitignore',
  ':(glob)**/sv-fx-source-core.js', ':(glob)**/fx/REGISTRY.json',
  ':(glob)**/sv-tpl-runtime.js', ':(glob)**/sv-customer-help.js', ':(glob)**/sv-eco-store.js',
];
assert.equal(process.env.STRICT_HEX, '1', 'Run with STRICT_HEX=1');
assert.equal(git('branch', '--show-current').trim(), 'ag/ext-order-tracking-v2');
assert.equal(Buffer.byteLength(git('diff', '--binary', base, '--', ...locks)), 0);
const changes = git('diff', '--name-status', '--no-renames', base).trim().split('\n').filter(Boolean);
const paths = [];
for (const line of changes) {
  const [status, path] = line.split('\t');
  assert.equal(status, 'A', path + ' must be a new file');
  assert.ok(webFiles.has(path) || path.startsWith(preview), path);
  paths.push(path);
}
for (const path of webFiles) assert.ok(paths.includes(path), path);
const untracked = git('ls-files', '--others', '--exclude-standard').trim();
assert.equal(untracked, '', 'Review unexpected untracked files');
const css = readFileSync(template + '.css', 'utf8');
const previewCss = readFileSync(preview + 'preview.css', 'utf8');
for (const stylesheet of [css, previewCss]) {
  assert.doesNotMatch(stylesheet, /#[\da-f]{3,8}\b|!\s*important\b/i);
  const code = stylesheet.replace(/\/\*[\s\S]*?\*\//g, '').trim();
  const open = code.match(/^@layer sv\.template\s*\{/);
  assert.ok(open);
  let depth = 1;
  for (let i = open[0].length; i < code.length; i++) {
    if (code[i] === '{') depth++;
    if (code[i] === '}') depth--;
    if (depth === 0) assert.equal(i, code.length - 1);
  }
  assert.equal(depth, 0);
}
assert.doesNotMatch(readFileSync(section, 'utf8'), /#[\da-f]{3,8}\b|!\s*important\b/i);
for (const file of webFiles) assert.doesNotMatch(readFileSync(file, 'utf8'), /\/admin\/tracking\/|x-sv-admin/i);
const settings = JSON.parse(readFileSync(manifest, 'utf8')).sections.order_tracking_v2.settings;
assert.deepEqual(settings, { sv_endpoint_mto_status: '' });
console.log(JSON.stringify({
  base, strictHex: true, bareHex: 0, important: 0, cssLayer: 'sv.template',
  hardLocks: 10, ecoStoreDiffBytes: 0, hardLockDiffBytes: 0, existingFilesChanged: 0,
  additions: paths,
}, null, 2));
