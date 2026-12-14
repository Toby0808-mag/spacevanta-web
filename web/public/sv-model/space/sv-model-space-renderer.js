const ORBIT_SETTLE_MS = 420;
const ORBIT_DAMPING_PER_SEC = 14;
const SLOT_OMEGA = 14.25;
const SLOT_DAMPING = .88;

// The numeric layouts can cross a Worker boundary unchanged. Time is in ms,
// orbit angles are in degrees and card rotation is in radians.
function stepOrbitInertia(state, elapsed) {
  const seconds = Math.max(0, Math.min(ORBIT_SETTLE_MS, elapsed)) / 1000;
  const damping = state[4] || ORBIT_DAMPING_PER_SEC;
  const travel = -Math.expm1(-damping * seconds) / damping;
  return [state[0] + state[2] * travel, state[1] + state[3] * travel];
}
function stepSlotSpring(state, elapsed) {
  const t = Math.max(0, elapsed);
  if (t <= 80) return state[0] * (1 - (1 - t / 80) ** 3);
  if (t >= 360) return 0;
  const wd = SLOT_OMEGA * Math.sqrt(1 - SLOT_DAMPING ** 2);
  const rate = SLOT_DAMPING * SLOT_OMEGA;
  const residual = seconds => Math.exp(-rate * seconds) *
    (Math.cos(wd * seconds) + rate / wd * Math.sin(wd * seconds));
  const end = residual(.28);
  return state[0] * Math.max(0, (residual((t - 80) / 1000) - end) / (1 - end));
}
function stepCardFlip(state, elapsed) {
  const t = Math.max(0, Math.min(1, elapsed / 340));
  const progress = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  return [state[0] + (state[1] - state[0]) * progress, Math.sin(Math.PI * progress)];
}
function stepCameraFocalBias(state, elapsed) {
  const t = Math.max(0, Math.min(1, elapsed / 320));
  const phase = 7 * t;
  const response = (1 - (1 + phase) * Math.exp(-phase)) / (1 - 8 * Math.exp(-7));
  return [state[0] + (state[2] - state[0]) * response, state[1] + (state[3] - state[1]) * response];
}
function projectAnchorVectors(matrix, point) {
  const [x, y, z] = point;
  const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15];
  return [
    (1 + (matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / w) / 2,
    (1 - (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / w) / 2
  ];
}

function stepCalipersRatchet(state, elapsed) {
  const phase = 66 * Math.max(0,elapsed) / 1000;
  return elapsed >= 160 ? state[1] : state[1] + (state[0]-state[1])*(1+phase)*Math.exp(-phase);
}
function stepLid(spring,now) {
  if (spring.done) return false;
  const t = Math.min(1,Math.max(0,(now-spring.t0)/410));
  spring.value = spring.from + (spring.to-spring.from)*t*t*(3-2*t);
  if (t===1) spring.jump(spring.to);
  return !spring.done;
}
// Two in-flight packets per solver. A late result is never applied to a newer state.
const inFlight = new WeakMap();
function submitPreview(backend,name,packet) {
  let pending=inFlight.get(backend);
  if (!pending) inFlight.set(backend,pending=new Map());
  const count=pending.get(name)||0;
  if (count>=2) return;
  pending.set(name,count+1);
  const release=()=>pending.set(name,pending.get(name)-1);
  try { Promise.resolve(backend.submitFrame(name,packet)).then(release,release); }
  catch { release(); }
}
function solveFrame(backend,solver,state,arg) {
  if (backend?.solve || backend?.submitFrame) {
    const packet = new Float32Array(state.length+(typeof arg==="number"?1:arg.length));
    packet.set(state);
    packet.set(typeof arg==="number"?[arg]:arg,state.length);
    if (backend.submitFrame) submitPreview(backend,solver.name,backend.solve?packet.slice():packet);
    if (!backend.solve) return solver(state,arg);
    try {
      const result = backend.solve(solver.name,packet);
      const scalar = solver===stepCalipersRatchet || solver===stepSlotSpring;
      if (result instanceof Float32Array && result.length===(scalar?1:2) && result.every(Number.isFinite))
        return scalar ? result[0] : result;
    } catch { /* Continue with the original, untransferred state. */ }
  }
  return solver(state,arg);
}

export function bindRenderer(Ii){const pe=window,{IDLE_FREEZE_MS:Di,MM:sa,safe:q,clamp:re,lerp:er,now:k,isMobile:Bi,reducedMotion:de,getDriver:Ui,M4:m,cross3:Vi,norm3:ar,Spring:U,glbMemCache:Yi,resolveModelUrl:Gi,fetchGlbCached:Vt,parseGlb:Yt,cacheHits:Gt}=Ii;var kr=`uniform vec3 uCam; uniform vec3 uKeyDir; uniform vec3 uKeyCol; uniform vec3 uRimDir; uniform vec3 uRimCol;
uniform vec3 uSky; uniform vec3 uGround; uniform float uHemi;
const float PI = 3.14159265;
vec3 ggx(vec3 N, vec3 V, vec3 L, vec3 C, vec3 diffC, vec3 F0, float rough){
  vec3 H = normalize(V + L); float NL = max(dot(N, L), 0.0); float NV = max(dot(N, V), 1e-3);
  float NH = max(dot(N, H), 0.0); float VH = max(dot(V, H), 0.0); float a = max(rough * rough, 0.02); float a2 = a * a;
  float d = NH * NH * (a2 - 1.0) + 1.0; float D = a2 / (PI * d * d);
  float k = (rough + 1.0) * (rough + 1.0) / 8.0; float G = (NL / (NL * (1.0 - k) + k)) * (NV / (NV * (1.0 - k) + k));
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - VH, 5.0);
  vec3 spec = D * G * F / max(4.0 * NL * NV, 1e-3);
  return (diffC / PI * (1.0 - F) + spec) * C * NL;
}
vec3 shade(vec3 base, float rough, float metal, vec3 N, vec3 V){
  vec3 F0 = mix(vec3(0.04), base, metal); vec3 diffC = base * (1.0 - metal);
  float NV = max(dot(N, V), 1e-3);
  vec3 Fr = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - NV, 5.0);
  vec3 amb = mix(uGround, uSky, N.y * 0.5 + 0.5) * uHemi;
  vec3 R = reflect(-V, N); vec3 env = mix(uGround * 0.55, uSky * 1.15, smoothstep(-0.2, 0.85, R.y));
  vec3 col = amb * diffC + env * Fr * mix(0.35, 1.0, metal) * (1.0 - 0.45 * rough);
  col += ggx(N, V, normalize(uKeyDir), uKeyCol, diffC, F0, rough);
  col += ggx(N, V, normalize(uRimDir), uRimCol, diffC, F0, rough);
  return col;
}
vec3 finish(vec3 c){
  c = c / (c + vec3(0.62)) * 1.62;
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  return min(c, vec3(0.980, 0.968, 0.945));
}
`,De=`#version 300 es
`,Hr=De+`precision highp float;
`,wa=De+`precision mediump float;
`,Oi=De+`in vec3 aPos; in vec3 aNrm; in vec3 aCol; in vec2 aRM; in vec3 aEm; in float aNodeIdx;
uniform mat4 uVP; uniform mat4 uModel; uniform mat4 uNodeMats[24];
flat out int vNode; out vec3 vW; out vec3 vN; out vec3 vCol; out vec2 vRM; out vec3 vEm; out vec3 vLocal;
void main(){ int ni = int(aNodeIdx + 0.5); vNode = ni; mat4 M = ni > 0 ? uNodeMats[ni] : uModel;
  vec4 w = M * vec4(aPos, 1.0); vW = w.xyz; vLocal = aPos; vN = mat3(M) * aNrm; vCol = aCol; vRM = aRM; vEm = aEm; gl_Position = uVP * w; }
`,ki=Hr+kr+`in vec3 vW; in vec3 vN; in vec3 vCol; in vec2 vRM; in vec3 vEm; in vec3 vLocal; flat in int vNode; uniform vec4 uFeedback; uniform vec3 uCavity; uniform float uStudioSurface; uniform float uEmGain; uniform float uCrestSweep; uniform float uInvitePulse; out vec4 o;
void main(){ vec3 N = normalize(vN); vec3 V = normalize(uCam - vW); if (dot(N, V) < -0.2) N = -N;
  vec3 base = vCol;
  float gain = uEmGain;
  if (uInvitePulse > 0.001 && vEm.b > 0.04) {
    gain += uInvitePulse * 1.45;
  }
  if (uCrestSweep >= 0.0) {
    if (vEm.b > 0.05) {
      float diag = clamp((vLocal.x + 0.045) / 0.09, 0.0, 1.0);
      float pulse = exp(-pow((diag - uCrestSweep) / 0.22, 2.0));
      gain = 1.0 + 4.5 * pulse;
    } else if (vRM.y > 0.75 && vCol.r > 0.85) {
      float wingSettle = smoothstep(0.68, 0.92, uCrestSweep) * (1.0 - smoothstep(0.92, 1.0, uCrestSweep));
      base += vec3(0.03, 0.04, 0.06) * wingSettle;
    }
  }
  float rough = vRM.x;
  if (uStudioSurface > 0.5) {
    float grain = sin(vLocal.x*2800.0) * sin(vLocal.z*3100.0);
    float filterWeight = 1.0 - smoothstep(0.0002,0.0012,length(fwidth(vLocal)));
    if (vRM.y < 0.01 && rough > 0.75) rough += grain*0.038*filterWeight;
    else if (vRM.y > 0.65 && vCol.r < 0.10) rough += 0.045*(1.0-abs(dot(V,vec3(0,1,0))));
    else if (vRM.y > 0.1 && vRM.y < 0.2 && vCol.r < 0.04) rough += 0.065;
  }
  rough = clamp(rough, 0.04, 0.99);
  vec3 c = shade(base, rough, vRM.y, N, V) + vEm * gain;
  float grazing = pow(1.0-clamp(abs(dot(N,V)),0.0,1.0),3.0);
  float grain = 0.5+0.5*cos(72.0*vLocal.x+V.x*4.0);
  c += vec3(1.0,0.88,0.71)*vRM.y*grazing*grain*uFeedback.x;
  if (vNode>0 && (float(vNode)==uFeedback.z || float(vNode)==uFeedback.w))
    c += vec3(0.05,0.54,0.92)*uFeedback.y;
  if (uCavity.z>0.0) {
    vec2 edge=abs(vW.xz-uCavity.xy)-vec2(0.037,0.040);
    float d=max(edge.x,edge.y);
    c+=vec3(0.018,0.21,0.9)*uCavity.z*(1.0-smoothstep(0.0,0.0012,abs(d)));
  }
  o = vec4(finish(c), 1.0); }
`,Hi=De+`in vec3 aPos; in vec3 aNrm; in vec3 aCol; in vec2 aRM; in vec3 aEm; in vec3 aBary;
uniform mat4 uVP; uniform mat4 uModel;
out vec3 vW; out vec3 vN; out vec3 vCol; out vec2 vRM; out vec3 vEm; out vec3 vLocal; out vec3 vBary;
void main(){ vec4 w = uModel * vec4(aPos, 1.0); vW = w.xyz; vLocal = aPos; vN = mat3(uModel) * aNrm; vCol = aCol; vRM = aRM; vEm = aEm; vBary = aBary; gl_Position = uVP * w; }
`,zi=Hr+kr+`in vec3 vW; in vec3 vN; in vec3 vCol; in vec2 vRM; in vec3 vEm; in vec3 vLocal; in vec3 vBary;
uniform int uFabMode; uniform float uPrintCutY; uniform float uHeroMinY; uniform float uHeroMaxY; uniform float uCutBand;
uniform vec3 uBodyTone; uniform vec3 uWireColor; uniform float uWireStrength; uniform vec3 uSeamColor; uniform float uScanPhase; uniform float uCrossLaserAlpha; out vec4 o;
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(uCam - vW); if (dot(N, V) < -0.2) N = -N;
  float sliceStep = 0.0024;
  float relY = max(0.0, vW.y - uHeroMinY);
  float ph = fract(relY / sliceStep);
  float fw = max(fwidth(relY / sliceStep), 0.025);
  float contour = 1.0 - smoothstep(0.0, fw * 1.35, min(ph, 1.0 - ph));
  float slopeAtten = smoothstep(0.04, 0.36, 1.0 - abs(N.y));
  float fresRim = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.0);
  float wire = clamp(contour * slopeAtten * 0.82 + fresRim * 0.56, 0.0, 1.0);
  if (uFabMode == 0) {
    vec3 c0 = shade(vCol, vRM.x, vRM.y, N, V) + vEm;
    o = vec4(finish(c0), 1.0); return;
  }
  float hNorm = clamp(relY / max(0.001, uHeroMaxY - uHeroMinY), 0.0, 1.0);
  float band = uCutBand;
  if (uFabMode == 2 || hNorm <= uPrintCutY - band) {
    float ao = 0.90 + 0.10 * smoothstep(0.0, 0.35, hNorm);
    float sliceMod = 1.0 + 0.06 * sin(relY / 0.0024 * 6.28318);
    vec3 lit = finish(shade(uBodyTone * ao * sliceMod, 0.88, 0.0, N, V));
    vec3 outCol = mix(lit, uWireColor, clamp(contour * 0.44 + fresRim * 0.24, 0.0, 1.0) * uWireStrength);
    o = vec4(min(outCol, vec3(0.955, 0.935, 0.900)), 1.0);
  } else if (abs(hNorm - uPrintCutY) <= band && uCrossLaserAlpha > 0.02) {
    float ring = 1.0 - smoothstep(0.0, band, abs(hNorm - uPrintCutY));
    float core = pow(ring, 1.8);
    float sparkAz = pow(max(0.0, sin(atan(vLocal.x, vLocal.z) + uScanPhase * 6.28318)), 6.0);
    vec3 laserCol = mix(uSeamColor, vec3(0.898, 0.985, 0.985), clamp(core * 0.58 + sparkAz * 0.42, 0.0, 0.94)) * (1.02 + 0.46 * ring);
    float a = clamp((0.78 + 0.20 * ring) * uCrossLaserAlpha, 0.0, 0.96);
    o = vec4(min(laserCol, vec3(0.955, 0.985, 0.985)) * a, a);
  } else {
    vec3 ghostCol = mix(uWireColor, uSeamColor, 0.30 * contour);
    float a = clamp(0.10 + 0.04 * wire, 0.0, 0.14);
    o = vec4(ghostCol * a, a);
  }
}
`,Xi=De+`in vec3 aPos; in vec3 aNrm; in vec2 aUv; in float aFace;
in vec4 iPosFlip; in vec4 iTiles; in vec4 iPose;
uniform mat4 uVP;
out vec3 vW; out vec3 vN; out vec2 vUv; flat out int vFace; flat out int vTile; out vec2 vOptics; out float vSweep;
void main(){
  float cf = cos(iPosFlip.w), sf = sin(iPosFlip.w); float cy = 0.003;
  vec3 p = aPos; p.y -= cy;
  vec3 rf = vec3(p.x * cf - p.y * sf, p.x * sf + p.y * cf + cy, p.z);
  vec3 nf = vec3(aNrm.x * cf - aNrm.y * sf, aNrm.x * sf + aNrm.y * cf, aNrm.z);
  float cx = cos(iPose.x), sx = sin(iPose.x); float cyy = cos(iPose.y), sy = sin(iPose.y);
  vec3 rx = vec3(rf.x, rf.y * cx - rf.z * sx, rf.y * sx + rf.z * cx);
  vec3 rxy = vec3(rx.x * cyy + rx.z * sy, rx.y, -rx.x * sy + rx.z * cyy) * max(iTiles.w, 0.0);
  vec3 nx = vec3(nf.x, nf.y * cx - nf.z * sx, nf.y * sx + nf.z * cx);
  vec3 n = vec3(nx.x * cyy + nx.z * sy, nx.y, -nx.x * sy + nx.z * cyy);
  vec3 w = rxy + iPosFlip.xyz + vec3(sx*sy, cx, sx*cyy) * iTiles.z;
  vW = w; vN = n; vUv = aUv; vFace = int(aFace + 0.5); vTile = int((vFace == 1 ? iTiles.y : iTiles.x) + 0.5); vOptics = iPose.zw; vSweep = 0.5-0.5*cf;
  gl_Position = iTiles.w < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : uVP * vec4(w, 1.0);
}
`,Wi=Hr+kr+`uniform sampler2D uAtlas; uniform float uTiles; uniform vec3 uRim;
in vec3 vW; in vec3 vN; in vec2 vUv; flat in int vFace; flat in int vTile; in vec2 vOptics; in float vSweep; out vec4 o;
void main(){ vec3 N = normalize(vN); vec3 V = normalize(uCam - vW); vec3 c;
  if (vFace < 2) {
    vec2 uv = clamp(vUv, vec2(0.004), vec2(0.996)); float tx = mod(float(vTile), uTiles); float ty = floor(float(vTile) / uTiles);
    vec3 img = pow(texture(uAtlas, (vec2(tx, ty) + uv) / uTiles).rgb, vec3(2.2));
    float NL = max(dot(N, normalize(uKeyDir)), 0.0); float NV = max(dot(N, V), 1e-3);
    float fres = pow(1.0 - NV, 5.0) * 0.06;
    c = img * (0.80 + 0.30 * NL) + vec3(fres) * uKeyCol;
    if (vOptics.x >= 0.0) {
      // Both broad faces end at the 1.2 mm chamfer on the 72 x 78 mm blank.
      vec2 face = (vUv*vec2(72.0,78.0)-1.2)/vec2(69.6,75.6);
      vec4 edge = vec4(face.y, 1.0-face.x, 1.0-face.y, face.x);
      float border = min(min(edge.x, edge.y), min(edge.z, edge.w));
      float path = border == edge.x ? uv.x : border == edge.y ? 1.0 + uv.y :
                   border == edge.z ? 3.0 - uv.x : 4.0 - uv.y;
      float d = abs(path * 0.25 - vOptics.x);
      float head = 1.0 - smoothstep(0.015, 0.24, min(d, 1.0 - d));
      float stroke = 1.0 - smoothstep(fwidth(border) * 1.0, fwidth(border) * 2.0, border);
      float fade = smoothstep(0.0,0.166667,vOptics.x)*(1.0-smoothstep(0.52,1.0,vOptics.x));
      vec3 seam = mix(vec3(0.114, 0.420, 1.0), vec3(0.898, 1.0, 1.0), head);
      o = vec4(mix(finish(c),seam,stroke*(0.82+0.18*head)*fade),1.0);
      return;
    }
  } else {
    c = shade(uRim, 0.44, 0.52, N, V);
    float rim = pow(1.0 - clamp(abs(dot(N,V)), 0.0, 1.0), 3.0);
    float stripe = exp(-abs(vUv.y-vSweep)*7.0);
    float brush = 0.92+0.08*sin(vW.y*3400.0);
    c += vec3(0.96,0.89,0.76)*pow(max(vOptics.y,0.0),5.0)*brush*(0.34+rim*0.21+stripe*0.48);
  }
  o = vec4(finish(c), 1.0); }
`,ji=De+`in vec2 aQ; in vec4 iRect; in vec4 iParam;
uniform mat4 uVP; out vec2 vL; out vec4 vP;
void main(){ vec2 h = iRect.zw * (1.0 + iParam.x); vec3 w = vec3(iRect.x + aQ.x * h.x, iParam.z, iRect.y + aQ.y * h.y);
  vL = aQ * (1.0 + iParam.x); vP = iParam; gl_Position = uVP * vec4(w, 1.0); }
`,Ki=wa+`in vec2 vL; in vec4 vP; out vec4 o;
void main(){ vec2 q = abs(vL) - vec2(1.0); float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  float soft = max(0.05, vP.x); float a = 1.0 - smoothstep(-soft * 0.6, soft, d);
  o = vec4(0.13, 0.12, 0.11, a * vP.y); }
`,Zi=De+`in vec3 aPos; in vec2 aSE; in float aFront; uniform mat4 uVP; out vec2 vSE; out float vFront;
void main(){ vSE = aSE; vFront = aFront; gl_Position = uVP * vec4(aPos, 1.0); }
`,Qi=wa+`in vec2 vSE; in float vFront; uniform float uBase; uniform float uHead; uniform float uAmp; uniform vec3 uSeam; out vec4 o;
void main(){ float prof = exp(-vSE.y * vSE.y * 5.0);
  float d = abs(vSE.x - uHead); d = min(d, 1.0 - d); float sweep = uAmp * exp(-pow(d / 0.07, 2.0));
  float base = uBase * smoothstep(0.15, 0.85, vFront);
  float a = clamp((base + sweep) * prof, 0.0, 0.85); o = vec4(uSeam * a, a); }
`,$i=De+`in vec3 aPos; in vec2 aUv; uniform mat4 uVP; uniform mat4 uModel; out vec2 vUv;
void main(){ vUv = aUv; gl_Position = uVP * (uModel * vec4(aPos, 1.0)); }
`,Ji=wa+`in vec2 vUv; uniform sampler2D uEngraveTex; uniform float uSweepProg; uniform float uAlpha; out vec4 o;
void main(){ vec4 tex = texture(uEngraveTex, vUv);
  float laser = 0.0;
  if (uSweepProg >= 0.0) { laser = exp(-pow((vUv.x - uSweepProg) / max(0.035, fwidth(vUv.x)), 2.0)) * 0.88; }
  vec3 col = tex.rgb * tex.a + vec3(0.11, 0.42, 1.0) * laser;
  float a = clamp((tex.a * uAlpha) + laser, 0.0, 0.92);
  if (a < 0.01) discard;
  o = vec4(min(col, vec3(0.980, 0.968, 0.945)) * a, a); }
`,qi=De+`in vec3 aPos; in float aKind; uniform mat4 uVP; out float vKind;
void main(){ vKind = aKind; gl_Position = uVP * vec4(aPos, 1.0); }
`,en=wa+`in float vKind; uniform vec3 uGridCol; uniform vec3 uSeamCol; out vec4 o;
void main(){ vec3 c = vKind > 0.5 ? uSeamCol : uGridCol;
  float a = vKind > 3.5 ? 0.35 : (vKind > 2.5 ? 0.10 : (vKind > 1.5 ? 0.48 : (vKind > 0.5 ? 0.85 : 0.40)));
  o = vec4(c * a, a); }
`,an=De+`in vec3 aPos; in vec2 aPS; uniform mat4 uVP; out vec2 vPS;
void main(){ vPS = aPS; gl_Position = uVP * vec4(aPos, 1.0); }
`,rn=wa+`in vec2 vPS; uniform float uHead; uniform vec3 uCol; out vec4 o;
void main(){
  float lateral = exp(-vPS.y * vPS.y * 3.1);
  float env = smoothstep(0.0, 0.10, vPS.x) * (1.0 - smoothstep(0.88, 1.0, vPS.x) * 0.25);
  float pulse = exp(-pow((vPS.x - uHead) / 0.14, 2.0));
  float landing = smoothstep(0.92, 1.0, vPS.x) * 0.48;
  vec3 c = mix(uCol, vec3(0.88, 0.94, 0.96), pulse * 0.45 + landing * 0.25);
  float a = clamp(lateral * (0.28 * env + 0.58 * pulse + landing), 0.0, 0.92);
  if (a < 0.008) discard;
  o = vec4(c * a, a);
}
`;// Check link completion without blocking the asynchronous mount when the driver supports it.
function* Ke(gl, vertexSource, fragmentSource, parallelCompile) {
  const program = gl.createProgram();
  const shaders = [];
  let linked = false;
  try {
    function ue(type, source) {
      const shader = gl.createShader(type);
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
    }
    ue(gl.VERTEX_SHADER, vertexSource);
    yield;
    ue(gl.FRAGMENT_SHADER, fragmentSource);
    for (const shader of shaders) gl.attachShader(program, shader);
    yield;
    gl.linkProgram(program);
    yield;
    if (parallelCompile) {
      const deadline = k()+2400;
      while (!gl.getProgramParameter(program, parallelCompile.COMPLETION_STATUS_KHR)) {
        if (gl.isContextLost() || k() >= deadline) throw new Error("SHADER_LINK_TIMEOUT");
        yield "shader-wait";
      }
    }
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      for (const shader of shaders) {
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          throw new Error("SHADER:" + gl.getShaderInfoLog(shader));
        }
      }
      throw new Error("LINK:" + gl.getProgramInfoLog(program));
    }
    yield;
    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(program, i);
      const location = gl.getUniformLocation(program, name);
      uniforms[name] = location;
      if (name.endsWith("[0]")) uniforms[name.slice(0, -3)] = location;
    }
    linked = true;
    return { p: program, u: uniforms, a: name => gl.getAttribLocation(program, name) };
  } finally {
    for (const shader of shaders) gl.deleteShader(shader);
    if (!linked) gl.deleteProgram(program);
  }
}
function Ot(model, hinge, articulated) {
  const steps = meshGeometry(model, hinge, articulated);
  let step;
  do step=steps.next(); while(!step.done);
  return step.value;
}

function* meshGeometry(model, hinge, articulated) {
  const lid = model.byName[hinge];
  const inverseLid = lid ? m.invert(lid.world) : m.ident();
  const articulatedNodes = new Map();
  for (const [index, name] of (Array.isArray(articulated) ? articulated : []).entries()) {
    const anchor = model.byName[name];
    if (anchor) articulatedNodes.set(name, {index:index+1,inverse:m.invert(anchor.world)});
  }
  const result = {static:{v:[],i:[]},lid:{v:[],i:[]}};
  let deadline=k()+8;
  for (const node of model.nodes) {
    if (node.mesh === undefined) continue;
    const isLid=!!lid&&node.chain.includes(hinge);
    const parent=isLid?null:node.chain.slice().reverse().find(name=>articulatedNodes.has(name));
    const joint=articulatedNodes.get(parent);
    const dest=isLid?result.lid:result.static;
    const transform=isLid?m.mul(inverseLid,node.world):joint?m.mul(joint.inverse,node.world):node.world;
    const normalMatrix=m.normalMat3(transform);
    for(const mesh of model.meshes[node.mesh]){
      const base=dest.v.length/15;
      const count=mesh.pos.length/3;
      for(let vertex=0;vertex<count;vertex++){
        const offset=vertex*3;
        const [x,y,z]=m.point(transform,[mesh.pos[offset],mesh.pos[offset+1],mesh.pos[offset+2]]);
        let normal=[0,1,0];
        if(mesh.nrm){
          const [nx,ny,nz]=[mesh.nrm[offset],mesh.nrm[offset+1],mesh.nrm[offset+2]];
          normal=ar([
            normalMatrix[0]*nx+normalMatrix[3]*ny+normalMatrix[6]*nz,
            normalMatrix[1]*nx+normalMatrix[4]*ny+normalMatrix[7]*nz,
            normalMatrix[2]*nx+normalMatrix[5]*ny+normalMatrix[8]*nz
          ]);
        }
        dest.v.push(x,y,z,normal[0],normal[1],normal[2],mesh.color[0],mesh.color[1],mesh.color[2],
          mesh.rough,mesh.metal,mesh.emissive[0],mesh.emissive[1],mesh.emissive[2],joint?.index||0);
        if((vertex&127)===127&&k()>=deadline){
          yield;
          deadline=k()+8;
        }
      }
      const indices=mesh.idx;
      const length=indices?indices.length:count;
      for(let index=0;index<length;index++)dest.i.push(base+(indices?indices[index]:index));
    }
  }
  return result;
}
function* heroGeometry(model){
  // Allocate once. The expanded geometry has one vertex per triangle corner.
  let countTotal=0;
  for(const node of model.nodes){
    if(node.mesh===undefined)continue;
    for(const mesh of model.meshes[node.mesh])
      countTotal+=3*Math.floor((mesh.idx?.length??mesh.pos.length/3)/3);
  }
  const vertices=new Float32Array(countTotal*17);
  yield;
  const indices=countTotal>65535?new Uint32Array(countTotal):new Uint16Array(countTotal);
  let cursor=0;
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  const triangleCorners=[[1,0,0],[0,1,0],[0,0,1]];
  let deadline=k()+3;
  for(const node of model.nodes){
    if(node.mesh===undefined)continue;
    const normalMatrix=m.normalMat3(node.world);
    for(const mesh of model.meshes[node.mesh]){
      const points=[],normals=[];
      for(let i=0;i<mesh.pos.length;i+=3){
        const point=m.point(node.world,mesh.pos.subarray(i,i+3));
        for(let axis=0;axis<3;axis++){
          min[axis]=Math.min(min[axis],point[axis]);
          max[axis]=Math.max(max[axis],point[axis]);
        }
        const x=mesh.nrm?.[i]??0,y=mesh.nrm?.[i+1]??1,z=mesh.nrm?.[i+2]??0;
        points.push(point);
        normals.push(ar([
          normalMatrix[0]*x+normalMatrix[3]*y+normalMatrix[6]*z,
          normalMatrix[1]*x+normalMatrix[4]*y+normalMatrix[7]*z,
          normalMatrix[2]*x+normalMatrix[5]*y+normalMatrix[8]*z
        ]));
        if(i%48===0&&k()>=deadline){yield;deadline=k()+3}
      }
      const count=mesh.idx?.length??points.length;
      for(let i=0;i+2<count;i+=3){
        for(let corner=0;corner<3;corner++){
          const index=mesh.idx?mesh.idx[i+corner]:i+corner;
          const base=cursor*17;
          vertices.set(points[index],base);
          vertices.set(normals[index],base+3);
          vertices.set(mesh.color,base+6);
          vertices[base+9]=mesh.rough;
          vertices[base+10]=mesh.metal;
          vertices.set(mesh.emissive,base+11);
          vertices.set(triangleCorners[corner],base+14);
          indices[cursor]=cursor;
          cursor++;
        }
        if(i%48===0&&k()>=deadline){yield;deadline=k()+3}
      }
    }
  }
  const anchors={};
  for(const name of ["HS_ENGRAVE_ZONE","HS_FOOTPRINT_DIM","HS_MATERIAL_PROOF"]){
    if(model.byName[name])anchors[name]=Array.from(model.byName[name].world).slice(12,15);
  }
  return {v:vertices,i:indices,bounds:{min,max},anchors};
}
const turn=()=>pe.scheduler?.yield?.() ?? new Promise(resolve=>pe.setTimeout(resolve,0));
const measure=(name,fn)=>pe.SVModelSpaceSource.measureSlice(name,fn);
function* nn(y,Te,d){
let restoring=!!d.restoring, lastHero=null;
let hot=d.checkpoint;
const beats=new Set();
const setTimeout=(fn,delay)=>pe.setTimeout(()=>measure("renderer-timer",fn),delay);

const source = pe.SVModelSpaceSource;
const tuning = () => source.getMechanismPack?.(d.modeKind) || {};
const solve = (solver,state,arg) => solveFrame(source.getComputeBackend?.(),solver,state,arg);
let trayLoad=0, vernierStart=-Infinity, cavity=null, heroRange=[.0215,.1415];
function sliceWorldY(cut) {
  return er(heroRange[0],heroRange[1],re(cut,0,1));
}
function advanceAxis(axis,time) {
  if (axis.omega !== 66 || axis.done) return axis.step(time);
  const elapsed = time-axis.t0;
  axis.value = solve(stepCalipersRatchet,[axis.from,axis.to],elapsed);
  if (elapsed >= 160) axis.jump(axis.to);
  return !axis.done;
}
function presentation(card) {
  if (b || card.drag) return 0;
  return .065 * re(-Math.cos(card.angle.value),0,1) * re(card.lift.value/.006,0,1);
}
var originalHost=y;var originalOptions=d;var dragEventActive=false;function dragEvent(active){
  if(active===dragEventActive)return;
  dragEventActive=active;
  const target=d.eventTarget||y;
  void turn().then(()=>{
    if(!j||!active)target.dispatchEvent(new CustomEvent("sv:capsule:drag-active",{bubbles:true,detail:{active}}));
  });
}
var ue=Ui(),u={drawCalls:0,triangles:0,instanceCount:0,trisPerCard:0,flipClipViolations:0,flipMinClearanceMm:999,glowStagePct:0,glowViewportPct:0,subjectWidthRatio:0,lastFrameMs:0,fps:60,breaker:"none",atlasPx:0,lod:d.lod,anisotropy:1,crestSweepCount:0,crestSweepMs:420,usingFrameClock:!!(pe.SVFrameClock&&typeof pe.SVFrameClock.subscribe=="function"),dynamicFrontSources:{},activeHeroId:null,heroDisposedCount:0,heroAnchors:{},inputOrbitLocked:false,orbitLockReasons:[],paletteCtx:d.defaultPaletteCtx||"coffee-ritual",engraveText:"",engraveSweepCount:0,lastEngraveSweepMs:0,engraveFinish:"gunmetal",blueprintGridVisible:false,blueprintDimsMm:null,satelliteReusingCardBase:true,satelliteDrawCalls:0,satelliteUniqueFrontUrls:0,fabMode:"settled",fabCutY:1,fabShowCage:false,invitePulse:0,isoSliceShaderActive:true,guestVisible:false,guestLidDeg:12,guestDisposedCount:0,mtoFlipCount:0,glbCacheHits:Gt(),fullStageSatelliteOverlapPx:0},Ae=y.querySelector("canvas");Ae&&Ae.parentNode&&Ae.parentNode.removeChild(Ae);var se=null,a=null,M=null;
const Ht = [], zt = [], zr = [];
let mounted = false;
function releaseGpu() {
  if (a && !z) {
    Ht.forEach(buffer => a.deleteBuffer(buffer));
    zt.forEach(vao => a.deleteVertexArray(vao));
    zr.forEach(texture => a.deleteTexture(texture));
    [E,G,ee,ie,be,Le,le,Ge].forEach(program => {
      if (program) a.deleteProgram(program.p);
    });
  }
  if (se?.ok && typeof ue.releaseActiveWebGL === "function") ue.releaseActiveWebGL();
  else a?.getExtension("WEBGL_lose_context")?.loseContext();
  M?.remove();
}
try {
yield;
// Pass the driver its usual stage canvas. Scope timing to this canvas and
// this synchronous acquisition only. Never modify the global prototype.
M=y.querySelector("canvas")||document.createElement("canvas");
M.width=M.height=1;
M.setAttribute("aria-hidden","true");
if(!M.parentNode)y.appendChild(M);
const getContext=M.getContext;
const original=Object.getOwnPropertyDescriptor(M,"getContext");
const acquireCanvas=M;
let nativeMs=0;
try{
  M.getContext=function(type,...args){
    const start=k();
    // At native 4K avoid allocating a second multisampled drawing buffer.
    if(type==="webgl2" && pe.innerWidth>=3840)args[0]={...args[0],antialias:false};
    try{return getContext.call(this,type,...args)}
    finally{if(type==="webgl2")nativeMs+=k()-start}
  };
  if(ue?.acquireViewport){
    se=ue.acquireViewport(y,{stageId:d.stageId,allowHeadlessCanvasFallback:false});
    if(se?.ok){M=se.canvas;a=se.gl}
  }else a=q(()=>M.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true}),null);
}finally{
  if(original)Object.defineProperty(acquireCanvas,"getContext",original);
  else delete acquireCanvas.getContext;
  source.clock.nativeGetContextMs=Math.max(source.clock.nativeGetContextMs||0,nativeMs);
}
if(!a||typeof a.drawElementsInstanced!=="function")return {ok:false,reason:"WEBGL_CONTEXT_LOST"};
yield nativeMs;
M.setAttribute("aria-hidden","true"),M.className="sv-msp-canvas",M.style.touchAction=Bi()?"pan-y":"none";
M.style.width="100%";M.style.height="100%";
yield;
var A=Te.model,X=Te.card,me=Te.profile,H=me.studio_rig||{},$=A.byName.LID_HINGE,oe=$&&$.extras||{},Ee=$?[$.world[12],$.world[13],$.world[14]]:[0,.036,-.105],b=d.modeKind==="mto"||!$,O=d.articulatedNodes||me.articulated_nodes||[],ea=d.lineage||{zeta:.88,omega_rad_s:13.5},B=Math.max(.7,Number(ea.zeta||.88)),S=Number(ea.omega_rad_s||13.5),j=false,z=false,E,G,ee,ie,be,Le,le,Ge;const parallelCompile = d.deferSetup ? a.getExtension("KHR_parallel_shader_compile") : null;
// Submit independent shaders before waiting on any one program. Keep unfinished
// generators cancellable, including while a context is being preempted.
const compilers=[[Oi,ki],[Hi,zi],[Xi,Wi],[ji,Ki],[Zi,Qi],[$i,Ji],[qi,en],[an,rn]]
  .map(([vertex,fragment])=>Ke(a,vertex,fragment,parallelCompile));
const programs=[];
try{
  for(let round=0;round<3;round++){
    for(const compiler of compilers){compiler.next();yield}
  }
  for(const compiler of compilers){
    programs.push(yield* compiler);
    yield;
  }
  [E,G,ee,ie,be,Le,le,Ge]=programs;
}finally{
  for(const compiler of compilers)compiler.return();
  if(!Ge)for(const program of programs)a.deleteProgram(program.p);
}
function ge(e,r,t){var i=a.createBuffer();return a.bindBuffer(e,i),a.bufferData(e,r,t||a.STATIC_DRAW),Ht.push(i),i}function Oe(){var e=a.createVertexArray();return zt.push(e),a.bindVertexArray(e),e}function T(e,r,t,i,n,o){var l=e.a(r);l<0||(a.enableVertexAttribArray(l),a.vertexAttribPointer(l,t,a.FLOAT,false,i,n),o&&a.vertexAttribDivisor(l,o))}var Xt=hot?.base || (yield* meshGeometry(A,"LID_HINGE",O));
if(!hot){
  for(const mesh of [Xt.static,Xt.lid]){
    mesh.v=new Float32Array(mesh.v);
    yield;
    mesh.i=mesh.v.length/15>65535?new Uint32Array(mesh.i):new Uint16Array(mesh.i);
    yield;
  }
}
yield;
function Wt(e){var r=Oe();ge(a.ARRAY_BUFFER,e.v);var t=60;T(E,"aPos",3,t,0),T(E,"aNrm",3,t,12),T(E,"aCol",3,t,24),T(E,"aRM",2,t,36),T(E,"aEm",3,t,44),T(E,"aNodeIdx",1,t,56);var i=e.v.length/15>65535;return ge(a.ELEMENT_ARRAY_BUFFER,e.i),a.bindVertexArray(null),{vao:r,count:e.i.length,type:i?a.UNSIGNED_INT:a.UNSIGNED_SHORT}}var rr=Wt(Xt.static);
yield;
var Fa=Wt(Xt.lid);
yield;
var va=hot?.cardVertices||[],tr=hot?.cardIndices||[];
if(!hot){var jt=X.nodes.filter(function(e){return e.mesh!==void 0})[0];X.meshes[jt?jt.mesh:0].forEach(function(e,r){for(var t=va.length/9,i=e.pos.length/3,n=0;n<i;n++)va.push(e.pos[n*3],e.pos[n*3+1],e.pos[n*3+2],e.nrm[n*3],e.nrm[n*3+1],e.nrm[n*3+2],e.uv?e.uv[n*2]:0,e.uv?e.uv[n*2+1]:0,r);for(var o=0;o<e.idx.length;o++)tr.push(t+e.idx[o])});va=new Float32Array(va);tr=new Uint16Array(tr)}
u.trisPerCard=tr.length/3;
yield;
var ir=8,Xr=new Float32Array(ir*4),Wr=new Float32Array(ir*4),jr=new Float32Array(ir*4),on=Oe();ge(a.ARRAY_BUFFER,va),T(ee,"aPos",3,36,0),T(ee,"aNrm",3,36,12),T(ee,"aUv",2,36,24),T(ee,"aFace",1,36,32);var ln=ge(a.ARRAY_BUFFER,Xr,a.DYNAMIC_DRAW);T(ee,"iPosFlip",4,16,0,1);var un=ge(a.ARRAY_BUFFER,Wr,a.DYNAMIC_DRAW);T(ee,"iTiles",4,16,0,1);var sn=ge(a.ARRAY_BUFFER,jr,a.DYNAMIC_DRAW);T(ee,"iPose",4,16,0,1),ge(a.ELEMENT_ARRAY_BUFFER,tr),a.bindVertexArray(null);
yield;
var Kt=1+ir,fa=new Float32Array(Kt*4),ca=new Float32Array(Kt*4),Kr=Oe();ge(a.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1])),T(ie,"aQ",2,8,0);var Ca=ge(a.ARRAY_BUFFER,fa,a.DYNAMIC_DRAW);T(ie,"iRect",4,16,0,1);var Ta=ge(a.ARRAY_BUFFER,ca,a.DYNAMIC_DRAW);T(ie,"iParam",4,16,0,1),a.bindVertexArray(null);var La=A.byName.SVFX_SEAM_RAIL||A.byName.SVFX_seam_spine_out,Zr=La&&La.extras&&La.extras.pathMm||{halfWidth:134.5,halfDepth:99.5,cornerR:4.5,widthMm:.9},nr=(La?La.world[13]:.036)+2e-4,Re=[];(function(){var e=Zr.halfWidth*sa,r=Zr.halfDepth*sa,t=Zr.cornerR*sa,i=8,n=[];[[e-t,r-t,0],[-e+t,r-t,Math.PI/2],[-e+t,-r+t,Math.PI],[e-t,-r+t,1.5*Math.PI]].forEach(function(Q){for(var C=0;C<=i;C++){var te=Q[2]+C/i*Math.PI/2;n.push([Q[0]+t*Math.cos(te),Q[1]+t*Math.sin(te),Math.cos(te),Math.sin(te)])}});for(var o=0,l=[0],s=1;s<=n.length;s++){var v=n[s-1],f=n[s%n.length];o+=Math.hypot(f[0]-v[0],f[1]-v[1]),l.push(o)}for(var c=1.6*sa,h=0;h<n.length;h++){var x=n[h],_=n[(h+1)%n.length],p=l[h]/o,g=l[h+1]/o,R=re(x[1]/r,0,1),J=re(_[1]/r,0,1),V=[x[0]+x[2]*c,nr,x[1]+x[3]*c],D=[x[0]-x[2]*c,nr,x[1]-x[3]*c],Z=[_[0]+_[2]*c,nr,_[1]+_[3]*c],W=[_[0]-_[2]*c,nr,_[1]-_[3]*c];Re.push(V[0],V[1],V[2],p,1,R,D[0],D[1],D[2],p,-1,R,Z[0],Z[1],Z[2],g,1,J),Re.push(D[0],D[1],D[2],p,-1,R,W[0],W[1],W[2],g,-1,J,Z[0],Z[1],Z[2],g,1,J)}})();var vn=Oe();ge(a.ARRAY_BUFFER,new Float32Array(Re)),T(be,"aPos",3,24,0),T(be,"aSE",2,24,12),T(be,"aFront",1,24,20),a.bindVertexArray(null);
yield;
var Zt=Re.length/6,Qr=a.createTexture();zr.push(Qr);var or=4,Ia={width:0,faces:[]},$r=a.getExtension("EXT_texture_filter_anisotropic");var atlasSide=0,atlasUpload=null,atlasDirty=new Set();
a.bindTexture(a.TEXTURE_2D,Qr);
a.texImage2D(a.TEXTURE_2D,0,a.RGBA,1,1,0,a.RGBA,a.UNSIGNED_BYTE,new Uint8Array([237,229,216,255]));
a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR);
// Publish completed faces atomically. A pending upload or pause retains a
// stable tile without pinning a copy-on-write snapshot of the whole atlas.
function Qt(tile){
  var size=Ia.width/or;
  return {x:tile%or*size,y:Math.floor(tile/or)*size,s:size};
}
function nextModelPaint(){
  if (restoring) return turn();
  return new Promise(resolve=>pe.requestAnimationFrame(()=>pe.setTimeout(resolve,0)));
}
async function atlasTurn(){
  do {
    await nextModelPaint();
    if (!source.getBudget().waveWeight) return;
  }
  while(rehostSuspended&&!z&&!j);
}
async function uploadAtlas(){
  var side=Ia.width;
  var newSize=side!==atlasSide;
  await atlasTurn();
  if(z||j||side!==Ia.width)return;
  var texture=newSize?a.createTexture():Qr;
  if(newSize)zr.push(texture);
  try{
    if(newSize){
      if(z||j||side!==Ia.width)return;
      a.activeTexture(a.TEXTURE0);
      a.bindTexture(a.TEXTURE_2D,texture);
      measure("atlas-allocate",()=>a.texStorage2D(a.TEXTURE_2D,b?1:1+Math.log2(side),a.RGBA8,side,side));
      u.atlasPx=side;
      a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR);
      a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR);
      a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE);
      a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE);
      if($r){
        u.anisotropy=Math.min(4,a.getParameter($r.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||1);
        a.texParameterf(a.TEXTURE_2D,$r.TEXTURE_MAX_ANISOTROPY_EXT,u.anisotropy);
      }
    }
    do {
    while(atlasDirty.size){
      await atlasTurn();
      if(z||j||side!==Ia.width)return;
      var tile=atlasDirty.values().next().value;
      var rect=Qt(tile);
      atlasDirty.delete(tile);
      const face=Ia.faces[tile];
      if(!face)continue;
      a.activeTexture(a.TEXTURE0);
      a.bindTexture(a.TEXTURE_2D,texture);
      a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,false);
      measure("atlas-band",()=>a.texSubImage2D(a.TEXTURE_2D,0,rect.x,rect.y,a.RGBA,a.UNSIGNED_BYTE,face));
    }
    // Coalesce tiles arriving in the last upload turn.
    while(!restoring && !j && !z){
      const batch=paintQueue;await batch;
      if(batch===paintQueue)break;
    }
    await atlasTurn();
    if(z||j||side!==Ia.width)return;
    }while(atlasDirty.size);
    a.activeTexture(a.TEXTURE0);
    a.bindTexture(a.TEXTURE_2D,texture);
    if(!b){
      measure("atlas-mips",()=>a.generateMipmap(a.TEXTURE_2D));
      a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR_MIPMAP_LINEAR);
    }
    if(newSize){
      a.deleteTexture(Qr);
      zr.splice(zr.indexOf(Qr),1);
      Qr=texture;
      atlasSide=u.atlasPx=side;
    }
    Y();
  }finally{
    if(newSize&&texture!==Qr&&!j){
      a.deleteTexture(texture);
      zr.splice(zr.indexOf(texture),1);
    }
  }
}
function lr(){
  if(z||j||!atlasDirty.size)return atlasUpload||Promise.resolve();
  if(!atlasUpload){
    atlasUpload=uploadAtlas().finally(()=>{atlasUpload=null});
  }
  return atlasUpload.then(()=>atlasDirty.size&&!z&&!j?lr():undefined);
}
let paintQueue=Promise.resolve();
function schedulePaint(work) {
  const turn=paintQueue.then(nextModelPaint).then(()=>measure("card-paint",work));
  paintQueue=turn.catch(()=>{});
  return turn;
}
const cardImages = new Map();
const compressedFaces = new WeakMap();
const MAX_CARD_IMAGES = 16;
const cardDecode = new AbortController();
function loadCardImage(value) {
  if (!value) return Promise.resolve(null);
  let url;
  try { url = new URL(value, document.baseURI); } catch { return Promise.resolve(null); }
  if (!["https:", "http:"].includes(url.protocol) || /(^|\.)r2\.dev$/i.test(url.hostname)) {
    return Promise.resolve(null);
  }
  const key = url.href;
  const cached = cardImages.get(key);
  if (cached) {
    cardImages.delete(key);
    cardImages.set(key, cached);
    return cached;
  }
  const ready = new Promise(resolve => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    const signal = cardDecode.signal;
    let finished=false;
    const finish = value => {
      finished=true;
      clearTimeout(deadline);
      image.onload = image.onerror = null;
      signal.removeEventListener("abort", cancel);
      resolve(value);
    };
    const cancel = () => {
      image.removeAttribute("src");
      finish(null);
    };
    const deadline = setTimeout(cancel, 2500);
    image.onload = () => {
      if (!image.decode) return finish(image);
      image.decode().then(()=>finish(image),()=>finish(image.naturalWidth?image:null));
    };
    image.onerror = () => finish(null);
    signal.addEventListener("abort", cancel, {once:true});
    // Decode compressed bytes asynchronously. Keep the image path for CSP and SVG.
    if (!pe.fetch || !pe.createImageBitmap || !pe.Worker) image.src = key;
    else {
      const controller = new AbortController();
      const abort = () => controller.abort();
      signal.addEventListener("abort",abort,{once:true});
      const timeout = setTimeout(abort,1800);
      pe.fetch(key,{signal:controller.signal}).then(response=>{
        if (!response.ok) throw Error("face response");
        return response.blob();
      }).then(async blob=>{
        const decoded = await pe.createImageBitmap(blob);
        if (finished || signal.aborted || controller.signal.aborted) {
          decoded.close();
          if (!finished && !signal.aborted) image.src=key;
          return;
        }
        compressedFaces.set(decoded,blob);
        finish(decoded);
      }).catch(()=>{if(!finished && !signal.aborted) image.src=key}).finally(()=>{
        clearTimeout(timeout);
        signal.removeEventListener("abort",abort);
      });
    }
  });
  cardImages.set(key, ready);
  if (cardImages.size > MAX_CARD_IMAGES) cardImages.delete(cardImages.keys().next().value);
  return ready;
}

var sr=d.sampleTiles||[],qt=new Array(6).fill(null),ei=new Array(6).fill(null),Ba=new Array(6).fill(0),vr=null;
u.stageB="idle";
function dn(tile, card) {
  const item = card.item || {};
  const fallbackUrl = card.fallbackUrl || sr[card.tile ?? tile] || "";
  const previous=ei[tile];
  const primaryUrl=card.primaryUrl || (previous?.sku===card.sku ? previous.primaryUrl : "") || "";
  const signature = JSON.stringify([primaryUrl, fallbackUrl, item.title, item.category,
    item.finish, item.engraving_text, item.priceFormatted, item.sku]);
  if (ei[tile]?.signature === signature) return;
  const binding = ei[tile] = {primaryUrl, fallbackUrl, item, signature, sku:card.sku};
  const token = ++Ba[tile];
  void paintFront(tile, binding, () => !j && !z && Ba[tile] === token);
}
let faceWorker, reply, watchdog, workerURL;
function releaseWorkerURL(){
  if(workerURL)URL.revokeObjectURL(workerURL);
  workerURL=null;
}
function stopPainter(){
  clearTimeout(watchdog);
  faceWorker?.terminate();
  releaseWorkerURL();
  faceWorker=null;
  reply?.(null);
  reply=null;
}
function submitFace(packet){
  return new Promise(resolve=>{
    try{
      if(faceWorker===undefined){
        // A Shopline CDN module can be imported by a same-origin module worker.
        const url=import.meta.url;
        if(new URL(url).origin!==pe.location.origin){
          workerURL=URL.createObjectURL(new Blob(["import "+JSON.stringify(url)],{type:"text/javascript"}));
        }
        faceWorker=new Worker(workerURL||url,{type:"module",name:"sv-card-faces"});
        faceWorker.onmessage=event=>{
          releaseWorkerURL();
          clearTimeout(watchdog);
          const finish=reply;
          reply=null;
          if(finish)finish(event.data);
          else event.data?.close();
        };
        faceWorker.onerror=event=>{event.preventDefault();stopPainter()};
      }
      reply=resolve;
      watchdog=setTimeout(stopPainter,1800);
      faceWorker.postMessage(packet,packet.image?[packet.image]:[]);
    }catch{
      packet.image?.close();
      stopPainter();
      resolve(null);
    }
  });
}
async function drawFront(tile,item,image,current,back=false){
  const side=Qt(tile).s;
  let face;
  if(faceWorker!==null && pe.Worker && pe.OffscreenCanvas && pe.createImageBitmap){
    // Serialise submissions, including the asynchronous decode, to bound live bitmaps.
    face=await schedulePaint(async()=>{
      if(!current()||faceWorker===null)return;
      const bitmap=image?await measure("card-bitmap",()=>pe.createImageBitmap(compressedFaces.get(image)||image)).catch(()=>null):null;
      if(image&&!bitmap)return;
      if(!current()){bitmap?.close();return}
      await turn();
      if(!current()){bitmap?.close();return}
      return measure("face-submit",()=>submitFace({side,item,image:bitmap,back}));
    });
  }
  if(!face && current()){
    u.facePainter="local";
    const steps=back?paintCardBack(side,item):paintCardFace(side,item,image);
    let step;
    do {
      await schedulePaint(()=>{if(current())step=steps.next()});
      if(!current())return;
    }while(!step.done);
    face=step.value;
  }
  if(!current()){face?.close?.();return}
  if(faceWorker && face instanceof ImageBitmap)u.facePainter="worker";
  Ia.faces[tile]?.close?.();
  Ia.faces[tile]=face;
  atlasDirty.add(tile);
}
async function paintFront(tile, binding, current) {
  const {primaryUrl, fallbackUrl, item} = binding;
  if (j || z) return;
  const cached = binding.image;
  // Start decoding while the temporary face waits for its paint turn.
  const pending=cached?null:loadCardImage(primaryUrl);
  if (!cached) {
    let decoded=false;
    pending.then(image=>{decoded=!!image});
    await drawFront(tile,item,null,()=>current()&&!decoded);
    if (!current()) return;
    if(!decoded)u.dynamicFrontSources[tile] = {url: "", status: "typographic-4000k", loaded: false};
    void lr();
  }
  let url = cached ? binding.url : primaryUrl;
  let image = cached || await pending;
  let status = cached ? binding.status : "loaded-primary";
  if (!image && fallbackUrl) {
    url = fallbackUrl;
    image = await loadCardImage(url);
    if (!image && /mto-card-[^/?]+-4000k\.webp(?:[?#]|$)/.test(url)) {
      url = url.replace(/\.webp(?=[?#]|$)/, ".png");
      image = await loadCardImage(url);
    }
    status = "local-4000k";
  }
  if (!image || !current()) return;
  await atlasTurn();
  if (!current()) return;
  await drawFront(tile,item,image,current);
  if (!current()) return;
  Object.assign(binding,{url,status,image});
  u.dynamicFrontSources[tile] = {url, status, loaded: true};
  await lr();
}
function ai(size) {
  Ia.width=size;
  const fronts = [];
  for (let tile = 0; tile < (b ? 4 : 6); tile++) {
    const binding = ei[tile];
    if (!binding) continue;
    const token = ++Ba[tile];
    fronts.push(paintFront(tile, binding, () => !j && !z && Ba[tile] === token));
    if (!b || qt[tile]) hn(tile,qt[tile]);
  }
  if (!fronts.length && !atlasSide) {
    atlasDirty.add(0);
    return lr();
  }
  return Promise.all(fronts).then(lr);
}
function mn(){
  // The resident atlas already holds every face. Inspection only dirties its tile.
  u.stageB=d.mobile?"clamped-mobile-<=4k":"resident:"+Ia.width;
}
function ri(){var e=k();return vr&&(vr.abort(),vr=null,u.stageB="aborted"),Number((k()-e).toFixed(3))}yield;
var firstAtlas;
function hn(e,r){
  qt[e]=r;
  const current=()=>!j&&!z&&qt[e]===r;
  void drawFront(6+e,r,null,current,true).then(()=>{
    if(current()&&(!b||u.atlasPx))void lr();
  });
}for(var ti=H.camera_presets||{},pn=ti.tray_view||ti.stage_view||{},Be=new U(Number(d.initialLidDeg||12),B,S),Ue=new U(d.initialDolly||1,.9,9),da=0,aa=0,Ua=Number(pn.pitch_deg||(b?16:48)),ii=b?.045:.03,Me={x:0,y:ii,z:0},ke=new U(0,.9,14),He=new U(ii,.9,14),ze=new U(0,.9,14),qr=Object.create(null),et=new U(0,.95,10),Va={active:false,t0:0,ms:600},Ya={active:false,t0:0,ms:420},ma={active:false,t0:0,ms:340},ae=[],fr=0;fr<6;fr++)ae.push({bay:fr,visible:false,selected:false,front:fr,lift:new U(0,.94,44),angle:new U(0,B,S),drop:new U(0,B,S),drag:null,flipPending:null,staggerUntil:0,primaryUrl:"",fallbackUrl:""});for(var Ne=[],cr=1;cr<=6;cr++){var dr=A.byName["SLOT_0"+cr]||A.byName["sat_mount_0"+cr];Ne.push(dr?[dr.world[12],dr.world[13],dr.world[14]]:[0,.0075,0])}for(var mr=[],Ga=1;Ga<=6;Ga++){var hr=A.byName["HS_BAY_0"+Ga]||A.byName["HS_MTO_01_SAT_0"+Ga];mr.push(hr?[hr.world[12],hr.world[13],hr.world[14]]:Ne[Ga-1])}var ha=b?A.byName.hero_mto_mount?A.byName.hero_mto_mount.world[13]:.0544:mr[0][1],bn=Ne[0][1],Ro=bn+.0285,L=Object.create(null),Oa=new Float32Array(384);Oa.set(m.ident(),0),O.forEach(function(e,r){var t=A.byName[e];if(!(!t||r>=23)){var i=[t.world[12],t.world[13],t.world[14]],n=t.parent&&O.indexOf(t.parent)!==-1?t.parent:null,o=i;if(n&&A.byName[n]){var l=A.byName[n].world;o=[i[0]-l[12],i[1]-l[13],i[2]-l[14]]}L[e]={idx:r+1,name:e,parentArt:n,visible:true,px:new U(o[0],B,S),py:new U(o[1],B,S),pz:new U(o[2],B,S),rx:new U(0,B,S),ry:new U(0,B,S),rz:new U(0,B,S),sx:new U(1,B,S),sy:new U(1,B,S),sz:new U(1,B,S),local:m.ident(),world:t.world.slice()},Oa.set(t.world,(r+1)*16)}});var ni=Object.keys(L).map(function(e){return L[e]});function oi(e,r,t){for(var i=r[0],n=r[1],o=r[2],l=0;l<3;l++)t[l]=e[l]*i+e[4+l]*n+e[8+l]*o+e[12+l]}var gn=m.composeTRS([0,-100,0],[0,0,0],[1e-6,1e-6,1e-6]);function at(e,r){var t=Math.PI/180,i=e.rx.value*t,n=e.ry.value*t,o=e.rz.value*t,l=Math.cos(i),s=Math.cos(n),v=Math.cos(o),f=Math.sin(i),c=Math.sin(n),h=Math.sin(o);r[0]=v*s*e.sx.value,r[1]=h*s*e.sx.value,r[2]=-c*e.sx.value,r[4]=(v*c*f-h*l)*e.sy.value,r[5]=(h*c*f+v*l)*e.sy.value,r[6]=s*f*e.sy.value,r[8]=(v*c*l+h*f)*e.sz.value,r[9]=(h*c*l-v*f)*e.sz.value,r[10]=s*l*e.sz.value,r[12]=e.px.value,r[13]=e.py.value,r[14]=e.pz.value}for(var ra=[],pa=1;pa<=4;pa++){var ka=A.byName["SAT_WING_0"+pa],pr=A.byName["sat_mount_0"+pa],br=A.byName["HS_MTO_01_SAT_0"+pa],li=ka?m.invert(ka.world):m.ident(),rt=0;ka&&ka.mesh!==void 0&&A.meshes[ka.mesh].forEach(function(e){for(var r=1;r<e.pos.length;r+=3)rt=Math.max(rt,e.pos[r])}),ra.push({padTop:rt,wingName:"SAT_WING_0"+pa,mountLocal:pr?m.point(li,[pr.world[12],pr.world[13],pr.world[14]]):[0,.014,0],hsLocal:br?m.point(li,[br.world[12],br.world[13],br.world[14]]):[0,.016,0],pitch:0,yaw:0,scale:1})}var gr=A.byName.hero_mto_mount,yr=A.byName.CENTER_PEDESTAL,tt=gr&&yr?m.point(m.invert(yr.world),[gr.world[12],gr.world[13],gr.world[14]]):[0,.056,0],ui=A.byName.HS_SV_CREST&&yr?m.point(m.invert(yr.world),[A.byName.HS_SV_CREST.world[12],A.byName.HS_SV_CREST.world[13],A.byName.HS_SV_CREST.world[14]]):[0,.031,.111],Ar=new U(1,B,S),Ha=new U(1,B,S),Er=new U(1,B,S),_r=new U(0,B,S),Rr=new U(0,B,S),xr=new U(0,B,S),Mr=new U(0,B,S),Sr=new U(0,B,S),Pr=new U(0,B,S),yn={px:_r,py:Rr,pz:xr,rx:Mr,ry:Sr,rz:Pr,sx:Ar,sy:Ha,sz:Er},it=m.ident(),An=m.ident(),En=m.ident(),Ze=m.ident(),_n=m.ident(),Nr=m.ident(),Rn=m.ident();function nt(e,r){var t=-r*Math.PI/180,i=Math.cos(t),n=Math.sin(t);return Ze[5]=i,Ze[6]=n,Ze[9]=-n,Ze[10]=i,Ze[12]=e[0],Ze[13]=e[1],Ze[14]=e[2],Ze}var ne=null,wr=0,he=null,ot=0,w={visible:false,px:new U(.24,B,S),py:new U(0,B,S),pz:new U(.02,B,S),rx:new U(0,B,S),ry:new U(-16,B,S),rz:new U(0,B,S),sc:new U(.72,B,S),lidDeg:new U(12,B,S),guideVisible:false,guideFrom:[0,.14,0],guideTo:[.24,.04,.02]};w.sx=w.sy=w.sz=w.sc;var xn=Oe(),Mn=ge(a.ARRAY_BUFFER,new Float32Array(300),a.DYNAMIC_DRAW);T(Ge,"aPos",3,20,0),T(Ge,"aPS",2,20,12),a.bindVertexArray(null);var lt=0;function si(e,r){var t=[],i=28,n=r[0]-e[0],o=r[2]-e[2],l=Math.max(e[1],r[1])+.088,s=[e[0]+n*.28,l,e[2]+o*.16],v=[e[0]+n*.72,l+.012,e[2]+o*.84];function f(W){var Q=1-W,C=Q*Q,te=W*W,ce=C*Q,ye=3*C*W,_e=3*Q*te,Ye=te*W;return[ce*e[0]+ye*s[0]+_e*v[0]+Ye*r[0],ce*e[1]+ye*s[1]+_e*v[1]+Ye*r[1],ce*e[2]+ye*s[2]+_e*v[2]+Ye*r[2]]}for(var c=[],h=0;h<=i;h++)c.push(f(h/i));for(var x=0;x<=i;x++){var _=x/i,p=c[x],g=c[Math.max(0,x-1)],R=c[Math.min(i,x+1)],J=ar([R[0]-g[0],R[1]-g[1],R[2]-g[2]]),V=ar(Vi(J,[.15,1,.25])),D=(.001+.0024*Math.sin(Math.PI*_))*(1-.65*_*_);t.push(p[0]+V[0]*D,p[1]+V[1]*D,p[2]+V[2]*D,_,1),t.push(p[0]-V[0]*D,p[1]-V[1]*D,p[2]-V[2]*D,_,-1)}var Z=new Float32Array(t);a.bindBuffer(a.ARRAY_BUFFER,Mn),a.bufferData(a.ARRAY_BUFFER,Z,a.DYNAMIC_DRAW),lt=Z.length/5}function ut(){he&&(z||q(function(){["static","lid"].forEach(function(e){var r=he[e];r&&(r.vao&&a.deleteVertexArray(r.vao),r.vbo&&a.deleteBuffer(r.vbo),r.ibo&&a.deleteBuffer(r.ibo))})}),he=null,w.visible=false,u.guestVisible=false,u.guestDisposedCount++)}var P={mode:b?"settled":"raw",cutY:1,showCage:false,singleRingOnly:false,crossLaserAlpha:1,scanPhase:0,ringPhase:0,invitePulse:0,invitePulseAnim:false,bodyTone:[.914,.886,.842],wireColor:[.29,.314,.353],wireStrength:.34,seamColor:[.114,.42,1]};function st(){ne&&(z||q(function(){ne.vao&&a.deleteVertexArray(ne.vao),ne.vbo&&a.deleteBuffer(ne.vbo),ne.ibo&&a.deleteBuffer(ne.ibo)}),ne=null,u.heroDisposedCount++)}var Sn=Oe(),Pn=ge(a.ARRAY_BUFFER,new Float32Array(256*4),a.DYNAMIC_DRAW);T(le,"aPos",3,16,0),T(le,"aKind",1,16,12),a.bindVertexArray(null);var vt=0,Nn=Oe(),ba=new Float32Array([0,0,-.008,4,0,0,-.008,4]),ft=[.114,.42,1],wn=ge(a.ARRAY_BUFFER,ba,a.DYNAMIC_DRAW);T(le,"aPos",3,16,0),T(le,"aKind",1,16,12),a.bindVertexArray(null);var ct=new Float32Array(256*4),ga=0;function Xe(e,r,t,i,n,o){e[r]=t,e[r+1]=i,e[r+2]=n,e[r+3]=o}function ta(e,r,t,i,n,o,l){Xe(ct,ga,e,r,t,l),Xe(ct,ga+4,i,n,o,l),ga+=8}var Fn=[[-1,-1],[1,-1],[1,1],[-1,1]];function vi(e,r,t){var i=L.CENTER_PEDESTAL,n=i?i.px.value:0,o=(i?i.py.value:0)+(tt[1]||.015),l=i?i.pz.value:0,s=.072,v=.056,f=.132,c=e<=.5?e*2:(1-e)*2,h=o+.01+c*(f-.016),x=t!==void 0?t:c;ga=0;for(var _=0;_<(r?1:2);_++)for(var p=r?.036+.022*x:.024+.044*((x+_*.5)%1),g=o+.0018+_*5e-4,R=0;R<16;R++){var J=R*Math.PI/8,V=(R+1)*Math.PI/8;ta(n+p*Math.cos(J),g,l+p*.8*Math.sin(J),n+p*Math.cos(V),g,l+p*.8*Math.sin(V),2)}if(!r){for(var D=.018,Z=0;Z<4;Z++){var W=Fn[Z],Q=n+W[0]*s,C=l+W[1]*v;ta(Q,o,C,Q,o+f,C,3),ta(Q,o,C,Q-W[0]*D,o,C,3),ta(Q,o,C,Q,o,C-W[1]*D,3),ta(Q,o+f,C,Q-W[0]*D,o+f,C,3),ta(Q,o+f,C,Q,o+f,C-W[1]*D,3)}var te=L.RAIL_COL_L,ce=L.RAIL_COL_R,ye=te?te.px.value:n-.103,_e=ce?ce.px.value:n+.103;ta(ye,h,l-.008,_e,h,l-.008,4)}a.bindBuffer(a.ARRAY_BUFFER,Pn),a.bufferSubData(a.ARRAY_BUFFER,0,ct,0,ga),vt=ga/4}var za=document.createElement("canvas");za.width=512,za.height=256;var Qe=za.getContext("2d"),Fr=a.createTexture();zr.push(Fr),a.bindTexture(a.TEXTURE_2D,Fr),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,za),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE);var Cn=Oe();ge(a.ARRAY_BUFFER,new Float32Array([-.028,-.014,0,0,1,.028,-.014,0,1,1,.028,.014,0,1,0,-.028,-.014,0,0,1,.028,.014,0,1,0,-.028,.014,0,0,0])),T(Le,"aPos",3,20,0),T(Le,"aUv",2,20,12),a.bindVertexArray(null);var Cr={text:"",anchor:"HS_ENGRAVE_ZONE",finish:"gunmetal"},Tn=Oe(),Ln=ge(a.ARRAY_BUFFER,new Float32Array(256*4),a.DYNAMIC_DRAW);T(le,"aPos",3,16,0),T(le,"aKind",1,16,12),a.bindVertexArray(null);var dt=0,K={visible:false,widthMm:1200,depthMm:320,t0:0,animating:false};function mt(e,r,t){var i=re((Number(e||1200)-600)/1800,0,1),n=re((Number(r||320)-250)/350,0,1),o=t!==void 0?re(t,.15,1):1;return{halfW:(.068+i*.026)*o,halfD:(.052+n*.022)*o,extX:(.082+i*.024)*o,extZ:(.094+n*.014)*o}}var We=new Float32Array(256*4);function fi(e,r,t){var i=mt(e,r,t),n=i.halfW,o=i.halfD,l=i.extX,s=i.extZ,v=Math.min(.074,n),f=Math.min(.056,o),c=0;function h(V,D,Z,W,Q,C){We[c++]=D,We[c++]=V,We[c++]=Z,We[c++]=C,We[c++]=W,We[c++]=V,We[c++]=Q,We[c++]=C}for(var x=-4;x<=4;x++){var _=x/4*v;h(.0151,_,-f,_,f,0)}for(var p=-3;p<=3;p++){var g=p/3*f;h(.0151,-v,g,v,g,0)}for(var R=-2;R<=2;R++){var J=R/2*l;h(.0014,J,-s,J,s,0)}h(.0014,-l,-s,l,-s,0),h(.0014,-l,s,l,s,0),h(.0185,-n,-o,n,-o,1),h(.0185,n,-o,n,o,1),h(.0185,n,o,-n,o,1),h(.0185,-n,o,-n,-o,1),a.bindBuffer(a.ARRAY_BUFFER,Ln),a.bufferSubData(a.ARRAY_BUFFER,0,We,0,c),dt=c/4}var ht=Object.create(null),Ve=false,ve=m.ident(),In=m.ident(),Dn=m.ident(),ci=[0,.3,.6],ya=1,ia=1;function Bn(e){if(!$)return[];var r=-e*Math.PI/180,t=m.mul(m.trs(Ee),m.rotX(r)),i=[];return[[-.14,0,0],[.14,0,0],[-.14,.007,.21],[.14,.007,.21]].forEach(function(n){i.push(m.point(t,n))}),i}var fe=null;function Un(){if(fe&&Array.isArray(fe.box))return fe.box;if(b){var e=-.22,r=.22,t=-.15,i=.15,n=ne?.04+(ne.bounds.max[1]-ne.bounds.min[1])*Ha.to:.215;if(K.visible){var o=mt(K.widthMm,K.depthMm,1);e=-Math.max(.22,o.extX+.04),r=Math.max(.22,o.extX+.04),t=-Math.max(.15,o.extZ+.03),i=Math.max(.15,o.extZ+.03)}else for(var l=1;l<=4;l++){var s=L["SAT_WING_0"+l];s&&(e=Math.min(e,s.px.to-.044*s.sx.to),r=Math.max(r,s.px.to+.044*s.sx.to),t=Math.min(t,s.pz.to-.047*s.sz.to),i=Math.max(i,s.pz.to+.047*s.sz.to),n=Math.max(n,s.py.to+.088*Math.max(s.sy.to,s.sz.to)))}return[[e,0,t],[r,0,t],[e,0,i],[r,0,i],[e,n,i],[r,n,i],[e,n,t],[r,n,t]]}var v=[[-.142,0,-.108],[.142,0,-.108],[-.142,0,.106],[.142,0,.106],[-.142,ha,.106],[.142,ha,.106],[-.142,ha,-.108],[.142,ha,-.108]];return v.concat(Bn(Be.to))}var Xa=.8,pt=0,bt=0,Wa={V:m.ident(),P:m.ident(),VP:m.ident(),eye:[0,0,0]};
const EMPTY_ANCHORS = Object.freeze([]);
const anchorNames = Object.keys(A.byName).filter(name => /^HS_/i.test(name));
const articulatedAnchors = anchorNames.map(name => {
  const node = A.byName[name];
  const point = [node.world[12], node.world[13], node.world[14]];
  let parent = node.parent;
  while (parent && !L[parent]) parent = A.byName[parent]?.parent;
  return {name, point: parent ? m.point(m.invert(A.byName[parent].world), point) : point, parent};
});
const centeredProjection = {x: 0, y: 0};
const focalVector = new Float64Array(4);
const focal = {x: 0, y: 0, targetX: 0, targetY: 0, startX: 0, startY: 0, start: null};
let projectedAnchors = EMPTY_ANCHORS;
let projectedWidth = 0, projectedHeight = 0;
function projectAnchors() {
  return j || z || rehostSuspended ? EMPTY_ANCHORS : projectedAnchors;
}
function setFocalBias(x, y) {
  if (j || z || d.ambient || !anchorNames.length || !Number.isFinite(x) || !Number.isFinite(y)) return false;
  if (d.modeKind === "bundle") {
    const desktop = !pe.matchMedia("(max-width: 959px)").matches;
    const wide = pe.matchMedia("(min-width: 2560px)").matches;
    x = desktop && x !== 0 ? (wide ? (tuning().wideBias ?? -.055) : (tuning().desktopBias ?? -.0675)) : 0;
    y = desktop ? -.025 : 0;
  } else if (pe.matchMedia("(min-width: 2560px)").matches) {
    x = re(x, -.055, .055);
  }
  const magnitude = Math.hypot(x, y);
  const limit = magnitude > .12 ? .12 / magnitude : 1;
  x *= limit;
  y *= limit;
  if (x === focal.targetX && y === focal.targetY) return true;
  focalVector.set([focal.x, focal.y, x, y]);
  Object.assign(focal, {targetX: x, targetY: y, startX: focal.x, startY: focal.y, start: k()});
  if (de()) Object.assign(focal, {x, y, start: null});
  Y();
  return true;
}
function stepFocalBias(time) {
  if (focal.start === null) return false;
  const elapsed = (time - focal.start) / 320;
  if (elapsed >= 1) {
    Object.assign(focal, {x: focal.targetX, y: focal.targetY, start: null});
    return false;
  }
  [focal.x, focal.y] = solve(stepCameraFocalBias,focalVector, time - focal.start);
  return true;
}
function publishAnchors() {
  if (d.ambient || !articulatedAnchors.length || !geometry.width) return;
  const next = articulatedAnchors.map(({name, point, parent}) => {
    const world = parent ? m.point(L[parent].world, point) : point;
    const [x, y] = solve(projectAnchorVectors,ve, world);
    return {name, x, y};
  });
  const changed = projectedWidth !== geometry.width || projectedHeight !== geometry.height ||
    next.some(({x, y}, index) => !projectedAnchors[index] ||
      Math.abs(x - projectedAnchors[index].x) > .0001 || Math.abs(y - projectedAnchors[index].y) > .0001);
  if (!changed) return;
  projectedWidth = geometry.width;
  projectedHeight = geometry.height;
  projectedAnchors = Object.freeze(next.map(anchor => Object.freeze(anchor)));
  if(source.isPointerActive)return;
  (d.eventTarget || y).dispatchEvent(new CustomEvent("sv:model-space:anchors", {
    bubbles: true,
    detail: Object.freeze({anchors: projectedAnchors, width: projectedWidth, height: projectedHeight})
  }));
}
function gt(e,bias=focal){var r=(Ua+aa)*Math.PI/180,t=da*Math.PI/180,i=Math.cos(r),n=Math.sin(r),o=Math.sin(t),l=Math.cos(t),s=Wa.eye,v=Wa.V,f=Wa.P;s[0]=Me.x+e*i*o,s[1]=Me.y+e*n,s[2]=Me.z+e*i*l,v[0]=l,v[4]=0,v[8]=-o,v[1]=-o*n,v[5]=i,v[9]=-l*n,v[2]=o*i,v[6]=n,v[10]=l*i;for(var c=0;c<3;c++)v[12+c]=-(v[c]*s[0]+v[4+c]*s[1]+v[8+c]*s[2]);var h=1/Math.tan((d.mobile?36:40)*Math.PI/360);return f[0]=h*ia/ya,f[5]=h,f[8]=-bt-2*bias.x,f[9]=-pt+2*bias.y*ya/ia,f[10]=6.02/-5.98,f[11]=-1,f[14]=.24/-5.98,f[15]=0,m.mul(f,v,Wa.VP),Wa}function yt(e,points=Un()){var r=gt(e,centeredProjection),t=9,i=-9,n=9,o=-9;return points.forEach(function(l){var s=m.xform(r.VP,l);t=Math.min(t,s[0]),i=Math.max(i,s[0]),n=Math.min(n,s[1]),o=Math.max(o,s[1])}),{w:(i-t)/2,h:(o-n)/2,cy:(o+n)/2,cx:(i+t)/2}}function $e(){var e=d.mobile?Number(fe&&fe.mobileFitPct||.8):Number(fe&&fe.desktopFitPct||d.desktopFitPct||.5),r=d.mobile?Number(fe&&fe.mobileFitHeightPct||.8):Number(fe&&fe.fitHeightPct||d.fitHeightPct||.8);
// The mechanism offsets its camera in NDC. Fit the configured view inside
// the desktop rail before applying the shell's additional focal movement.
const railFit = d.modeKind === "mto" && !d.ambient && geometry.width >= 2560 && fe?.centerBiasX < 0;
if (d.mobile && !b && !d.ambient) {
  e = .79 * pe.innerWidth / geometry.width;
  r = .96;
}
if (railFit) e = Math.min(e, 1780 / geometry.width);
const bounds=Un();bt=0,pt=0;for(var t=.15,i=4,n=0;n<28;n++){var o=(t+i)/2,l=yt(o,bounds);l.w>e||l.h>r?t=o:i=o}Xa=i;var s=yt(Xa,bounds);bt=Number((fe&&fe.centerBiasX!==void 0?fe.centerBiasX:d.centerBiasX)||0),pt=Number((fe&&fe.centerBiasY!==void 0?fe.centerBiasY:d.centerBiasY)||0)-s.cy;if (railFit) bt = -528 / geometry.width;
var v=yt(Xa,bounds);u.subjectWidthRatio=Number(v.w.toFixed(3)),u.subjectHeightRatio=Number(v.h.toFixed(3))}let rehostSuspended = false;
let resizePending = null;
let geometry = { width: 0, height: 0, left: 0, top: 0 };
let geometryFrame = 0;
let resizeCommit = 0;
let settleGeometry;
let geometryReady = Promise.resolve(false);

function suspendForRehost() {
  rehostSuspended = true;
  Rt();
}
function resumeAfterRehost() {
  if (!rehostSuspended || resizePending) return;
  rehostSuspended = false;
  Y();
}
function rehost(target, options) {
  if (!target || j || z) return false;
  Vr?.unobserve(y);
  suspendForRehost();
  dragEvent(false);
  if (F) {
    clearTimeout(F.liftTimer);
    F = null;
    Br = false;
  }
  y.setAttribute("data-sv-raf-state", "idle-paused");
  y = target;
  d = target === originalHost ? originalOptions : Object.assign({}, originalOptions, options);
  projectedAnchors = EMPTY_ANCHORS;
  Object.assign(focal, {x: 0, y: 0, targetX: 0, targetY: 0, start: null});
  portSlots = [];
  orbitMomentum = null;
  target.appendChild(M);
  resetGeometry();
  return true;
}
function returnToAmbient() { return rehost(originalHost); }
let sizeEpoch=0;
function resetGeometry() {
  sizeEpoch++;
  clearTimeout(resizeCommit);
  resizeCommit = 0;
  settleGeometry?.(false);
  geometryReady = new Promise(resolve => { settleGeometry = resolve; });
  resizePending = y;
  if (Vr) Vr.observe(y);
  else readGeometryLater();
}
function readGeometryLater() {
  if (geometryFrame || j || z) return;
  geometryFrame = pe.requestAnimationFrame(() => {
    geometryFrame = 0;
    if (!j && !z) updateGeometry();
  });
}
let geometryPixelRatio;
function updateGeometry(entry) {
  // ResizeObserver runs after layout. A scroll or an older browser schedules a
  // single position read for that frame, outside rendering and pointer events.
  if (j || z || (entry && entry.target !== y)) return;
  const bounds = y.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const pixelRatio = pe.devicePixelRatio || 1;
  const needsResize = resizePending || pixelRatio !== geometryPixelRatio ||
    bounds.width !== geometry.width || bounds.height !== geometry.height;
  geometryPixelRatio = pixelRatio;
  geometry = bounds;
  if (!needsResize) return;
  const epoch=++sizeEpoch,host=y;
  resizePending=host;
  const valid=()=>!j&&!z&&epoch===sizeEpoch&&host===y;
  const ceiling=u.breaker==="L1"?1:pe.innerWidth>=2560?1:d.mobile?1.5:1.75;
  const ratio=Math.min(pixelRatio,ceiling,3840/bounds.width,2160/bounds.height);
  const width=Math.max(64,Math.round(bounds.width*ratio));
  const height=Math.max(64,Math.round(bounds.height*ratio));
  clearTimeout(resizeCommit);
  resizeCommit=setTimeout(async()=>{
    resizeCommit=0;
    if(!valid())return;
    if(M.width!==width)measure("resize-width",()=>{M.width=width});
    // Drain preceding texture and shader commands before reallocating the 4K buffer.
    if(!restoring && width>=2560 && M.height!==height && a.fenceSync){
      const fence=a.fenceSync(a.SYNC_GPU_COMMANDS_COMPLETE,0);
      if(fence){
        a.flush();
        try {
          for(let n=0;n<6 && valid();n++){
            await nextModelPaint();
            if(!valid() || a.clientWaitSync(fence,0,0)!==a.TIMEOUT_EXPIRED)break;
          }
        } finally { if(!j&&!z)a.deleteSync(fence); }
      }
    }
    if(!restoring)await nextModelPaint();
    if(!valid())return;
    if(M.height!==height)measure("resize-height",()=>{M.height=height});
    if(!restoring)await nextModelPaint();
    if(!valid())return;
    measure("resize-fit",()=>{
      resizePending=null;
      rehostSuspended=false;
      Aa();
      settleGeometry?.(true);
      settleGeometry=null;
    });
  },0);
}
function Aa() {
  if (j || z || resizePending || rehostSuspended || !geometry.width) return;
  const { width, height } = geometry;
  const ceiling = u.breaker === "L1" ? 1 : pe.innerWidth>=2560 ? 1 : d.mobile ? 1.5 : 1.75;
  const ratio = Math.min(pe.devicePixelRatio || 1, ceiling, 3840 / width, 2160 / height);
  const nextWidth = Math.max(64, Math.round(width * ratio));
  const nextHeight = Math.max(64, Math.round(height * ratio));
  const resized = M.width !== nextWidth || M.height !== nextHeight || u.dpr !== ratio;
  ya = nextWidth;
  ia = nextHeight;
  if (M.width !== ya) M.width = ya;
  if (M.height !== ia) M.height = ia;
  M.setAttribute("data-sv-dpr-applied", String(ratio));
  M.setAttribute("data-sv-fov-deg", String(d.mobile ? 36 : 40));
  u.dpr = ratio;
  if (resized) $e();
  Y();
}
var di={"tabletop-object":{keyCol:[2.52,2.2,1.84],rimCol:[.36,.39,.44],sky:[.91,.89,.86],ground:[.46,.44,.41]},"express-custom":{keyCol:[2.72,2.34,1.9],rimCol:[.38,.36,.34],sky:[.95,.9,.84],ground:[.49,.43,.37]},"bespoke-mto":{keyCol:[2.38,2.22,2.08],rimCol:[.4,.45,.54],sky:[.89,.91,.95],ground:[.4,.43,.48]}},Se={key:H.key_light&&H.key_light.dir||[.35,.82,.45],keyCol:(H.key_light&&H.key_light.rgb_linear||[1,.86,.71]).map(function(e){return e*(H.key_light&&H.key_light.intensity||2.6)}),rim:H.rim_light_gunmetal&&H.rim_light_gunmetal.dir||[-.55,.35,-.75],rimCol:(H.rim_light_gunmetal&&H.rim_light_gunmetal.rgb_linear||[.62,.66,.74]).map(function(e){return e*(H.rim_light_gunmetal&&H.rim_light_gunmetal.intensity||.55)}),sky:[.93,.88,.8],ground:[.45,.41,.37],hemi:H.hemisphere_fill&&H.hemisphere_fill.intensity||.42},na=null;function Tr(e){var r=e.u;a.uniform3fv(r.uCam,ci),a.uniform3fv(r.uKeyDir,Se.key),a.uniform3fv(r.uKeyCol,Se.keyCol),a.uniform3fv(r.uRimDir,Se.rim),a.uniform3fv(r.uRimCol,Se.rimCol),a.uniform3fv(r.uSky,Se.sky),a.uniform3fv(r.uGround,Se.ground),a.uniform1f(r.uHemi,Se.hemi)}var Vn=[0,0,0],mi=m.ident();function hi(e,r){var t=Ne[e.bay],i=r||new Array(3);return i[0]=t[0],i[1]=t[1]+e.drop.value,i[2]=t[2],e.drag&&e.drag.pos&&(i[0]=e.drag.pos[0],i[2]=e.drag.pos[2]),i}function Yn(e,r){if(b){var t=ra[e.bay],i=Math.sin(e.angle.value);if(t&&Math.abs(i)>.001){for(var n=Math.cos(e.angle.value),o=1/0,l=0;l<va.length;l+=9)o=Math.min(o,va[l]*i+(va[l+1]-.003)*n+.003);var s=(o+t.mountLocal[1]-t.padTop)*t.scale+e.lift.value+Math.cos(t.pitch)*e.drop.value;u.flipMinClearanceMm=Math.min(u.flipMinClearanceMm,s*1e3),s<0&&u.flipClipViolations++}return}var v=e.angle.value,f=e.lift.value,c=Math.abs(Math.sin(v))>.001;if(!(!c&&f<1e-5)){var h=Ne[e.bay],x=.003,_=.036,p=.003,g=999;[[-_,-p],[_,-p],[-_,p],[_,p]].forEach(function(R){var J=R[0]*Math.cos(v)-R[1]*Math.sin(v),V=R[0]*Math.sin(v)+R[1]*Math.cos(v)+x+(r[1]-h[1])+f,D=r[0]-h[0]+J,Z=Math.abs(r[0]-h[0])<.001&&Math.abs(r[2]-h[2])<.001;if(Z){if(V<.0285)g=Math.min(g,(.04-Math.abs(D))*1e3),c&&(g=Math.min(g,Math.max(0,V*1e3)));else if(c){var W=V-.0285;g=Math.min(g,Math.hypot(Math.max(0,.04-Math.abs(D)),W)*1e3+3.5)}(V<-1e-6||V<.0285&&Math.abs(D)>.04)&&u.flipClipViolations++}}),g<999&&(u.flipMinClearanceMm=Math.min(u.flipMinClearanceMm,Number(g.toFixed(2))))}}function Gn(e){if(e<=.001)return{stage:0,viewport:0};for(var r=0,t=0;t<Re.length;t+=18){var i=m.xform(ve,[Re[t],Re[t+1],Re[t+2]]),n=m.xform(ve,[Re[t+6],Re[t+7],Re[t+8]]),o=m.xform(ve,[Re[t+12],Re[t+13],Re[t+14]]);r+=Math.abs((n[0]-i[0])*(o[1]-i[1])-(o[0]-i[0])*(n[1]-i[1]))/2*2}var l=r/4,s=geometry,v=l*(s.width*s.height)/Math.max(1,pe.innerWidth*pe.innerHeight);return{stage:Number((l*100).toFixed(2)),viewport:Number((v*100).toFixed(2))}}var Ea=0,_a=false,Lr=0,Ra=0,oa=new Float64Array(30),la=0,xa=0,Ir=0,we={l1:0,l2:0},Je=null,Dr=(d.stageId||"sv-msp-3d")+"-"+Math.random().toString(36).slice(2,6),At=Number(d.tactile&&d.tactile.flip&&d.tactile.flip.min_lift_mm_before_rotation||46)*sa,Et=Number(d.tactile&&d.tactile.flip&&d.tactile.flip.lift_mm||48)*sa,ja=new U(0,B,S*3),Ka=new U(0,B,S*3),pi=[Ue,et,ke,He,ze,Ar,Ha,Er,_r,Rr,xr,Mr,Sr,Pr,w.px,w.py,w.pz,w.rx,w.ry,w.rz,w.sc,w.lidDeg,ja,Ka];function scheduleBeat(callback,delay=0){
  if(j||z)return ()=>{};
  const job={callback,at:k()+delay};
  beats.add(job);
  Y();
  return ()=>beats.delete(job);
}
function renderTick(time){
  if(beats.size)for(const job of Array.from(beats)){
    if(time>=job.at&&beats.delete(job))job.callback(time);
  }
  if(beats.size)Lr=time;
  return _t(time)||beats.size>0;
}
function _t(e){if(j||z)return false;for(var r=e||k(),t=advanceOrbit(r),lidMoving=stepLid(Be,r),i=0;i<pi.length;i++)t=pi[i].step(r)||t;t=t||lidMoving;if(da=ja.value,aa=Ka.value,Me.x=ke.value,Me.y=He.value,Me.z=ze.value,na){var n=re((r-na.t0)/260,0,1);["keyCol","rimCol","sky","ground"].forEach(function(N){for(var Ce=0;Ce<3;Ce++)Se[N][Ce]=er(na.from[N][Ce],na.to[N][Ce],n)}),n>=1?na=null:t=true}for(var o=0;o<ni.length;o++){var l=ni[o];t=advanceAxis(l.px,r)||t,t=advanceAxis(l.py,r)||t,t=advanceAxis(l.pz,r)||t,t=l.rx.step(r)||t,t=l.ry.step(r)||t,t=l.rz.step(r)||t,t=advanceAxis(l.sx,r)||t,t=advanceAxis(l.sy,r)||t,t=advanceAxis(l.sz,r)||t;var s=l.visible!==false&&!(l.parentArt&&L[l.parentArt]&&L[l.parentArt].visible===false),v=L[l.parentArt];at(l,v?l.local:l.world),v&&m.mul(v.world,l.local,l.world),Oa.set(s?l.world:gn,l.idx*16)}if(b){for(var f=0;f<4;f++){var c=ra[f],h=c&&L[c.wingName];h&&(oi(h.world,c.mountLocal,Ne[f]),oi(h.world,c.hsLocal,mr[f]),c.pitch=h.rx.value*Math.PI/180,c.yaw=h.ry.value*Math.PI/180,c.scale=re((h.sx.value+h.sz.value)*.5,0,2))}if(P.showCage&&!de()&&(P.scanPhase=r%1200/1200,P.ringPhase=r%900/900,vi(P.scanPhase,!!P.singleRingOnly,P.ringPhase),t=true),K.visible&&K.animating&&!de()){var x=re((r-K.t0)/360,0,1);fi(K.widthMm,K.depthMm,.2+.8*x),x>=1?K.animating=false:t=true}if(P.invitePulseAnim&&!de()){const elapsed=re((r-P.inviteStart)/390,0,1);P.invitePulseAnim=elapsed<1;var _=Math.sin(elapsed*Math.PI);P.invitePulse=.25+.6*_,u.invitePulse=Number(P.invitePulse.toFixed(3)),t=true}}ae.forEach(function(card) {
  if (card.staggerUntil && r >= card.staggerUntil) card.staggerUntil = 0;
  if (card.snap) {
    const age = r - card.snap.start;
    card.drop.jump(solve(stepSlotSpring,card.snap.state, age));
    const peak = tuning().seamPeakMs ?? 220;
    card.seam = age < 180 || age >= 420 ? -1 :
      age <= peak ? (age-180)/(6*(peak-180)) : (1+5*(age-peak)/(420-peak))/6;
    if (age < 420) t = true;
    else card.snap = null;
  }
  t = card.lift.step(r) || t;
  t = card.angle.step(r) || t;
  t = card.drop.step(r) || t;
  const flip = card.flipPending;
  if (!flip) { card.glint = 0; return; }
  // Drive pickup, rotation and landing from one timestamp, even on dropped frames.
  if (flip.pickup != null) {
    const elapsed = Math.max(0,r-flip.pickup);
    const smooth = x => x*x*(3-2*x);
    const rest = !b && Math.cos(flip.to)<0 ? .006 : 0;
    const [angle,glint] = solve(stepCardFlip,flip.state,elapsed-80);
    card.angle.jump(angle);
    card.glint = glint;
    card.lift.jump(elapsed<80 ? flip.from+(Et-flip.from)*smooth(elapsed/80)
      : Et+(rest-Et)*smooth(re((elapsed-420)/48,0,1)));
    if (elapsed>=468) card.flipPending=null;
    else t=true;
    return;
  }
  if (!flip.state && card.lift.value >= At) {
    flip.start = r;
    flip.state = new Float64Array([card.angle.value, flip.to]);
  }
  if (flip.state) {
    const [angle, glint] = solve(stepCardFlip,flip.state, r - flip.start);
    card.angle.jump(angle);
    card.glint = glint;
    if (r - flip.start >= 340) {
      card.flipPending = null;
      if (!card.drag) card.lift.set(!b && Math.cos(angle)<0 ? .006 : 0, r);
    }
  }
  t = true;
});t=stepFocalBias(r)||t;var p=gt(Xa*Ue.value);In=p.V,Dn=p.P,ve=p.VP,ci=p.eye,publishAnchors(),a.viewport(0,0,ya,ia),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),u.drawCalls=0,u.triangles=0;var g=0,R=L.CENTER_PEDESTAL,J=R?R.sx.value:1,V=R?R.sz.value:1;Xe(fa,0,R?R.px.value:0,R?R.pz.value:0,(b?.128:.15)*J,(b?.112:.118)*V),Xe(ca,0,.1,.34,2e-4,0),g=1,b||(a.enable(a.BLEND),a.blendFunc(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA),a.disable(a.DEPTH_TEST),a.depthMask(false),a.useProgram(ie.p),a.uniformMatrix4fv(ie.u.uVP,false,ve),a.bindVertexArray(Kr),a.bindBuffer(a.ARRAY_BUFFER,Ca),a.bufferSubData(a.ARRAY_BUFFER,0,fa),a.bindBuffer(a.ARRAY_BUFFER,Ta),a.bufferSubData(a.ARRAY_BUFFER,0,ca),a.drawArraysInstanced(a.TRIANGLES,0,6,1),u.drawCalls++,u.triangles+=2),a.disable(a.BLEND),a.enable(a.DEPTH_TEST),a.depthMask(true),a.enable(a.CULL_FACE),a.cullFace(a.BACK),a.useProgram(E.p),Tr(E),a.uniformMatrix4fv(E.u.uVP,false,ve);var D=1,Z=-1;if(Ya.active){var W=(r-Ya.t0)/Ya.ms;W>=1?Ya.active=false:(Z=W,D=1+4*Math.sin(Math.PI*W),t=true)}const wave=source.getBudget().waveWeight/100;
const speed = orbitMomentum ? Math.abs(orbitMomentum.state[2])*Math.exp(-.014*(r-orbitMomentum.start)) : Math.abs(F?.vYaw||0);
const pulse = re(1-(r-vernierStart)/200,0,1);
const breath = cavity ? re(1-(r-cavity.start)/260,0,1) : 0;
if (pulse || breath) t=true;
a.uniform4f(E.u.uFeedback,wave*(tuning().grazing ?? .075)*(.25+.75*Math.min(1,speed/130)),pulse,L.RAIL_CURSOR_L?.idx||0,L.RAIL_CURSOR_R?.idx||0);
a.uniform3f(E.u.uCavity,cavity?.x||0,cavity?.z||0,breath);
if(a.uniform1f(E.u.uStudioSurface,b?1:0),a.uniform1f(E.u.uEmGain,$?1:D),a.uniform1f(E.u.uCrestSweep,$?-1:Z),E.u.uInvitePulse&&a.uniform1f(E.u.uInvitePulse,b?Number(P.invitePulse||0):0),a.uniformMatrix4fv(E.u.uModel,false,mi),E.u.uNodeMats&&a.uniformMatrix4fv(E.u.uNodeMats,false,Oa),a.bindVertexArray(rr.vao),a.drawElements(a.TRIANGLES,rr.count,rr.type,0),u.drawCalls++,u.triangles+=rr.count/3,Fa.count>0){var Q=nt(Ee,Be.value);a.uniformMatrix4fv(E.u.uModel,false,Q),a.uniform1f(E.u.uEmGain,D),a.uniform1f(E.u.uCrestSweep,Z),E.u.uInvitePulse&&a.uniform1f(E.u.uInvitePulse,0),a.bindVertexArray(Fa.vao),a.drawElements(a.TRIANGLES,Fa.count,Fa.type,0),u.drawCalls++,u.triangles+=Fa.count/3}var C=null;if(ne){var te=R?R.world:mi;at(yn,it);for(var ce=0;ce<3;ce++)it[12+ce]+=tt[ce];C=m.mul(te,it,An);var ye=P.mode==="phase_b_sintering"?1:P.mode==="settled"?2:0;ye===1&&(a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),t=true),a.useProgram(G.p),Tr(G),a.uniformMatrix4fv(G.u.uVP,false,ve),a.uniformMatrix4fv(G.u.uModel,false,C),a.uniform1i(G.u.uFabMode,ye),a.uniform1f(G.u.uPrintCutY,Number(P.cutY));for(var _e=ne.bounds.min,Ye=ne.bounds.max,qe=1e9,Fe=-1e9,I=0;I<8;I++){var je=C[1]*(I&1?Ye[0]:_e[0])+C[5]*(I&2?Ye[1]:_e[1])+C[9]*(I&4?Ye[2]:_e[2])+C[13];qe=Math.min(qe,je),Fe=Math.max(Fe,je)}heroRange=[qe,Math.max(qe+.01,Fe)];if(a.uniform1f(G.u.uHeroMinY,qe),a.uniform1f(G.u.uHeroMaxY,Math.max(qe+.01,Fe)),a.uniform3fv(G.u.uBodyTone,P.bodyTone),a.uniform3fv(G.u.uWireColor,P.wireColor),a.uniform1f(G.u.uWireStrength,Number(P.wireStrength)),a.uniform3fv(G.u.uSeamColor,P.seamColor),a.uniform1f(G.u.uScanPhase,Number(P.scanPhase||0)),G.u.uCutBand&&a.uniform1f(G.u.uCutBand,.0012/(heroRange[1]-heroRange[0])),G.u.uCrossLaserAlpha&&a.uniform1f(G.u.uCrossLaserAlpha,Number(P.crossLaserAlpha)),a.bindVertexArray(ne.vao),a.drawElements(a.TRIANGLES,ne.count,ne.type,0),u.drawCalls++,u.triangles+=ne.count/3,ye===1&&a.disable(a.BLEND),ye===1&&d.tier==="r3"&&u.breaker==="none"&&P.crossLaserAlpha>.05&&!de()){var wt=er(qe,Math.max(qe+.01,Fe),re(Number(P.cutY),0,1)),Yr=L.RAIL_COL_L,Gr=L.RAIL_COL_R,Ft=Yr?Yr.px.value:-.103,Ct=Gr?Gr.px.value:.103;a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),a.depthMask(false),a.useProgram(le.p),a.uniformMatrix4fv(le.u.uVP,false,ve),a.uniform3fv(le.u.uGridCol,ft),a.uniform3fv(le.u.uSeamCol,ft),a.bindVertexArray(Nn),a.bindBuffer(a.ARRAY_BUFFER,wn),ba[0]=Ft,ba[4]=Ct,ba[1]=ba[5]=wt,a.bufferSubData(a.ARRAY_BUFFER,0,ba),a.drawArrays(a.LINES,0,2),u.drawCalls++,a.depthMask(true),a.disable(a.BLEND)}}if(b&&he&&w.visible){var $a=En;if(at(w,$a),a.useProgram(E.p),Tr(E),a.uniformMatrix4fv(E.u.uVP,false,ve),a.uniform1f(E.u.uStudioSurface,0),a.uniform1f(E.u.uEmGain,1),a.uniform1f(E.u.uCrestSweep,-1),E.u.uInvitePulse&&a.uniform1f(E.u.uInvitePulse,0),E.u.uNodeMats&&a.uniformMatrix4fv(E.u.uNodeMats,false,Oa),a.uniformMatrix4fv(E.u.uModel,false,$a),a.bindVertexArray(he.static.vao),a.drawElements(a.TRIANGLES,he.static.count,he.static.type,0),u.drawCalls++,u.triangles+=he.static.count/3,he.lid&&he.lid.count>0){var Tt=m.mul($a,nt(he.hingeT,w.lidDeg.value),_n);a.uniformMatrix4fv(E.u.uModel,false,Tt),a.bindVertexArray(he.lid.vao),a.drawElements(a.TRIANGLES,he.lid.count,he.lid.type,0),u.drawCalls++,u.triangles+=he.lid.count/3}u.guestVisible=true,u.guestLidDeg=Number(w.lidDeg.value.toFixed(2))}else u.guestVisible=false;a.disable(a.CULL_FACE);var xe=0;ae.forEach(function(N){if(!(!N.visible||N.staggerUntil)){var Ce=b&&ra[N.bay],qa=Ce?Ce.scale:1;if(!(b&&qa<.03)){var ua=hi(N,Vn);Yn(N,ua);var Li=qr[N.bay]?.012:0;Xe(Xr,xe*4,ua[0],ua[1]+Li,ua[2],N.angle.value),Xe(Wr,xe*4,N.bay,6+N.bay,N.lift.value,qa),Xe(jr,xe*4,(Ce?Ce.pitch:presentation(N))+(N.drag?.tilt||0),Ce?Ce.yaw:0,N.seam??-1,N.glint||0);var Eo=N.lift.value*9+(N.drag?.25:0),_o=N.drag&&N.drag.pos&&(Math.abs(N.drag.pos[0]-Ne[N.bay][0])>.04||Math.abs(N.drag.pos[2]-Ne[N.bay][2])>.043);Xe(fa,g*4,ua[0],ua[2],.036*qa,.039*qa),Xe(ca,g*4,.06+Eo*.5,re(.3-(N.lift.value+Li)*3.2,.06,.3)*qa,(_o?ha:ua[1])+4e-4,0),g++,xe++}}}),u.instanceCount=xe,u.satelliteDrawCalls=b&&xe?1:0,b&&g>0&&(a.enable(a.BLEND),a.blendFunc(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA),a.enable(a.DEPTH_TEST),a.depthMask(false),a.enable(a.POLYGON_OFFSET_FILL),a.polygonOffset(-1,-2),a.useProgram(ie.p),a.uniformMatrix4fv(ie.u.uVP,false,ve),a.bindVertexArray(Kr),a.bindBuffer(a.ARRAY_BUFFER,Ca),a.bufferSubData(a.ARRAY_BUFFER,0,fa),a.vertexAttribPointer(ie.a("iRect"),4,a.FLOAT,false,16,0),a.bindBuffer(a.ARRAY_BUFFER,Ta),a.bufferSubData(a.ARRAY_BUFFER,0,ca),a.vertexAttribPointer(ie.a("iParam"),4,a.FLOAT,false,16,0),a.drawArraysInstanced(a.TRIANGLES,0,6,g),u.drawCalls++,u.triangles+=2*g,a.disable(a.POLYGON_OFFSET_FILL),a.disable(a.BLEND),a.depthMask(true)),xe&&(b||(a.enable(a.BLEND),a.blendFunc(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA),a.depthMask(false),a.enable(a.POLYGON_OFFSET_FILL),a.polygonOffset(-1,-2),a.useProgram(ie.p),a.uniformMatrix4fv(ie.u.uVP,false,ve),a.bindVertexArray(Kr),a.bindBuffer(a.ARRAY_BUFFER,Ca),a.bufferSubData(a.ARRAY_BUFFER,0,fa),a.bindBuffer(a.ARRAY_BUFFER,Ta),a.bufferSubData(a.ARRAY_BUFFER,0,ca),a.vertexAttribDivisor(ie.a("iRect"),1),a.bindBuffer(a.ARRAY_BUFFER,Ca),a.vertexAttribPointer(ie.a("iRect"),4,a.FLOAT,false,16,16),a.bindBuffer(a.ARRAY_BUFFER,Ta),a.vertexAttribPointer(ie.a("iParam"),4,a.FLOAT,false,16,16),a.drawArraysInstanced(a.TRIANGLES,0,6,g-1),u.drawCalls++,u.triangles+=2*(g-1),a.bindBuffer(a.ARRAY_BUFFER,Ca),a.vertexAttribPointer(ie.a("iRect"),4,a.FLOAT,false,16,0),a.bindBuffer(a.ARRAY_BUFFER,Ta),a.vertexAttribPointer(ie.a("iParam"),4,a.FLOAT,false,16,0),a.disable(a.POLYGON_OFFSET_FILL),a.disable(a.BLEND),a.depthMask(true)),a.useProgram(ee.p),Tr(ee),a.uniformMatrix4fv(ee.u.uVP,false,ve),a.uniform1f(ee.u.uTiles,or),a.uniform3fv(ee.u.uRim,[.25,.24,.235]),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,Qr),a.uniform1i(ee.u.uAtlas,0),a.bindVertexArray(on),a.bindBuffer(a.ARRAY_BUFFER,ln),a.bufferSubData(a.ARRAY_BUFFER,0,Xr,0,xe*4),a.bindBuffer(a.ARRAY_BUFFER,un),a.bufferSubData(a.ARRAY_BUFFER,0,Wr,0,xe*4),a.bindBuffer(a.ARRAY_BUFFER,sn),a.bufferSubData(a.ARRAY_BUFFER,0,jr,0,xe*4),a.drawElementsInstanced(a.TRIANGLES,tr.length,a.UNSIGNED_SHORT,0,xe),u.drawCalls++,u.triangles+=u.trisPerCard*xe);var Ja=0,Fi=0;if(Va.active){var Lt=(r-Va.t0)/Va.ms;Lt>=1?Va.active=false:(Ja=Math.sin(Math.PI*Lt)*.9,Fi=(.5+Lt)%1,t=true)}var It=et.value*(u.breaker==="L1"?.6:1);if(It>.002||Ja>.002){a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE),a.depthMask(false),a.useProgram(be.p),a.uniformMatrix4fv(be.u.uVP,false,ve),a.uniform1f(be.u.uBase,It),a.uniform1f(be.u.uHead,Fi),a.uniform1f(be.u.uAmp,Ja),a.uniform3fv(be.u.uSeam,[.06,.32,1]),a.bindVertexArray(vn),a.drawArrays(a.TRIANGLES,0,Zt),u.drawCalls++,u.triangles+=Zt/3,a.depthMask(true),a.disable(a.BLEND);var Dt=Gn(Math.max(It,Ja));Ja>.002&&(u.glowStagePct=Math.max(u.glowStagePct,Dt.stage),u.glowViewportPct=Math.max(u.glowViewportPct,Dt.viewport)),u.glowNowStagePct=Dt.stage}if(C&&(Cr.text||ma.active)){var Ci=-1;if(ma.active){var Ti=(r-ma.t0)/ma.ms;Ti>=1?ma.active=false:(Ci=Ti,t=true)}var Bt=ne.anchors.HS_ENGRAVE_ZONE||[0,.08,.043];Nr[12]=Bt[0],Nr[13]=Bt[1],Nr[14]=Bt[2]+.0025;var go=m.mul(C,Nr,Rn);a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),a.depthMask(false),a.useProgram(Le.p),a.uniformMatrix4fv(Le.u.uVP,false,ve),a.uniformMatrix4fv(Le.u.uModel,false,go),a.uniform1f(Le.u.uSweepProg,Ci),a.uniform1f(Le.u.uAlpha,Cr.text?.92:0),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,Fr),a.uniform1i(Le.u.uEngraveTex,0),a.bindVertexArray(Cn),a.drawArrays(a.TRIANGLES,0,6),u.drawCalls++,u.triangles+=2,a.depthMask(true),a.disable(a.BLEND)}if(K.visible&&dt>0&&(a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),a.depthMask(false),a.useProgram(le.p),a.uniformMatrix4fv(le.u.uVP,false,ve),a.uniform3fv(le.u.uGridCol,[.31,.38,.47]),a.uniform3fv(le.u.uSeamCol,[.11,.42,1]),a.bindVertexArray(Tn),a.drawArrays(a.LINES,0,dt),u.drawCalls++,a.depthMask(true),a.disable(a.BLEND)),P.showCage&&vt>0&&(a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),a.depthMask(false),a.useProgram(le.p),a.uniformMatrix4fv(le.u.uVP,false,ve),a.uniform3fv(le.u.uGridCol,[.36,.42,.5]),a.uniform3fv(le.u.uSeamCol,P.seamColor),a.bindVertexArray(Sn),a.drawArrays(a.LINES,0,vt),u.drawCalls++,a.depthMask(true),a.disable(a.BLEND)),w.guideVisible&&lt>0){if(he){var Ut=w.sc.value,yo=m.point(m.composeTRS([w.px.value,w.py.value,w.pz.value],[w.rx.value,w.ry.value,w.rz.value],[Ut,Ut,Ut]),[0,.012,.047]);si(w.guideFrom,yo)}a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA),a.depthMask(false),a.useProgram(Ge.p),a.uniformMatrix4fv(Ge.u.uVP,false,ve),a.uniform1f(Ge.u.uHead,r%1280/1280),a.uniform3fv(Ge.u.uCol,ft),a.bindVertexArray(xn),a.drawArrays(a.TRIANGLE_STRIP,0,lt),u.drawCalls++,a.depthMask(true),a.disable(a.BLEND),t=true}if(a.bindVertexArray(null),u.lidDeg=Number(Be.value.toFixed(2)),Ra){var Or=r-Ra;u.lastFrameMs=Number(Or.toFixed(2)),Or<250&&(Ir+=Or-oa[xa],oa[xa]=Or,xa=(xa+1)%oa.length,la=Math.min(oa.length,la+1));var Ao=Ir/Math.max(1,la);u.fps=Math.round(1e3/Math.max(1,d.simulatedFrameMs||Ao)),On(r),d.simulatedFrameMs&&(t=true)}return Ra=r,(t||Br)&&(Lr=r),t}function On(e){if(!(la<20&&!d.simulatedFrameMs)){var r=u.fps;r<24?(we.l2=we.l2||e,e-we.l2>900&&u.breaker!=="L2"&&(u.breaker="L2",q(function(){d.onBreaker&&d.onBreaker("L2")}))):we.l2=0,r<36&&u.breaker==="none"?(we.l1=we.l1||e,e-we.l1>600&&(u.breaker="L1",Aa(),q(function(){d.onBreaker&&d.onBreaker("L1")}))):r>=36&&(we.l1=0)}}function Rt(){_a=false,Ra=0,oa.fill(0),xa=Ir=la=0,Je&&(q(Je),Je=null),Ea&&pe.cancelAnimationFrame&&(pe.cancelAnimationFrame(Ea),Ea=0),q(function(){pe.SVFrameClock&&pe.SVFrameClock.setInteractionActive&&pe.SVFrameClock.setInteractionActive(false,Dr)}),source.afterPointer("raf-state",()=>{if(!j&&!z&&!_a)y.setAttribute("data-sv-raf-state","idle-paused")})}function xt(e){if(j||z){Rt();return}var r=e||k(),t=renderTick(r),i=pe.SVFrameClock;if(i&&typeof i.setInteractionActive=="function"){var n=!!(t||Br);i.setInteractionActive(n,Dr),typeof i.priorityYield=="function"&&q(function(){i.priorityYield(n)})}if(!beats.size&&r-Lr>Di||!t&&!Br){u.idleDelayMs=r-Lr,Rt();return}Je||(Ea=pe.requestAnimationFrame(xt))}function kn(e){Ea=0,xt(e)}function Y(){if(restoring)return;if(!(j||z||rehostSuspended||resizePending||!geometry.width)){Lr=k();if(!source.isPointerActive&&!_a)y.setAttribute("data-sv-raf-state","running");var shared=pe[Symbol.for("spacevanta.frame.v2")];if(shared){if(!_a){u.usingFrameClock=true;_a=true;Ra=0;Je=shared.animate(timestamp=>{if(j||z||(!beats.size&&timestamp-Lr>=Di)){u.idleDelayMs=timestamp-Lr;Rt();return false}const moving=renderTick(timestamp);
if(!moving&&!Br){Rt();return false}
return true})}return}var e=pe.SVFrameClock;if(e&&typeof e.subscribe=="function"&&!de()){u.usingFrameClock=true,typeof e.setInteractionActive=="function"&&e.setInteractionActive(true,Dr),_a?typeof e.poke=="function"&&e.poke():(_a=true,Ra=0,Je=e.subscribe(Dr,function(r,t){xt(t||k())},{priority:"spatial-3d"}));return}u.usingFrameClock=false,_a||(_a=true,Ra=0,Ea=pe.requestAnimationFrame(kn))}}function Ie(e){var r=m.xform(ve,e),t=geometry;return[t.left+(r[0]*.5+.5)*t.width,t.top+(1-(r[1]*.5+.5))*t.height,r[2]]}function bi(e){e=e.slice().sort(function(l,s){return l[0]-s[0]||l[1]-s[1]});function r(l,s,v){return(s[0]-l[0])*(v[1]-l[1])-(s[1]-l[1])*(v[0]-l[0])}var t=[],i=[];e.forEach(function(l){for(;t.length>=2&&r(t[t.length-2],t[t.length-1],l)<=0;)t.pop();t.push(l)});for(var n=e.length-1;n>=0;n--){for(var o=e[n];i.length>=2&&r(i[i.length-2],i[i.length-1],o)<=0;)i.pop();i.push(o)}return i.pop(),t.pop(),t.concat(i)}function Mt(e,r,t){for(var i=false,n=0,o=t.length-1;n<t.length;o=n++){var l=t[n][0],s=t[n][1],v=t[o][0],f=t[o][1];s>r!=f>r&&e<(v-l)*(r-s)/(f-s+1e-9)+l&&(i=!i)}return i}function Za(e){var r=hi(e),t=[],i=b&&ra[e.bay],n=i?Math.max(.05,i.scale):1,o=Math.cos(i?i.pitch:presentation(e)),l=Math.sin(i?i.pitch:presentation(e)),s=i?Math.cos(i.yaw):1,v=i?Math.sin(i.yaw):0;return[-.036,.036].forEach(function(f){[0,.006].forEach(function(c){[-.039,.039].forEach(function(h){var x=e.angle.value,_=c-.003,p=f*Math.cos(x)-_*Math.sin(x),g=f*Math.sin(x)+_*Math.cos(x)+.003,R=p*n,J=(g*o-h*l)*n,V=(g*l+h*o)*n,D=R*s+V*v,Z=J,W=-R*v+V*s;t.push(Ie([r[0]+D+l*v*e.lift.value,r[1]+Z+o*e.lift.value,r[2]+W+l*s*e.lift.value]))})})}),bi(t)}function Ma(e){var r=mr[e],t=[],i=b&&ra[e],n=i?Math.max(.05,i.scale):1;if(b&&i&&Math.abs(i.pitch)>.3){var o=ae[e];if(o&&o.visible)return Za(o)}return[[-.044*n,-.047*n],[.044*n,-.047*n],[.044*n,.047*n],[-.044*n,.047*n]].forEach(function(l){t.push(Ie([r[0]+l[0],r[1],r[2]+l[1]]))}),t}function Qa(e){var r=1e9,t=-1e9;return e.forEach(function(i){r=Math.min(r,i[0]),t=Math.max(t,i[0])}),t-r}function Hn(){var e=L.CENTER_PEDESTAL,r=e?e.px.value:0,t=e?e.py.value:0,i=e?e.pz.value:0,n=[];return[[-.11,-.11],[.11,-.11],[.11,.11],[-.11,.11]].forEach(function(o){n.push(Ie([r+o[0],t,i+o[1]])),n.push(Ie([r+o[0],t+.14,i+o[1]]))}),bi(n)}function gi(e,r){for(var t=0;t<ae.length;t++){var i=ae[t];if(i.visible&&Mt(e,r,Za(i)))return{type:"card",bay:i.bay}}for(var n=b?4:6,o=0;o<n;o++)if(!(b&&ae[o]&&!ae[o].visible)){var l=Ma(o),s=l.reduce(function(g,R){return g+R[0]},0)/4,v=l.reduce(function(g,R){return g+R[1]},0)/4;if(Mt(e,r,l)||Math.abs(e-s)<22&&Math.abs(r-v)<22)return{type:"bay",bay:o}}var f=A.byName.HS_SV_CREST;if(f){var c;if($){var h=nt(Ee,Be.value),x=m.point(m.invert($.world),[f.world[12],f.world[13],f.world[14]]);c=Ie(m.point(h,x))}else L.CENTER_PEDESTAL?c=Ie(m.point(L.CENTER_PEDESTAL.world,ui)):c=Ie([f.world[12],f.world[13],f.world[14]]);if(Math.hypot(e-c[0],r-c[1])<Math.max(26,Qa(Ma(1))*.4))return{type:"crest"}}if(b&&Mt(e,r,Hn()))return{type:"pedestal"};var _=A.byName.HS_LID_SEAM;if(_){var p=Ie([_.world[12],_.world[13],_.world[14]]);if(Math.abs(e-p[0])<80&&Math.abs(r-p[1])<22)return{type:"lid"}}return null}function zn(e,r,t){var i=geometry;if(!i.width||!i.height)return null;var n=(e-i.left)/i.width*2-1,o=1-(r-i.top)/i.height*2,l=m.invert(ve),s=m.xform(l,[n,o,-1]),v=m.xform(l,[n,o,1]),f=[v[0]-s[0],v[1]-s[1],v[2]-s[2]];if(Math.abs(f[1])<1e-9)return null;var c=(t-s[1])/f[1];return[s[0]+f[0]*c,t,s[2]+f[2]*c]}let lastBayProjection;
function bayProjection() {
  if(lastBayProjection?.matrix===ve&&lastBayProjection.geometry===geometry)return lastBayProjection;
  let minimum=Infinity;
  for(let bay=0;bay<6;bay++){
    const points=Ma(bay);
    const ys=points.map(point=>point[1]);
    minimum=Math.min(minimum,Qa(points),Math.max(...ys)-Math.min(...ys));
  }
  lastBayProjection={matrix:ve,geometry,touch:Math.round(Math.max(44,minimum)),raw:Math.round(minimum)};
  return lastBayProjection;
}
var Sa=d.guard||{yaw_sensitivity_rad_per_px:.0038,yaw_clamp_deg:[-24,24],pitch_clamp_deg:[-8,10],drag_deadzone_px:10},Pa=d.tactile||{},Br=false,F=null,St=new Float64Array(8),Pt=new Float64Array(8);let orbitMomentum = null;
function orbitLimits(axis) {
  if (d.ambient) return [-2.5, 2.5];
  return axis === 0 ? Sa.yaw_clamp_deg : Sa.pitch_clamp_deg;
}
function orbitBy(deltaX, deltaY, now) {
  const sensitivity = source.getBudget().waveWeight/100 * Number(Sa.yaw_sensitivity_rad_per_px || .0038) * 180 / Math.PI;
  const resistance = angle => .84 + .16 * Math.min(1, Math.abs(angle) / (tuning().detentDeg ?? 3));
  const yaw = re(ja.value + deltaX * sensitivity * resistance(ja.value), ...orbitLimits(0));
  const pitch = re(Ka.value - deltaY * sensitivity * resistance(Ka.value), ...orbitLimits(1));
  const elapsed = Math.max(1, now - (F.orbitAt ?? now));
  if (F.orbitAt != null) {
    F.vYaw = re((yaw - ja.value) / elapsed * 1000, -200, 200);
    F.vPitch = d.mobile ? 0 : re((pitch - Ka.value) / elapsed * 1000, -145, 145);
  }
  F.orbitAt = now;
  ja.jump(yaw);
  if (!d.mobile) Ka.jump(pitch);
}
function advanceOrbit(now) {
  if (!orbitMomentum || Ve || de()) { orbitMomentum = null; return false; }
  const elapsed = now - orbitMomentum.start;
  const [yaw, pitch] = solve(stepOrbitInertia,orbitMomentum.state, elapsed);
  ja.jump(re(yaw, ...orbitLimits(0)));
  Ka.jump(re(pitch, ...orbitLimits(1)));
  if (elapsed < ORBIT_SETTLE_MS) return true;
  orbitMomentum = null;
  return false;
}
function yi(e){if(!(j||z||F)&&!(e.pointerType==="mouse"&&e.button!==0)){orbitMomentum=null;var r=gi(e.clientX,e.clientY),t=r&&r.type==="card"?"card-pending":Ve?"locked-pending":"orbit-pending";if(F={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,t0:k(),hit:r,mode:t,yaw0:da,pitch0:aa,sampleCount:0},Br=true,r&&r.type==="card"){var i=ae[r.bay];F.liftTimer=setTimeout(function(){!F||F.mode!=="card-pending"||(i.drag=i.drag||{pos:null},i.lift.set(.008,k()),Y())},Number(Pa.pickup_shadow_ms||80)),q(function(){M.setPointerCapture(e.pointerId)})}Y()}}function Ai(e){if(!(!F||e.pointerId!==F.id)){var deltaX=e.clientX-F.x,deltaY=e.clientY-F.y;F.x=e.clientX,F.y=e.clientY;var r=F.sampleCount++%8;St[r]=e.timeStamp||k(),Pt[r]=e.clientY;var t=e.clientX-F.x0,i=e.clientY-F.y0,n=Math.hypot(t,i),o=Number(Sa.drag_deadzone_px||10);if(F.mode!=="locked-pending"){if(F.mode==="orbit-pending"&&n>o){if(Ve){F.mode="locked-pending";return}if(d.mobile&&Math.abs(i)>Math.abs(t)){F.mode="scroll";return}F.mode="orbit",q(function(){M.setPointerCapture(e.pointerId)})}if(F.mode==="orbit"){if(Ve)return;orbitBy(t === 0 && i === 0 ? 0 : deltaX,t === 0 && i === 0 ? 0 : deltaY,k());Ei("orbit");Y();return}if(F.mode==="card-pending"&&n>o){if(b&&Math.abs(i)>Math.abs(t)){var s=ae[F.hit.bay];if(s&&(s.drag=null,s.lift.jump(0)),d.mobile){F.mode="scroll";return}F.mode="orbit",F.x0=e.clientX,F.y0=e.clientY,t=i=0;return}F.mode=Math.abs(t)>Math.abs(i)?"card-flip":"card-move";var v=ae[F.hit.bay];F.cardW=Math.max(44,Qa(Za(v))||90),F.baseAngle=Math.round(v.angle.to/Math.PI)*Math.PI,v.drag=v.drag||{pos:null},Ei("card-grab")}var f=F.hit&&F.hit.type==="card"?ae[F.hit.bay]:null;if(f){var c=k();if(f.drag&&F.mode==="card-move")f.drag.tilt=re(-i/350,-.07854,.07854);if(F.mode==="card-flip"){var h=re(Math.abs(t)/F.cardW,0,1),x=Et,_=re(h/.25,0,1);f.lift.jump(Math.max(f.lift.value,x*_));var p=f.lift.value>=At?re((h-.25)/.75,0,1):0;f.angle.jump(F.baseAngle+Math.sign(t||1)*Math.PI*p),F.flipProg=p,Y();return}if(F.mode==="card-move"){var g=zn(e.clientX,e.clientY,ha+.02);if(g){f.lift.set(.03,c);for(var R=null,radius=d.mobile?Number(Pa.magnet_px||32):24,J=radius,V=0;V<6;V++)if(V!==f.bay){var D=Ma(V),Z=D.reduce(function(ye,_e){return ye+_e[0]},0)/4,W=D.reduce(function(ye,_e){return ye+_e[1]},0)/4,Q=Qa(D)/2,C=Math.max(0,Math.hypot(e.clientX-Z,e.clientY-W)-Q*.5);C<=J&&(J=C,R=V)}var te=[g[0],0,g[2]];if(R!==null){var ce=Math.pow(1-J/radius,2);
if (!b && d.mobile && !ae[R].visible && !de()) {
  if (!cavity || f.drag.magnet!==R) cavity={x:Ne[R][0],z:Ne[R][2],start:c};
  ce = Math.sqrt(ce)*(.72+.28*re((c-cavity.start)/90,0,1));
}
te[0]=er(te[0],Ne[R][0],ce),te[2]=er(te[2],Ne[R][2],ce)}f.drag.pos=te,f.drag.magnet=R}Y()}}}}}function jn(e){if(!e||e.sampleCount<2)return 0;var r=Math.max(0,e.sampleCount-8)%8,t=(e.sampleCount-1)%8;return(Pt[t]-Pt[r])/Math.max(1,St[t]-St[r])}function Ur(e){if(!(!F||e&&e.pointerId!==F.id)){var r=F;F=null,Br=false,r.liftTimer&&clearTimeout(r.liftTimer),dragEvent(false);var t=k();
if (e?.type === "pointercancel" || e?.type === "lostpointercapture") {
  if (r.hit?.type === "card") {
    const card = ae[r.hit.bay];
    card.drag = null;
    if (r.baseAngle !== undefined) card.angle.jump(r.baseAngle);
    card.lift.set(0,t);
  }
  Y();
  return;
}
if (r.mode === "orbit" && !Ve && !de() && !d.ambient && t - r.orbitAt < 75 &&
    Math.hypot(r.vYaw || 0, r.vPitch || 0) > 4) {
  const load = b ? 0 : Math.max(trayLoad,ae.filter(card=>card.visible).length)/6;
  const damping = er(tuning().emptyDamping ?? 14,tuning().fullDamping ?? 12,load);
  orbitMomentum = {start:t, state:new Float64Array([ja.value,Ka.value,r.vYaw || 0,r.vPitch || 0,damping])};
}
var i=r.hit&&r.hit.type==="card"?ae[r.hit.bay]:null;if(r.mode==="card-flip"&&i){var n=(r.flipProg||0)>=Number(Pa.flip&&Pa.flip.commit_threshold||.5),o=n?r.baseAngle+Math.sign(r.x-r.x0||1)*Math.PI:r.baseAngle;i.drag=null,i.lift.value<At&&i.lift.set(Et,t),i.flipPending={to:o},n&&(b&&u.mtoFlipCount++,q(function(){d.onCardFlip&&d.onCardFlip(i.bay,Na(i.bay,o))}))}else if(r.mode==="card-move"&&i){var l=jn(r),s=r.y-r.y0;if(u.lastGesture={mode:r.mode,vyPxMs:Number(l.toFixed(3)),totalDy:Math.round(s),magnet:i.drag?i.drag.magnet:null},l<-Number(Pa.flick_remove_velocity_px_ms||.9)&&s<-42)i.drag=null,i.lift.set(0,t),q(function(){d.onFlickRemove&&d.onFlickRemove(i.bay)});else if(i.drag&&i.drag.magnet!==null&&i.drag.magnet!==void 0){var v=i.drag.magnet;i.drag=null,i.lift.jump(0),q(function(){d.onCardMove&&d.onCardMove(i.bay,v)})}else i.drag=null,i.lift.set(0,t)}else r.mode==="card-pending"&&i?(i.drag=null,i.lift.set(0,t),q(function(){d.onSelect&&d.onSelect(i.bay,"card")})):r.mode==="orbit-pending"&&r.hit?r.hit.type==="bay"?q(function(){d.onSelect&&d.onSelect(r.hit.bay,"bay")}):r.hit.type==="pedestal"?q(function(){d.onStageSelect?d.onStageSelect():d.onCrest&&d.onCrest()}):r.hit.type==="crest"?(xi(),q(function(){d.onCrest&&d.onCrest()})):r.hit.type==="lid"&&q(function(){d.onLid&&d.onLid()}):r.mode==="orbit-pending"&&!r.hit&&q(function(){d.onEmptyTap&&d.onEmptyTap()});Y()}}function Na(e,r){return Math.abs(Math.round((r===void 0?(ae[e].flipPending?.to??ae[e].angle.to):r)/Math.PI))%2===1}function Ei(e){
  if(e==="orbit"||e==="card-grab"){dragEvent(true);return}
  source.afterPointer("interaction",()=>{if(!j&&!z)d.onInteraction?.(e)});
}
let pendingDown,pendingMove,pendingUp,pointerFrame=0,activeId=null;
function consumePointer(){
  pointerFrame=0;
  if(j||z)return;
  const down=pendingDown,move=pendingMove,up=pendingUp;
  pendingDown=pendingMove=pendingUp=null;
  if(down){
    yi(down);
    if(!up)q(()=>M.setPointerCapture(down.pointerId));
  }
  if(move)Ai(move);
  if(up)Ur(up);
}
function queuePointer(){
  if(!pointerFrame)pointerFrame=pe.requestAnimationFrame(consumePointer);
}
function pointerDown(e){
  if(activeId!==null||pendingUp||e.button!==0)return;
  activeId=e.pointerId;
  pendingDown=e;
  e.stopPropagation();
  queuePointer();
}
function pointerMove(e){
  if(e.pointerId!==activeId)return;
  e.stopPropagation();
  pendingMove=e;
  queuePointer();
}
function pointerEnd(e){
  if(e.pointerId!==activeId)return;
  activeId=null;
  pendingUp=e;
  e.stopPropagation();
  queuePointer();
}
M.addEventListener("pointerdown",pointerDown),M.addEventListener("pointermove",pointerMove),M.addEventListener("pointerup",pointerEnd),M.addEventListener("pointercancel",pointerEnd);M.addEventListener("lostpointercapture",pointerEnd);function _i(e){e&&e.preventDefault&&e.preventDefault(),z=true,_a=false,q(function(){d.onContextLost&&d.onContextLost()})}M.addEventListener("webglcontextlost",_i);var Vr=typeof ResizeObserver==="function"?new ResizeObserver(entries => {
  const entry = entries.find(item => item.target === y);
  if (entry) updateGeometry(entry);
}):null;
pe.addEventListener("resize", readGeometryLater, { passive:true });
pe.addEventListener("scroll", readGeometryLater, { capture:true, passive:true });
let mechanismSlots = new Array(6).fill(null);
let portSlots = [];
function setCardPortSlots(snapshot) {
  if (snapshot === portSlots || j || z) return;
  portSlots = snapshot || [];
  Ri(mechanismSlots);
}
function Ri(input,r){r=r||{};
  mechanismSlots = input;
  const e = Array.from({length: 6}, (_, index) => {
    const current = input[index];
    const port = portSlots[index];
    return port === undefined ? current : port === null ? null :
      {...current,...port,item:port.item,
       primaryUrl:port.primaryUrl || (current?.sku===port.sku ? current.primaryUrl : undefined),
       fallbackUrl:port.fallbackUrl || (current?.sku===port.sku ? current.fallbackUrl : undefined)};
  });
var t=k(),i=r.staggerDropBays||null;e.forEach(function(n,o){var l=ae[o],s=l.visible;if(l.visible=!!n,!n){Ba[o]++,delete u.dynamicFrontSources[o],ei[o]=null,qt[o]=null,l.angle.jump(0),l.lift.jump(0),l.drop.jump(0),l.drag=null,l.flipPending=null,l.staggerUntil=0,l.snap=null,l.seam=-1,l.sku="";return}if(l.front=o,dn(o,n),!s||l.sku!==n.sku||r.forceDrop){var v=i&&i[o]!==void 0?Number(i[o]):0;l.drop.jump(0);l.staggerUntil=v>0&&!de()?t+v:0;l.snap=(r.animateDrop||v>0)&&!de()?{start:t+v,state:new Float64Array([.048])}:null;l.seam=-1;var f=n.flipped?Math.PI:0;l.angle.jump(f),l.lift.jump(0)}var engraving=n.item&&n.item.engraving_text;var finish=n.item&&n.item.finish;if(qt[o]!==n.item)hn(o,n.item);l.engraving=engraving;l.finish=finish;l.sku=n.sku}),Y()}function Kn(e){qr=Object.create(null),Array.isArray(e)&&e.forEach(function(r){qr[Number(r)]=true}),Y()}function xi(){return Ya={active:true,t0:k(),ms:420},u.crestSweepCount++,u.crestSweepMs=420,Y(),true}function Zn(e){var r=k();if(e==null||e<0||e>=6||!ae[e].visible)ke.set(0,r),He.set(.03,r),ze.set(0,r),Ue.set(1,r);else{var t=Ne[e];ke.set(t[0]*.16,r),He.set(.025,r),ze.set(t[2]*.16,r),Ue.set(.98,r)}Y()}function Qn(e,r){var t=ae[e];if(!t||!t.visible)return false;var i=Math.round((t.flipPending?.to??t.angle.to)/Math.PI)*Math.PI,n=Na(e,i);if(r!==void 0&&n===r)return n;var o=i+Math.PI;return b&&u.mtoFlipCount++,de()?(t.angle.jump(o),Y(),Na(e,o)):(t.flipPending={to:o,pickup:k(),from:t.lift.value,state:new Float64Array([t.angle.value,o])},Y(),Na(e,o))}function Mi(e,r){e=re(e,0,72);var t=Be.to;r||de()?Be.jump(e):Be.set(e,k()),Math.abs(e-t)>10&&$e(),Y()}function $n(e){et.set(e,k()),Y()}function Jn(){return u.breaker!=="none"||d.tier==="r1"||de()?false:(Va={active:true,t0:k(),ms:Math.min(600,Number(d.ceremonyMs||600))},Y(),true)}function qn(e,r){r?Ue.jump(e):Ue.set(e,k()),Y()}function eo(e){var r=(H.camera_presets||{})[e]||{},t=k();if(e==="sv_crest"){Ua=Number(r.pitch_deg||(b?18:58));var i=A.byName.HS_SV_CREST,n;if($){var o=m.mul(m.trs(Ee),m.rotX(-Be.to*Math.PI/180)),l=m.point(m.invert($.world),[i.world[12],i.world[13],i.world[14]]);n=m.point(o,l)}else L.CENTER_PEDESTAL?n=m.point(L.CENTER_PEDESTAL.world,ui):n=i?[i.world[12],i.world[13],i.world[14]]:[0,.031,.111];Me={x:n[0],y:n[1],z:n[2]},ke.jump(n[0]),He.jump(n[1]),ze.jump(n[2]),Ue.jump(Number(r.dolly||.36))}else e==="card_inspect"?(Ua=Number(r.pitch_deg||(b?16:46)),Me={x:0,y:.02,z:0},ke.set(0,t),He.set(.02,t),ze.set(0,t),Ue.set(Number(r.dolly||.62),t)):(Ua=Number(((H.camera_presets||{}).tray_view||(H.camera_presets||{}).stage_view||{}).pitch_deg||(b?16:38)),Me={x:0,y:b?.045:.03,z:0},ke.jump(0),He.jump(Me.y),ze.jump(0),Ue.set(1,t));ja.jump(0),Ka.jump(0),da=aa=0,$e(),Y()}function ao(e,r,t){if(r=r||{},t=t||{},e==="LID_HINGE"&&$){var i=Array.isArray(r.rotDeg)?Number(r.rotDeg[0]||0):Number(r.deg||0);return Mi(i,!!t.instant),true}var n=L[e];if(!n&&e==="STANDBY_RELIEF_CORE"&&L.STANDBY_HINGE&&(n=L.STANDBY_HINGE),!n)return false;r.visible!==void 0&&(n.visible=!!r.visible,e==="STANDBY_HINGE"&&L.STANDBY_RELIEF_CORE&&(L.STANDBY_RELIEF_CORE.visible=!!r.visible),e==="STANDBY_RELIEF_CORE"&&L.STANDBY_HINGE&&(L.STANDBY_HINGE.visible=!!r.visible));var o=Math.max(.7,Number(t.zeta||B||.92)),l=Number(t.omega_rad_s||S||12.8),s=!!t.instant||de(),v=k();function f(c,h,x){if(h)for(var _=0;_<3;_++){var p=Number(h[_]!==void 0?h[_]:x);c[_].zeta=o,c[_].omega=l,s?c[_].jump(p):c[_].set(p,v)}}return f([n.px,n.py,n.pz],r.pos,0),f([n.rx,n.ry,n.rz],r.rotDeg,0),f([n.sx,n.sy,n.sz],r.scale,1),!fe?.box&&$e(),Y(),true}function Nt(e,r){for(var t=Array.isArray(e)?e:[1,1,1],i=k(),n=[Ar,Ha,Er],o=0;o<3;o++){var l=re(Number(t[o]||1),.3,4);r||de()?n[o].jump(l):n[o].set(l,i)}$e(),Y()}function ro(e,r){e=e||{};var t=k(),i=!!r||de();if(e.scale&&Nt(e.scale,r),Array.isArray(e.offset))for(var n=[_r,Rr,xr],o=0;o<3;o++){var l=Number(e.offset[o]||0);i?n[o].jump(l):n[o].set(l,t)}if(Array.isArray(e.rotDeg))for(var s=[Mr,Sr,Pr],v=0;v<3;v++){var f=Number(e.rotDeg[v]||0);i?s[v].jump(f):s[v].set(f,t)}Y()}function to(e){
  const index = Number(e);
  for(const card of ae) {
    const selected = card.bay === index;
    if (selected && !card.selected && card.visible && !card.snap && !de() && !d.ambient) {
      card.snap = {start:k(),state:new Float64Array([.008])};
    }
    card.selected = selected;
  }
  Y();
  return index;
}function Si(e){var r=a.createVertexArray();a.bindVertexArray(r);var t=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,t),a.bufferData(a.ARRAY_BUFFER,new Float32Array(e.v),a.STATIC_DRAW);var i=60;T(E,"aPos",3,i,0),T(E,"aNrm",3,i,12),T(E,"aCol",3,i,24),T(E,"aRM",2,i,36),T(E,"aEm",3,i,44),T(E,"aNodeIdx",1,i,56);var n=e.v.length/15>65535,o=a.createBuffer();return a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,o),a.bufferData(a.ELEMENT_ARRAY_BUFFER,n?new Uint32Array(e.i):new Uint16Array(e.i),a.STATIC_DRAW),a.bindVertexArray(null),{vao:r,vbo:t,ibo:o,count:e.i.length,type:n?a.UNSIGNED_INT:a.UNSIGNED_SHORT}}function io(e){if(!b||j||z)return Promise.resolve({ok:false});e=e||{};var r=e.modelUrl||"";if(!r)return Promise.resolve({ok:false,reason:"NO_GUEST_URL"});var t=++ot;return Vt(r,e.expectedSha256||"",{}).then(function(i){if(j||z||t!==ot)return{ok:false,aborted:true};var n=Yt(i.ab),o=Ot(n,e.hingeName||"LID_HINGE",[]),l=n.byName[e.hingeName||"LID_HINGE"],s=l?[l.world[12],l.world[13],l.world[14]]:[0,.036,-.105];return ut(),he={static:Si(o.static),lid:o.lid.i.length?Si(o.lid):null,hingeT:s,sha256:i.sha256},w.visible=e.visible!==false,e.state&&Pi(e.state,!!e.instant),Y(),{ok:true,sha256:i.sha256,fromCache:i.fromCache}})}function Pi(e,r){e=e||{};var t=k(),i=!!r||de();e.visible!==void 0&&(w.visible=!!e.visible);function n(o,l){l!==void 0&&(i?o.jump(Number(l)):o.set(Number(l),t))}return Array.isArray(e.pos)&&(n(w.px,e.pos[0]),n(w.py,e.pos[1]),n(w.pz,e.pos[2])),Array.isArray(e.rotDeg)&&(n(w.rx,e.rotDeg[0]),n(w.ry,e.rotDeg[1]),n(w.rz,e.rotDeg[2])),e.scale!==void 0&&n(w.sc,e.scale),e.lidDeg!==void 0&&n(w.lidDeg,e.lidDeg),e.guideVisible!==void 0&&(w.guideVisible=!!e.guideVisible,e.guideFrom&&(w.guideFrom=e.guideFrom),e.guideTo&&(w.guideTo=e.guideTo),w.guideVisible&&!z&&!j&&si(w.guideFrom,w.guideTo)),Y(),{visible:w.visible,lidTargetDeg:w.lidDeg.to}}function no(){return ot++,w.guideVisible=false,ut(),Y(),true}function oo(){var e=gt(Xa*Ue.value);ve=e.VP;function r(Fe){var I={minX:1e9,minY:1e9,maxX:-1e9,maxY:-1e9};return Fe.forEach(function(je){I.minX=Math.min(I.minX,je[0]),I.minY=Math.min(I.minY,je[1]),I.maxX=Math.max(I.maxX,je[0]),I.maxY=Math.max(I.maxY,je[1])}),I.width=Number((I.maxX-I.minX).toFixed(1)),I.height=Number((I.maxY-I.minY).toFixed(1)),I.cx=Number(((I.minX+I.maxX)/2).toFixed(1)),I.cy=Number(((I.minY+I.maxY)/2).toFixed(1)),I}function t(Fe,I,je,wt,Yr,Gr,Ft,Ct){[je,Gr].forEach(function($a){[wt,Ft].forEach(function(Tt){[Yr,Ct].forEach(function(xe){Fe.push(Ie(m.point(I,[$a,Tt,xe])))})})})}var i=L.CENTER_PEDESTAL,n=i?i.world:m.ident(),o=[],l=[];t(o,n,-.108,0,-.09,.108,.018,.09),t(l,n,-.108,0,-.09,.108,.018,.09);var s=L.STANDBY_HINGE||L.STANDBY_RELIEF_CORE;s&&s.visible!==false&&s.sy.value>.12&&s.sz.value>.12&&t(l,s.world,-.058,0,-.008,.058,.138,.012),["RAIL_COL_L","RAIL_COL_R"].forEach(function(Fe){var I=L[Fe];I&&I.visible!==false&&I.sy.value>.12&&t(l,I.world,-.005,0,-.005,.005,.182,.005)});var v=0,f=0;if(["CALIPER_01","CALIPER_02","CALIPER_03","CALIPER_04"].forEach(function(Fe){var I=L[Fe];I&&I.visible!==false&&I.sx.value>.12&&(t(l,I.world,-.006,0,-.006,.006,.005,.006),v=Math.max(v,Math.round(Math.abs(I.px.value)*1e3+6)),f=Math.max(f,Math.round(Math.abs(I.pz.value)*1e3+6)))}),K.visible){var c=mt(K.widthMm,K.depthMm,1);t(l,m.ident(),-c.extX,.0014,-c.extZ,c.extX,.0186,c.extZ)}if(ne){var h=m.mul(n,m.mul(m.trs(tt),m.composeTRS([_r.value,Rr.value,xr.value],[Mr.value,Sr.value,Pr.value],[Ar.value,Ha.value,Er.value]))),x=ne.bounds;t(l,h,x.min[0],x.min[1],x.min[2],x.max[0],x.max[1],x.max[2])}for(var _=r(o),p=r(l),g=[],R=[],J=[],V=[],D=0;D<(b?4:6);D++){var Z=ae[D],W=b&&ra[D];if(!(!Z||!Z.visible||b&&W&&W.scale<.03)){var Q=Za(Z),C=r(Q);C.bay=D,g.push(C);var te=Math.max(0,Math.min(C.maxX,p.maxX)-Math.max(C.minX,p.minX)),ce=Math.max(0,Math.min(C.maxY,p.maxY)-Math.max(C.minY,p.minY));R.push(Math.round(Math.min(te,ce)>0?Math.min(te,ce):0)),J.push(Math.round(Math.min(te,ce)>0?Math.min(te,ce):0));var ye=Math.max(0,Math.max(C.minX-p.maxX,p.minX-C.maxX)),_e=Math.max(0,Math.max(C.minY-p.maxY,p.minY-C.maxY));V.push(Number(Math.hypot(ye,_e).toFixed(1)))}}var Ye=J.length?Math.max.apply(null,J):0;u.fullStageSatelliteOverlapPx=Ye;var qe=g.length===4&&g[0].cx<p.cx&&g[0].cy<p.cy&&g[1].cx>p.cx&&g[1].cy<p.cy&&g[2].cx<p.cx&&g[2].cy>p.cy&&g[3].cx>p.cx&&g[3].cy>p.cy;return{centerRect:_,stageEnvelopeRect:p,satelliteRects:g,satelliteCenterOverlapPx:R.length?Math.max.apply(null,R):0,fullStageSatelliteOverlapPx:Ye,maxCaliperOutreachMm:{x:v,z:f,withinPedestal:v<=108&&f<=90},minClearancePx:V.length?Math.min.apply(null,V):0,quadrantOrderOk:qe}}function Ni(e,r){r=r||{};for(var t=new Array(6).fill(null),i=Object.create(null),n=0;n<Math.min(6,(e||[]).length);n++)e[n]&&(t[n]=e[n],i[e[n].primaryUrl||e[n].fallbackUrl||""]=true);return u.satelliteReusingCardBase=true,u.satelliteUniqueFrontUrls=Object.keys(i).filter(Boolean).length,Ri(t,{animateDrop:!!r.animateDrop,forceDrop:!!r.forceDrop,staggerDropBays:r.staggerDropBays}),{ok:true,count:u.satelliteUniqueFrontUrls}}function lo(e){if(fe=e?Object.assign({},e):null,e&&Array.isArray(e.focus)){var r=k();e.instant||de()?(ke.jump(e.focus[0]),He.jump(e.focus[1]),ze.jump(e.focus[2]),Me.x=e.focus[0],Me.y=e.focus[1],Me.z=e.focus[2]):(ke.set(e.focus[0],r),He.set(e.focus[1],r),ze.set(e.focus[2],r))}return $e(),Y(),fe}function uo(e){return e=e||{},e.mode!==void 0&&(P.mode=String(e.mode)),e.cutY!==void 0&&(P.cutY=re(Number(e.cutY),-.05,1.05)),e.singleRingOnly!==void 0&&(P.singleRingOnly=!!e.singleRingOnly),e.crossLaserAlpha!==void 0&&(P.crossLaserAlpha=re(Number(e.crossLaserAlpha),0,1)),e.showCage!==void 0&&(P.showCage=!!e.showCage,P.showCage&&!z&&!j&&vi(P.scanPhase,!!P.singleRingOnly,P.ringPhase)),e.scanPhase!==void 0&&(P.scanPhase=Number(e.scanPhase)),Array.isArray(e.bodyTone)&&e.bodyTone.length===3&&(P.bodyTone=e.bodyTone.map(function(r){return re(Number(r),0,.945)})),Array.isArray(e.wireColor)&&e.wireColor.length===3&&(P.wireColor=e.wireColor.map(function(r){return re(Number(r),0,1)})),e.wireStrength!==void 0&&(P.wireStrength=re(Number(e.wireStrength),0,1)),Array.isArray(e.seamColor)&&e.seamColor.length===3&&(P.seamColor=e.seamColor.map(function(r){return re(Number(r),0,1)})),e.invitePulse!==void 0&&(P.invitePulse=re(Number(e.invitePulse),0,1)),e.invitePulseAnim!==void 0&&(P.inviteStart=k(),P.invitePulseAnim=!!e.invitePulseAnim&&!de(),!P.invitePulseAnim&&e.invitePulse===void 0&&(P.invitePulse=0)),u.fabMode=P.mode,u.fabCutY=Number(P.cutY.toFixed(3)),u.fabShowCage=P.showCage,u.invitePulse=Number(P.invitePulse.toFixed(3)),Y(),Object.assign({},P)}function so(){return wr++,wr}let overviewCabinetJob;
async function wi(e={}){
  if(e.clearHero){
    if(b&&d.modeKind==="mto"){
      const key="CABINET_lod2";
      if(u.activeHeroId==="overview-cabinet"&&ne){
        ao("STANDBY_HINGE",{visible:false},{instant:true});
        return {ok:true,heroId:u.activeHeroId};
      }
      if(overviewCabinetJob?.token===wr)return overviewCabinetJob.result;
      const result=wi({heroKey:key,heroId:"overview-cabinet",overview:true});
      const job={token:wr,result};
      overviewCabinetJob=job;
      return result.finally(()=>{if(overviewCabinetJob===job)overviewCabinetJob=null});
    }
    wr++;
    st();
    lastHero=null;
    u.activeHeroId=null;
    u.heroAnchors={};
    Y();
    return {ok:true,cleared:true};
  }
  if(e.heroScale)Nt(e.heroScale,!!e.instant);
  if(!e.heroKey&&!e.heroUrl)return {ok:true,satOnly:true};
  const token=++wr;
  const current=()=>!j&&!z&&token===wr;
  const url=e.heroUrl||Gi(me,e.heroKey);
  const sha=e.heroSha256||me.product_sha256?.[e.heroKey]||"";
  try{
    let mesh=e.cpuMesh,loadedSha=e.heroSha256;
    if(!mesh){
    const fetched=await Vt(url,sha,{});loadedSha=fetched.sha256;
    await atlasTurn();
    if(!current())return {ok:false,aborted:true};
    const steps=heroGeometry(measure("hero-parse",()=>Yt(fetched.ab)));
    await atlasTurn();
    if(!current())return {ok:false,aborted:true};
    let step=measure("hero-mesh",()=>steps.next());
    while(!step.done){
      await atlasTurn();
      if(!current())return {ok:false,aborted:true};
      step=measure("hero-mesh",()=>steps.next());
    }
    mesh=step.value;
    await atlasTurn();
    if(!current())return {ok:false,aborted:true};
    }
    const {v:vertices,i:indices}=mesh;
    const wide=indices instanceof Uint32Array;
    const vao=a.createVertexArray();
    a.bindVertexArray(vao);
    const vbo=a.createBuffer();
    a.bindBuffer(a.ARRAY_BUFFER,vbo);
    measure("hero-vbo",()=>a.bufferData(a.ARRAY_BUFFER,vertices,a.STATIC_DRAW));
    T(G,"aPos",3,68,0);T(G,"aNrm",3,68,12);T(G,"aCol",3,68,24);
    T(G,"aRM",2,68,36);T(G,"aEm",3,68,44);T(G,"aBary",3,68,56);
    a.bindVertexArray(null);
    if(!restoring){
      await atlasTurn();
      if(!current()){
        a.deleteBuffer(vbo);
        a.deleteVertexArray(vao);
        return {ok:false,aborted:true};
      }
    }
    a.bindVertexArray(vao);
    const ibo=a.createBuffer();
    a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,ibo);
    measure("hero-ibo",()=>a.bufferData(a.ELEMENT_ARRAY_BUFFER,indices,a.STATIC_DRAW));
    a.bindVertexArray(null);
    st();
    ne={vao,vbo,ibo,count:mesh.i.length,type:wide?a.UNSIGNED_INT:a.UNSIGNED_SHORT,bounds:mesh.bounds,anchors:mesh.anchors,overview:!!e.overview};
    lastHero={cpuMesh:mesh,heroId:e.heroId,heroKey:e.heroKey,heroUrl:e.heroUrl,heroSha256:e.heroSha256,overview:e.overview};
    u.activeHeroId=e.heroId||e.heroKey;
    u.heroAnchors=mesh.anchors;
    if(e.overview){
      const {min,max}=mesh.bounds;
      const scale=Math.min(.134/(max[1]-min[1]),.116/(max[0]-min[0]));
      ao("STANDBY_HINGE",{visible:false},{instant:true});
      ro({rotDeg:[0,0,0],offset:[-scale*(min[0]+max[0])/2,.015-scale*min[1],-scale*(min[2]+max[2])/2],scale:[scale,scale,scale]},true);
    }
    $e();
    Y();
    return {ok:true,heroId:u.activeHeroId,sha256:loadedSha,disposedCount:u.heroDisposedCount};
  }catch(error){
    if(e.overview)return {ok:false,reason:error.message};
    throw error;
  }
}function vo(e){return e=e||{},Array.isArray(e.satCards)&&Ni(e.satCards,{animateDrop:!!e.animateDrop,forceDrop:!!e.forceDrop,staggerDropBays:e.staggerDropBays}),wi(e)}function fo(e,r){var t=e&&typeof e=="object"?!!e.locked:!!e,i=String((e&&typeof e=="object"?e.reason:r)||"input");t?ht[i]=true:delete ht[i];var n=Object.keys(ht);return Ve=n.length>0,Ve&&(orbitMomentum=null,F?.mode==="orbit"&&(F.mode="locked-pending"),ja.jump(da),Ka.jump(aa)),u.inputOrbitLocked=Ve,u.orbitLockReasons=n,source.isPointerActive?Ve:(y.setAttribute("data-sv-orbit",Ve?"locked":"free"),Ve?y.setAttribute("data-sv-orbit-lock-reason",n.join(",")):y.removeAttribute("data-sv-orbit-lock-reason"),Ve)}function co(e){var r=di[e]||di["tabletop-object"];u.paletteCtx=e||"tabletop-object",de()?(["keyCol","rimCol","sky","ground"].forEach(function(t){Se[t]=r[t].slice()}),na=null):na={t0:k(),from:{keyCol:Se.keyCol.slice(),rimCol:Se.rimCol.slice(),sky:Se.sky.slice(),ground:Se.ground.slice()},to:r},Y()}function mo(options){
  options=options||{};
  var text=String(options.text||"").slice(0,24),finish=String(options.finish||"gunmetal");
  // All finishes use the same program. Reuse the allocated atlas and only rasterize visible engraving.
  if(text&&(Cr.text!==text||Cr.finish!==finish)){
    Qe.clearRect(0,0,512,256);
    Qe.save();
    Qe.fillStyle=finish==="ceramic"?"rgb(49, 53, 64)":finish==="walnut"?"rgb(243, 233, 220)":"rgb(219, 217, 218)";
    Qe.font='600 42px Georgia, "Times New Roman", serif';
    Qe.textAlign="center";
    Qe.textBaseline="middle";
    Qe.fillText(text,256,128);
    Qe.restore();
    if(!z&&!j){
      a.bindTexture(a.TEXTURE_2D,Fr);
      a.texSubImage2D(a.TEXTURE_2D,0,0,0,a.RGBA,a.UNSIGNED_BYTE,za);
    }
  }
  Cr.text=u.engraveText=text;
  Cr.finish=u.engraveFinish=finish;
  if(options.sweep&&u.breaker==="none"&&d.tier!=="r1"&&!de()){
    ma={active:true,t0:k(),ms:340};
    u.engraveSweepCount++;
    u.lastEngraveSweepMs=340;
  }
  Y();
  return {text,sweepMs:340};
}
function ho(e,r){var t=e&&typeof e=="object"?e:Object.assign({visible:!!e},r||{}),i=K.visible;K.visible=!!t.visible,t.widthMm&&(K.widthMm=Number(t.widthMm)),t.depthMm&&(K.depthMm=Number(t.depthMm)),K.visible&&!i&&!de()?(K.t0=k(),K.animating=true):K.visible||(K.animating=false),K.visible&&!z&&!j&&fi(K.widthMm,K.depthMm,K.animating?.2:1),u.blueprintGridVisible=K.visible,u.blueprintDimsMm=K.visible?{widthMm:K.widthMm,depthMm:K.depthMm}:null,$e(),Y()}function po(){if(z||j)return null;_t(k());var e=geometry;if(!e.width||!e.height)return null;for(var r=ya/e.width,t=ia/e.height,i=new Uint8Array(4),n=0,o=0,l=0;l<6;l++)if(!ae[l].visible)for(var s=Ne[l],v=-2;v<=2;v++)for(var f=-2;f<=2;f++){var c=Ie([s[0]+v*.014,s[1]+2e-4,s[2]+f*.015]),h=Math.round((c[0]-e.left)*r),x=Math.round(ia-(c[1]-e.top)*t);h<0||x<0||h>=ya||x>=ia||(a.readPixels(h,x,1,1,a.RGBA,a.UNSIGNED_BYTE,i),!(i[3]<10)&&(o++,i[2]>i[0]+6&&i[2]>i[1]&&n++))}return{samples:o,bluePx:n,pct:o?Number((n/o*100).toFixed(2)):0}}const axes = ["px","py","pz","rx","ry","rz","sx","sy","sz"];
let atlasRetained=false;
function captureCheckpoint() {
  atlasRetained=true;
  // Retain the existing CPU atlas by reference, never a GL object.
  return {
    base:Xt,cardVertices:va,cardIndices:tr,geometry,
    view:{yaw:da,pitch:aa,basePitch:Ua,fit:Xa,x:bt,y:pt,width:ya,height:ia,framing:fe},
    focus:{x:focal.x,y:focal.y}, springs:pi.map(axis=>axis.value),lid:Be.value,
    cards:ae.map(card=>({sku:card.sku,visible:card.visible,selected:card.selected,
      angle:card.angle.value,lift:card.lift.value,drop:card.drop.value,front:card.front})),
    parts:ni.map(node=>({name:node.name,visible:node.visible,values:axes.map(key=>node[key].value)})),
    slots:mechanismSlots,port:portSlots,bindings:ei.slice(),labels:qt.slice(),
    atlas:Ia,fronts:{...u.dynamicFrontSources},palette:{...Se},paletteCtx:u.paletteCtx,
    shader:{...P},grid:{visible:K.visible,widthMm:K.widthMm,depthMm:K.depthMm},
    engrave:{text:Cr.text,finish:Cr.finish},hero:lastHero,load:trayLoad
  };
}
async function restoreCheckpoint(saved) {
  if (!restoring || j || z) return false;
  const ready=await geometryReady;
  if (!ready || j || z) return false;
  if (saved.hero) {
    const result=await wi(saved.hero);
    if (!result.ok || j || z) return false;
  }
  const view=saved.view;
  fe=view.framing;
  Ua=view.basePitch;
  pi.forEach((axis,index)=>axis.jump(saved.springs[index]));
  ja.jump(da=view.yaw);
  Ka.jump(aa=view.pitch);
  Be.jump(saved.lid);
  Object.assign(Me,{x:ke.value,y:He.value,z:ze.value});
  Object.assign(focal,saved.focus,{targetX:saved.focus.x,targetY:saved.focus.y,start:null});
  saved.parts.forEach(({name,visible,values})=>{
    const node=L[name];
    node.visible=visible;
    axes.forEach((key,index)=>node[key].jump(values[index]));
  });
  saved.cards.forEach(({angle,lift,drop,...data},index)=>{
    const card=Object.assign(ae[index],data);
    card.angle.jump(angle);
    card.lift.jump(lift);
    card.drop.jump(drop);
  });
  mechanismSlots=saved.slots;
  portSlots=saved.port;
  trayLoad=saved.load;
  ei=saved.bindings.slice();
  qt=saved.labels.slice();
  u.dynamicFrontSources={...saved.fronts};
  Object.assign(Se,saved.palette);
  u.paletteCtx=saved.paletteCtx;
  uo({...saved.shader,invitePulseAnim:false});
  if (saved.grid.visible) {
    ho(saved.grid);
    K.animating=false;
    fi(K.widthMm,K.depthMm,1);
  }
  if (saved.engrave.text) mo(saved.engrave);
  $e();
  if (view.width===ya && view.height===ia) {
    Xa=view.fit; bt=view.x; pt=view.y;
  }
  await turn();
  if (j || z) return false;
  Ia=saved.atlas;
  atlasRetained=true;

  measure("resume-atlas",()=>{
    a.activeTexture(a.TEXTURE0);
    a.bindTexture(a.TEXTURE_2D,Qr);
    a.texStorage2D(a.TEXTURE_2D,b?1:1+Math.log2(Ia.width),a.RGBA8,Ia.width,Ia.width);
    a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR);
    atlasSide=u.atlasPx=Ia.width;
    a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE);
    a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE);
    if ($r) a.texParameterf(a.TEXTURE_2D,$r.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,a.getParameter($r.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  });
  for (const [tile,face] of Ia.faces.entries()) {
    if(!face)continue;
    await turn();
    if(j||z)return false;
    const rect=Qt(tile);
    a.bindTexture(a.TEXTURE_2D,Qr);
    measure("resume-tile",()=>a.texSubImage2D(a.TEXTURE_2D,0,rect.x,rect.y,a.RGBA,a.UNSIGNED_BYTE,face));
  }
  await turn();
  if (j || z) return false;
  if (!b) measure("resume-mips",()=>{
    a.bindTexture(a.TEXTURE_2D,Qr);
    a.generateMipmap(a.TEXTURE_2D);
    a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR_MIPMAP_LINEAR);
  });
  if(!d.publishRestored?.())return false;
  restoring=false;
  atlasRetained=false;
  hot=null;delete d.checkpoint;delete d.publishRestored;
  Lr=k();
  measure("resume-draw",()=>_t(Lr));
  Rt();
  return true;
}

function bo(){
  if (j) return;
  j=true;
  ri();
  beats.clear();
  pe.cancelAnimationFrame(pointerFrame);
  cardDecode.abort();
  stopPainter();
  if(!atlasRetained)for(const face of Ia.faces)face?.close?.();
  for(const pending of cardImages.values())pending.then(image=>image?.close?.());
  cardImages.clear();
  Rt();
  Vr?.disconnect();
  pe.removeEventListener("resize",readGeometryLater);
  pe.removeEventListener("scroll",readGeometryLater,true);
  pe.cancelAnimationFrame(geometryFrame);
  clearTimeout(resizeCommit);
  settleGeometry?.(false);
  M.removeEventListener("pointerdown",pointerDown);
  M.removeEventListener("pointermove",pointerMove);
  M.removeEventListener("pointerup",pointerEnd);
  M.removeEventListener("pointercancel",pointerEnd);
  M.removeEventListener("lostpointercapture",pointerEnd);
  dragEvent(false);
  M.removeEventListener("webglcontextlost",_i);
  q(st);
  q(ut);
  q(releaseGpu);
  y.setAttribute("data-sv-raf-state","disposed");
}
y.setAttribute("data-sv-raf-state","running");
yield;
firstAtlas=restoring?Promise.resolve():ai(b&&!pe.matchMedia("(min-width: 2560px)").matches?1024:2048);
if(hot){
  geometry=hot.geometry;
  resizePending=null;
  rehostSuspended=false;
  ya=M.width=hot.view.width;
  ia=M.height=hot.view.height;
  geometryPixelRatio=pe.devicePixelRatio||1;
  u.dpr=ya/geometry.width;
  geometryReady=Promise.resolve(true);
  Vr?.observe(y);
}else resetGeometry();
mounted = true;
return {ok:true,canvas:M,scheduleBeat,captureCheckpoint,restoreCheckpoint,gl:a,rehost,returnToAmbient,firstAtlas,whenSized:()=>geometryReady,suspendForRehost,resumeAfterRehost,poke:Y,setSlots:Ri,setCardPortSlots,setSwapHighlightBays:Kn,triggerCrestSweep:xi,focusBay:Zn,flipBay:Qn,isFlipped:Na,setLid:Mi,setGlowBase:$n,sealCeremony:Jn,setDolly:qn,setPreset:eo,sliceWorldY,pulseVernier(){vernierStart=k();Y()},
setTrayLoad(count){trayLoad=re(count,0,6)},setNodePose:ao,setHeroScale:Nt,setHeroTransform:ro,setCardSelected:to,mountCardSlots:Ni,mountHeroMesh:wi,abortHeroLoad:so,mountHeroAndSatellites:vo,mountGuestContainer:io,setGuestContainerState:Pi,disposeGuestContainer:no,measureStageAndSatelliteRects:oo,setFabricationShaderState:uo,setCameraFraming:lo,setInputOrbitLock:fo,setPaletteContext:co,setEngraveOverlay:mo,setBlueprintGrid:ho,startStageB:mn,abortStageB:ri,resize:Aa,dispose:bo,hitTest:gi,project:Ie,projectAnchors,setFocalBias,getCardPose:function(e){var r=ae[e];return r&&{pitchRad:presentation(r),liftMm:r.lift.value*1e3,angleDeg:r.angle.value*180/Math.PI,dropMm:r.drop.value*1e3,seamPhase:r.seam??-1}},cardScreenPoly:function(e){return Za(ae[e])},bayScreenPoly:Ma,measureFoodZoneBlueBleed:po,renderNow:function(){_t(k())},simulateFrameMs:function(e){e<25&&(we.l1=0,we.l2=0),d.simulatedFrameMs=e,oa.fill(e),xa=0,la=oa.length,Ir=e*la,Y()},getStats:function(){return Object.assign({},u,{glbCacheHits:Gt(),glbCacheEntries:Object.keys(Yi).length,rafState:y.getAttribute("data-sv-raf-state"),focalBias:{x:focal.x,y:focal.y},fovDeg:d.mobile?36:40,usingWebGL2:true,contextLost:z,cameraPitchDeg:Number((Ua+aa).toFixed(2)),yawDeg:Number(da.toFixed(2)),pitchOffsetDeg:Number(aa.toFixed(2)),bayMinTouchPx:bayProjection().touch,bayRawProjectedPx:bayProjection().raw,lidTargetDeg:Be.to,cardsFlipped:ae.filter(function(e){return e.visible&&Na(e.bay)}).length,standbyVisible:!!(L.STANDBY_HINGE?L.STANDBY_HINGE.visible!==false:L.STANDBY_RELIEF_CORE&&L.STANDBY_RELIEF_CORE.visible!==false),railCursorsVisible:!!(L.RAIL_CURSOR_L&&L.RAIL_CURSOR_L.visible!==false&&L.RAIL_CURSOR_L.sx.value>.05||L.RAIL_CURSOR_R&&L.RAIL_CURSOR_R.visible!==false&&L.RAIL_CURSOR_R.sx.value>.05)})}};
} catch (error) {
  return {ok:false,reason:"WEBGL_CONTEXT_LOST",detail:String(error?.message || error)};
} finally {
  if (!mounted) {
    j = true;
    releaseGpu();
  }
}
}

let pendingMount;
return function createRenderer(host, assets, options) {
  if (!options?.deferSetup) {
    if (pendingMount) return {ok:false,reason:"MOUNT_IN_PROGRESS"};
    const steps = nn(host, assets, options);
    let step;
    do step = steps.next(); while (!step.done);
    return step.value;
  }
  if (pendingMount?.host === host) return pendingMount.promise;
  if (pendingMount) return Promise.resolve({ok:false,reason:"MOUNT_IN_PROGRESS"});

  const signal = options.signal;
  const steps = nn(host, assets, options);
  let promise;
  promise = new Promise(resolve => {
    function finish(value) {
      signal?.removeEventListener("abort", abort);
      if (pendingMount?.promise === promise) pendingMount = null;
      resolve(value);
    }
    function abort() {
      try { steps.return(); }
      finally { finish({ok:false,reason:"MOUNT_ABORTED"}); }
    }
    async function run() {
      let phase=0, deadline=0;
      do {
        if (!options.restoring && (phase===1 || phase===2 || pe.performance.now()>=deadline)) {
          await new Promise(resolve=>pe.requestAnimationFrame(()=>pe.setTimeout(resolve,0)));
          deadline=pe.performance.now()+8;
        } else if(!options.restoring || pe.performance.now()>=deadline){
          await turn();deadline=pe.performance.now()+8;
        }
        if (signal?.aborted) return;
        if (!pe.SVModelSpaceSource.getBudget().waveWeight) return abort();
        const label=phase===1?"acquire-webgl":phase<2?"prepare":"mount";
        phase++;
        const started=pe.performance.now();
        const step = measure(label,()=>steps.next());
        if(label==="acquire-webgl"){
          const clock=pe.SVModelSpaceSource.clock;
          clock.acquireJsMs=Math.max(clock.acquireJsMs||0,pe.performance.now()-started-(Number(step.value)||0));
        }
        if(step.value==="shader-wait"||pe.performance.now()>=deadline)deadline=0;
        if (step.done) return finish(step.value);
      } while (true);
    }
    if (signal?.aborted) {
      resolve({ok:false,reason:"MOUNT_ABORTED"});
      return;
    }
    signal?.addEventListener("abort", abort, { once:true });
    run().catch(error => finish({ok:false,reason:"WEBGL_CONTEXT_LOST",detail:String(error)}));
  });
  if (!signal?.aborted) pendingMount = {host,promise};
  return promise;
};
}

function faceContext(side){
  if(typeof document==="undefined")return new OffscreenCanvas(side,side).getContext("2d",{willReadFrequently:true});
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=side;
  return canvas.getContext("2d",{willReadFrequently:true});
}
function* paintCardFace(s, item, image) {
  const ctx = faceContext(s);
  ctx.save();
  ctx.fillStyle = "rgb(240, 233, 221)";
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = "rgb(182, 174, 161)";
  ctx.lineWidth = Math.max(1, s / 360);
  ctx.strokeRect(s * .037, s * .037, s * .926, s * .926);
  if (image && (image.naturalWidth || image.width)) {
    const ratio = .86 / .54;
    const cropWidth = Math.min((image.naturalWidth||image.width), (image.naturalHeight||image.height) * ratio);
    const cropHeight = cropWidth / ratio;
    ctx.drawImage(image, ((image.naturalWidth||image.width) - cropWidth) / 2,
      ((image.naturalHeight||image.height) - cropHeight) / 2, cropWidth, cropHeight, s * .07, s * .07, s * .86, s * .54);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "rgb(250, 243, 231)";
    ctx.fillRect(s * .07, s * .07, s * .86, s * .54);
    ctx.globalCompositeOperation = "source-over";
  } else {
    const paper = ctx.createLinearGradient(0, 0, s, s * .54);
    paper.addColorStop(0, "rgb(229, 218, 200)");
    paper.addColorStop(1, "rgb(194, 177, 153)");
    ctx.fillStyle = paper;
    ctx.fillRect(s * .07, s * .07, s * .86, s * .54);
    ctx.strokeStyle = "rgb(137, 117, 94)";
    ctx.strokeRect(s * .105, s * .11, s * .79, s * .46);
    yield;
    ctx.fillStyle = "rgb(64, 54, 42)";
    ctx.font = `600 ${Math.round(s * .038)}px ui-monospace, monospace`;
    ctx.fillText("SPACE VANTA", s * .13, s * .21, s * .74);
    ctx.font = `600 ${Math.round(s * .073)}px Georgia, serif`;
    Jr(ctx, item?.title || item?.sku || "Material archive", s * .13,
      s * .35, s * .72, s * .087, 2);
  }
  ctx.restore();
  yield;
  ctx.save();
  ctx.fillStyle = "rgb(50, 43, 35)";
  ctx.font = `600 ${Math.round(s * .062)}px Georgia, serif`;
  Jr(ctx, item?.title || "Space Vanta", s * .08, s * .71, s * .84, s * .064, 2);
  yield;
  ctx.fillStyle = "rgb(83, 69, 55)";
  ctx.font = `500 ${Math.round(s * .036)}px ui-monospace, monospace`;
  ctx.fillText([item?.category, item?.finish, item?.priceFormatted].filter(Boolean).join(" · "),
    s * .08, s * .86, s * .84);
  if (item?.engraving_text) ctx.fillText(item.engraving_text, s * .08, s * .924, s * .84);
  ctx.restore();
  return ctx.canvas;
}
function Jr(e,r,t,i,n,o,l){for(var s=String(r||"").split(/\s+/),v="",f=0,c=0;c<s.length;c++){var h=v?v+" "+s[c]:s[c];if(e.measureText(h).width>n&&v){if(e.fillText(f===l-1?v.replace(/.{0,2}$/,"\u2026"):v,t,i),i+=o,f++,v=s[c],f>=l)return i}else v=h}return v&&f<l&&(e.fillText(v,t,i),i+=o),i}function* paintCardBack(s, item) {
  const ctx = faceContext(s);
  const label = item?.overLabel || {};
  ctx.save();
  ctx.fillStyle = "rgb(240, 233, 221)";
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = "rgb(122, 112, 98)";
  ctx.lineWidth = Math.max(1, s * .004);
  ctx.strokeRect(s * .05, s * .05, s * .9, s * .9);
  yield;
  ctx.fillStyle = "rgb(37, 35, 33)";
  ctx.font = `700 ${Math.round(s * .048)}px system-ui, sans-serif`;
  ctx.fillText("ENGLISH OVER-LABEL", s * .09, s * .15, s * .82);
  ctx.font = `600 ${Math.round(s * .045)}px system-ui, sans-serif`;
  ctx.fillText("Affiliated Dongguan Hub", s * .09, s * .24, s * .82);
  ctx.font = `600 ${Math.round(s * .057)}px Georgia, serif`;
  yield;
  const titleEnd = Jr(ctx, item?.title || "Space Vanta", s * .09, s * .37, s * .82, s * .065, 2);
  ctx.font = `400 ${Math.round(s * .035)}px system-ui, sans-serif`;
  Jr(ctx, label.materials || item?.subtitle_sensory || "See product page for full specifications.",
    s * .09, titleEnd, s * .82, s * .045, 3);
  ctx.font = `600 ${Math.round(s * .038)}px ui-monospace, monospace`;
  yield;
  ctx.fillText("LOT " + (label.lotCode || item?.lab_batch_id || "—"), s * .09, s * .69, s * .82);
  ctx.fillText("NET " + (label.netSpec || item?.net_spec || "—"), s * .09, s * .76, s * .82);
  ctx.font = `400 ${Math.round(s * .035)}px system-ui, sans-serif`;
  Jr(ctx, label.ddpComplianceLine || label.ddpCompliance || "DDP · Refer to shipment documentation",
    s * .09, s * .84, s * .82, s * .043, 2);
  ctx.restore();
  return ctx.canvas;
}

// The same module is a dedicated 2D card compositor. No GL objects cross threads.
if(typeof DedicatedWorkerGlobalScope!=="undefined" && self instanceof DedicatedWorkerGlobalScope &&
   self.name==="sv-card-faces"){
  self.onmessage=({data:{side,item,image,back}})=>{
    try {
      const steps=back?paintCardBack(side,item):paintCardFace(side,item,image);
      let part;
      do part=steps.next(); while(!part.done);
      const result=part.value.transferToImageBitmap();
      self.postMessage(result,[result]);
    }catch{
      self.postMessage(null);
    }finally{image?.close()}
  };
}
