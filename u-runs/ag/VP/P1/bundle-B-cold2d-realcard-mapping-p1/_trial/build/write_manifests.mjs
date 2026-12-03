// Writes trial MODEL_MANIFEST.json (per LOD), SHA256SUMS.txt and the trial
// profile copy (bundle-tray-b.json) with refreshed model_sha256 / lod_sha256.
// Usage: node write_manifests.mjs   (run from _trial/build)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TRIAL = path.resolve(HERE, '..');
const REPO = path.resolve(TRIAL, '../../../../../..');
const MODEL = path.join(TRIAL, 'model');
const report = JSON.parse(fs.readFileSync(path.join(MODEL, 'build_report.json'), 'utf8'));

const BUDGET = { lod0: 2621440, lod1: 819200, lod2: 307200 };
const TRI_BUDGET = { lod0: [8000, 15000], lod1: [0, 4000], lod2: [0, 1500] };
const TIER = { lod0: 'r2', lod1: 'r2', lod2: 'r1' };
const DESC = {
  lod0: 'Desktop home float + /pages/bundles shared single source (45deg chamfer, 5-stage anisotropic brushed gunmetal 0.38->0.24, plinth-less origami SV Crest with S-V fracture seam, warm paper liners 01-06 deboss)',
  lod1: 'Mobile (<768px) T2-B baked contact shadow, shadowMap=false',
  lod2: 'r1 fallback tier',
};

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const sums = [];
const lodSha = {};
for (const r of report) {
  const p = path.join(MODEL, r.tag, r.file);
  const h = sha(p);
  const bytes = fs.statSync(p).size;
  if (h !== r.sha256 || bytes !== r.bytes) throw new Error('report drift ' + r.file);
  lodSha[r.tag] = h;
  sums.push(`${h}  ${r.tag}/${r.file}`);
  const id = r.file.replace(/\.glb$/, '');
  const [tmin, tmax] = TRI_BUDGET[r.tag];
  const manifest = {
    _说明: `序列 B L3r2-B · P1 唯一实体源模型 Child_Tray_B ${r.tag.toUpperCase()}（_trial 候选，未入 assets/3d；L4 PASS 前不得替换主干）`,
    protocol: 'docs/protocols/12_模型资产与全局驱动层协议_v1.0.md §1',
    models_base: 'https://assets.spacevanta.com/',
    series: 'B',
    l5: 'L5@v02+ (L3r2-B P1 trial)',
    request: 'requests/VP/P1/bundle-B-cold2d-realcard-mapping-p1.request.md',
    models: [{
      file: r.file,
      id,
      r_tier: TIER[r.tag],
      store: 'R2',
      key: `sv-model/assets/bundle/B/${r.tag}/${r.file}`,
      sha256: h,
      bytes,
      l5_budget_bytes: BUDGET[r.tag],
      triangles: r.triangles,
      triangle_budget: { min: tmin, max: tmax },
      materials: r.materials,
      materials_max: 12,
      bakedDummyMeshes: 0,
      bayClearanceMm: [80.0, 86.0, 28.5],
      safetyMarginMm: 2.0,
      sfxAnchors: ['SVFX_seam_seal', 'HS_SV_CREST', 'HS_BAY_GRID'],
      nonVisualNodes: ['SVFX_ms_dock'],
      animations: 0,
      contactShadow: r.tag === 'lod0' ? 'runtime_shadow_map_T2-A' : 'baked_T2-B',
      description: DESC[r.tag],
      generator: 'u-runs/ag/VP/P1/bundle-B-cold2d-realcard-mapping-p1/_trial/build/build_child_tray_b.mjs (deterministic)',
      in_repo: false,
      status: 'TRIAL_CANDIDATE',
    }],
  };
  fs.writeFileSync(path.join(MODEL, r.tag, 'MODEL_MANIFEST.json'), JSON.stringify(manifest, null, 2) + '\n');
}
fs.writeFileSync(path.join(MODEL, 'SHA256SUMS.txt'), sums.join('\n') + '\n');

// ---- trial profile (copy of live profile with refreshed hashes) ----
const live = JSON.parse(fs.readFileSync(path.join(REPO, 'web/public/sv-driver/fx/model/profiles/bundle-tray-b.json'), 'utf8'));
const prof = structuredClone(live);
prof.l5_version = 'L5@v02+ (L3r2-B P1 trial)';
prof.model_sha256 = lodSha.lod0;
prof.lod_sha256 = { lod0: lodSha.lod0, lod1: lodSha.lod1, lod2: lodSha.lod2 };
prof.optional_anchors = ['SVFX_ms_dock'];
prof.studio_rig.cold_base_color_temp_k = 4000;
prof.studio_rig.camera_frame = {
  preset: 'tray_view', aspect: '16:10', headroom: 0.2, output_aspect: '4:3',
  position: [0.33, 0.30, 0.37], target: [0.0, 0.026, -0.008], fov: 34,
  cold_base_px: { desktop: [1600, 1200], mobile: [800, 600] },
  lid_deg: 72,
};
prof.studio_rig.desktop_shadow.type = 'PCFShadowMap';
prof.studio_rig.desktop_shadow._note = 'three r187 removed PCFSoftShadowMap; PCFShadowMap is the effective type';
prof._trial = {
  previous_model_sha256: live.model_sha256,
  previous_lod_sha256: live.lod_sha256,
  note: 'Trial copy only. Live profile under web/public is untouched until L4 PASS.',
};
fs.mkdirSync(path.join(TRIAL, 'profile'), { recursive: true });
fs.writeFileSync(path.join(TRIAL, 'profile', 'bundle-tray-b.json'), JSON.stringify(prof, null, 2) + '\n');
console.log(JSON.stringify(lodSha, null, 2));
