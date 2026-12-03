// Gate B · official Khronos glTF-Validator (npm gltf-validator) — writes gates/gate_b_validator.json
import fs from 'node:fs';
import path from 'node:path';
import validator from 'gltf-validator';

const files = process.argv.slice(2);
const out = { tool: 'gltf-validator', validatorVersion: validator.version(), results: [] };
let bad = 0;
for (const f of files) {
  const bytes = new Uint8Array(fs.readFileSync(f));
  const r = await validator.validateBytes(bytes, { uri: path.basename(f), maxIssues: 500 });
  const { numErrors, numWarnings, numInfos, numHints } = r.issues;
  out.results.push({
    file: path.basename(f), numErrors, numWarnings, numInfos, numHints,
    messages: r.issues.messages.map((m) => ({ code: m.code, severity: m.severity, pointer: m.pointer, message: m.message })).slice(0, 40),
    info: { version: r.info.version, generator: r.info.generator, extensionsUsed: r.info.extensionsUsed, extensionsRequired: r.info.extensionsRequired || [],
      totalTriangleCount: r.info.totalTriangleCount, totalVertexCount: r.info.totalVertexCount, materialCount: r.info.materialCount,
      drawCallCount: r.info.drawCallCount, hasTextures: r.info.hasTextures, animationCount: r.info.animationCount },
  });
  if (numErrors || numWarnings) bad++;
  console.log(`${path.basename(f)}: errors=${numErrors} warnings=${numWarnings} infos=${numInfos} hints=${numHints} tris=${r.info.totalTriangleCount}`);
}
out.verdict = bad ? 'FAIL' : 'PASS (0 Errors / 0 Warnings on every file)';
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 2) + '\n');
process.exit(bad ? 1 : 0);
