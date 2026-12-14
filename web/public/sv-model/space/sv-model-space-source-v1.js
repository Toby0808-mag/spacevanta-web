(function(f){"use strict";var Be=f.location&&f.location.pathname||"";if(/^(\/[a-z]{2,3}-[a-z]{2})?\/checkout(\/|$)/i.test(Be)||f.SVModelSpaceSource&&f.SVModelSpaceSource.version==="1.1.0")return;var ge="1.1.0",be=2950,Ve=2400,Ge=500,Ee="sv_view_pref_v2",Se="https://assets.spacevanta.com/",je=.001;function y(e,t){try{return e()}catch{return t}}function re(e,t){y(function(){f.dispatchEvent(new CustomEvent(e,{detail:t}))})}function ye(e,t,a){return e<t?t:e>a?a:e}function ze(e,t,a){return e+(t-e)*a}function M(){return f.performance&&performance.now?performance.now():Date.now()}function O(){return!!(f.innerWidth&&f.innerWidth<=959)}var Ae=f.matchMedia&&f.matchMedia("(prefers-reduced-motion: reduce)");function H(){return!!(Ae&&Ae.matches)}function He(){return/(?:^|[?&])sv_debug=1(?:&|$)/.test(f.location&&f.location.search||"")}function Te(e){return String(e??"").replace(/[&<>"']/g,function(t){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[t]})}function ne(){return f.SVDriver||f.SpaceVanta&&f.SpaceVanta.driver||null}function C(){return f.SVEcoStore||f.SpaceVanta&&f.SpaceVanta.ecoStore||null}function qe(){return f.SVModelDataPort||null}function ae(){var e=f.location&&f.location.hostname||"";return e==="localhost"||e==="127.0.0.1"||/\.preview\.local$/i.test(e)}function We(){var e=document.currentScript&&document.currentScript.src;return e?e.replace(/\/sv-model\/space\/sv-model-space-source-v1\.js.*$/,"/"):"/public/"}var T=We();function Ua(p){if(!p)return"";var s=String(p).replace(/^\.\//,"").replace(/^web\/public\//,"").replace(/^\/?public\//,"");return typeof f.__svResolveCdnAsset==="function"?f.__svResolveCdnAsset(s):T+s.replace(/^\/+/,"")}var N={ident:function(){return[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]},mul:function(e,t,a){for(var i=a||new Array(16),o=0;o<4;o++)for(var r=0;r<4;r++)i[o*4+r]=e[r]*t[o*4]+e[4+r]*t[o*4+1]+e[8+r]*t[o*4+2]+e[12+r]*t[o*4+3];return i},persp:function(e,t,a,i){var o=1/Math.tan(e/2);return[o/t,0,0,0,0,o,0,0,0,0,(i+a)/(a-i),-1,0,0,2*i*a/(a-i),0]},lookAt:function(e,t,a){var i=se([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),o=se(ie(a,i)),r=ie(i,o);return[o[0],r[0],i[0],0,o[1],r[1],i[1],0,o[2],r[2],i[2],0,-oe(o,e),-oe(r,e),-oe(i,e),1]},trs:function(e,t,a){e=e||[0,0,0],t=t||[0,0,0,1],a=a||[1,1,1];var i=t[0],o=t[1],r=t[2],s=t[3];return[(1-2*(o*o+r*r))*a[0],2*(i*o+r*s)*a[0],2*(i*r-o*s)*a[0],0,2*(i*o-r*s)*a[1],(1-2*(i*i+r*r))*a[1],2*(o*r+i*s)*a[1],0,2*(i*r+o*s)*a[2],2*(o*r-i*s)*a[2],(1-2*(i*i+o*o))*a[2],0,e[0],e[1],e[2],1]},rotX:function(e){var t=Math.cos(e),a=Math.sin(e);return[1,0,0,0,0,t,a,0,0,-a,t,0,0,0,0,1]},rotY:function(e){var t=Math.cos(e),a=Math.sin(e);return[t,0,-a,0,0,1,0,0,a,0,t,0,0,0,0,1]},rotZ:function(e){var t=Math.cos(e),a=Math.sin(e);return[t,a,0,0,-a,t,0,0,0,0,1,0,0,0,0,1]},composeTRS:function(e,t,a){var i=e||[0,0,0],o=t||[0,0,0],r=a||[1,1,1],s=Math.PI/180,l=[r[0],0,0,0,0,r[1],0,0,0,0,r[2],0,0,0,0,1];return o[0]&&(l=N.mul(N.rotX(o[0]*s),l)),o[1]&&(l=N.mul(N.rotY(o[1]*s),l)),o[2]&&(l=N.mul(N.rotZ(o[2]*s),l)),l[12]=i[0],l[13]=i[1],l[14]=i[2],l},xform:function(e,t){var a=t[0],i=t[1],o=t[2],r=e[3]*a+e[7]*i+e[11]*o+e[15];return[(e[0]*a+e[4]*i+e[8]*o+e[12])/r,(e[1]*a+e[5]*i+e[9]*o+e[13])/r,(e[2]*a+e[6]*i+e[10]*o+e[14])/r,r]},point:function(e,t){return[e[0]*t[0]+e[4]*t[1]+e[8]*t[2]+e[12],e[1]*t[0]+e[5]*t[1]+e[9]*t[2]+e[13],e[2]*t[0]+e[6]*t[1]+e[10]*t[2]+e[14]]},normalMat3:function(e){return[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]]},invert:function(e){var t=new Array(16),a;if(t[0]=e[5]*e[10]*e[15]-e[5]*e[11]*e[14]-e[9]*e[6]*e[15]+e[9]*e[7]*e[14]+e[13]*e[6]*e[11]-e[13]*e[7]*e[10],t[4]=-e[4]*e[10]*e[15]+e[4]*e[11]*e[14]+e[8]*e[6]*e[15]-e[8]*e[7]*e[14]-e[12]*e[6]*e[11]+e[12]*e[7]*e[10],t[8]=e[4]*e[9]*e[15]-e[4]*e[11]*e[13]-e[8]*e[5]*e[15]+e[8]*e[7]*e[13]+e[12]*e[5]*e[11]-e[12]*e[7]*e[9],t[12]=-e[4]*e[9]*e[14]+e[4]*e[10]*e[13]+e[8]*e[5]*e[14]-e[8]*e[6]*e[13]-e[12]*e[5]*e[10]+e[12]*e[6]*e[9],t[1]=-e[1]*e[10]*e[15]+e[1]*e[11]*e[14]+e[9]*e[2]*e[15]-e[9]*e[3]*e[14]-e[13]*e[2]*e[11]+e[13]*e[3]*e[10],t[5]=e[0]*e[10]*e[15]-e[0]*e[11]*e[14]-e[8]*e[2]*e[15]+e[8]*e[3]*e[14]+e[12]*e[2]*e[11]-e[12]*e[3]*e[10],t[9]=-e[0]*e[9]*e[15]+e[0]*e[11]*e[13]+e[8]*e[1]*e[15]-e[8]*e[3]*e[13]-e[12]*e[1]*e[11]+e[12]*e[3]*e[9],t[13]=e[0]*e[9]*e[14]-e[0]*e[10]*e[13]-e[8]*e[1]*e[14]+e[8]*e[2]*e[13]+e[12]*e[1]*e[10]-e[12]*e[2]*e[9],t[2]=e[1]*e[6]*e[15]-e[1]*e[7]*e[14]-e[5]*e[2]*e[15]+e[5]*e[3]*e[14]+e[13]*e[2]*e[7]-e[13]*e[3]*e[6],t[6]=-e[0]*e[6]*e[15]+e[0]*e[7]*e[14]+e[4]*e[2]*e[15]-e[4]*e[3]*e[14]-e[12]*e[2]*e[7]+e[12]*e[3]*e[6],t[10]=e[0]*e[5]*e[15]-e[0]*e[7]*e[13]-e[4]*e[1]*e[15]+e[4]*e[3]*e[13]+e[12]*e[1]*e[7]-e[12]*e[3]*e[5],t[14]=-e[0]*e[5]*e[14]+e[0]*e[6]*e[13]+e[4]*e[1]*e[14]-e[4]*e[2]*e[13]-e[12]*e[1]*e[6]+e[12]*e[2]*e[5],t[3]=-e[1]*e[6]*e[11]+e[1]*e[7]*e[10]+e[5]*e[2]*e[11]-e[5]*e[3]*e[10]-e[9]*e[2]*e[7]+e[9]*e[3]*e[6],t[7]=e[0]*e[6]*e[11]-e[0]*e[7]*e[10]-e[4]*e[2]*e[11]+e[4]*e[3]*e[10]+e[8]*e[2]*e[7]-e[8]*e[3]*e[6],t[11]=-e[0]*e[5]*e[11]+e[0]*e[7]*e[9]+e[4]*e[1]*e[11]-e[4]*e[3]*e[9]-e[8]*e[1]*e[7]+e[8]*e[3]*e[5],t[15]=e[0]*e[5]*e[10]-e[0]*e[6]*e[9]-e[4]*e[1]*e[10]+e[4]*e[2]*e[9]+e[8]*e[1]*e[6]-e[8]*e[2]*e[5],a=e[0]*t[0]+e[1]*t[4]+e[2]*t[8]+e[3]*t[12],!a)return N.ident();a=1/a;for(var i=0;i<16;i++)t[i]*=a;return t}};function ie(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function oe(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function se(e){var t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}function Me(e,t,a,i,o){if(e<=0)return t;var r=ye(i,.7,.999),s=o*Math.sqrt(1-r*r),l=Math.exp(-r*o*e);return a+(t-a)*l*(Math.cos(s*e)+r/Math.sqrt(1-r*r)*Math.sin(s*e))}function X(e,t,a){this.value=e,this.from=e,this.to=e,this.t0=0,this.zeta=t,this.omega=a,this.done=true}X.prototype.set=function(e,t){Math.abs(e-this.to)<1e-9&&this.done||(this.from=this.value,this.to=e,this.t0=t,this.done=false)},X.prototype.jump=function(e){this.value=this.from=this.to=e,this.done=true},X.prototype.step=function(e){if(this.done)return false;var t=(e-this.t0)/1e3;return this.value=Me(t,this.from,this.to,this.zeta,this.omega),t>.08&&Math.abs(this.value-this.to)<Math.max(1e-5,Math.abs(this.to-this.from)*.002)&&(this.value=this.to,this.done=true),true};function Xe(){var e=document.querySelector("[data-sv-dna]"),t=e&&e.dataset?String(e.dataset.modelsBase||"").trim():"";return t?t.slice(-1)==="/"?t:t+"/":""}function K(e){var t=String(e||"").trim();if(t&&typeof f.__svIsCdnAssetUrl=="function"&&y(function(){return f.__svIsCdnAssetUrl(t)},false))return null;return t?/^javascript:/i.test(t)||/^data:/i.test(t)?"FORBIDDEN_SCHEME":/\.r2\.dev(\/|$|:)/i.test(t)?"UNTRUSTED_R2_ORIGIN":/^https?:\/\//i.test(t)?/^https:\/\/(?:[a-z0-9-]+\.)?spacevanta\.com(?:\/|$)/i.test(t)||ae()&&t.indexOf(f.location.origin)===0?null:"EXTERNAL_ORIGIN_FORBIDDEN":null:"EMPTY_URL"}function q(e,t,a){a=a||{};var i=e&&e.assets||{},o=t==="card"?i.card_key||"":i.lod_keys&&i.lod_keys[t]||i.product_keys&&i.product_keys[t]||"",r=a.modelsBaseOverride!==void 0?String(a.modelsBaseOverride||"").trim():Xe();r&&r.slice(-1)!=="/"&&(r+="/");if(!a.forceR2&&a.modelsBaseOverride===void 0&&o&&typeof f.__svResolveCdnAsset=="function"){var th=y(function(){return f.__svResolveCdnAsset(o)},"");if(th&&th!==o&&/^(https?:)?\/\/|^\//.test(th))return th}var s=i.r2_origin||Se;if(r&&!a.forceR2)return r+o;if(!a.ignoreLocalLoopback&&ae()&&/(?:^|[?&])sv_local_3d=1(?:&|$)/.test(f.location&&f.location.search||"")&&i.local_dev_paths&&i.local_dev_paths[t])return i.local_dev_paths[t];return s+o}function Re(e,t,a){a=a||{};var i=K(e);if(i)return Promise.reject(new Error(i==="UNTRUSTED_R2_ORIGIN"?"UNTRUSTED_R2_ORIGIN":"MALFORMED_CONFIG"));var o=typeof AbortController=="function"?new AbortController:null;a.registerAbort&&o&&a.registerAbort(o);var r,s=new Promise(function(p,v){r=setTimeout(function(){o&&y(function(){o.abort()}),v(new Error("TIMEOUT_3000MS"))},Math.min(be,a.timeoutMs||Ve))}),l=a.simulateHang?new Promise(function(){}):fetch(e,{signal:o?o.signal:void 0,credentials:"same-origin"}).then(function(p){if(!p.ok)throw new Error("HTTP_"+p.status);return t==="json"?p.text():p.arrayBuffer()});return Promise.race([l,s]).then(function(p){return clearTimeout(r),p},function(p){throw clearTimeout(r),p})}function Ke(e){return f.crypto&&f.crypto.subtle?f.crypto.subtle.digest("SHA-256",e).then(function(t){return Array.prototype.map.call(new Uint8Array(t),function(a){return("0"+a.toString(16)).slice(-2)}).join("")}):Promise.resolve("")}var V=Object.create(null),Ie=0;function ue(e,t,a){a=a||{};var i=K(e);if(i)return Promise.reject(new Error(i==="UNTRUSTED_R2_ORIGIN"?"UNTRUSTED_R2_ORIGIN":"MALFORMED_CONFIG"));var o=!a.simulateHang&&!a.malformedGlb&&!a.bypassCache;if(o&&V[e])return V[e].then(function(s){if(t&&s.sha256!==t)throw new Error("SHA256_MISMATCH");return Ie++,{ab:s.ab,sha256:s.sha256,fromCache:true}});var r=Re(e,"bin",a).then(function(s){return Ke(s).then(function(l){if(t&&l!==t)throw new Error("SHA256_MISMATCH");return{ab:s,sha256:l}})});return o&&(V[e]=r,r.catch(function(){V[e]===r&&delete V[e]})),r.then(function(s){return{ab:s.ab,sha256:s.sha256,fromCache:false}})}var Ye={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Ze={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};function Y(e){var t=new DataView(e);if(t.getUint32(0,true)!==1179937895)throw new Error("MALFORMED_GLB");if(t.getUint32(4,true)!==2)throw new Error("MALFORMED_GLB");var a=t.getUint32(12,true),i=JSON.parse(new TextDecoder().decode(new Uint8Array(e,20,a))),o=20+a,r=null;if(o<e.byteLength){var s=t.getUint32(o,true);r=new Uint8Array(e,o+8,s)}(i.buffers||[]).forEach(function(d){if(d.uri)throw new Error("EXTERNAL_URI_FORBIDDEN")}),(i.images||[]).forEach(function(d){if(d.uri)throw new Error("EXTERNAL_URI_FORBIDDEN")});function l(d){var _=i.accessors[d],g=i.bufferViews[_.bufferView],h=Ye[_.componentType],m=Ze[_.type],R=r.byteOffset+(g.byteOffset||0)+(_.byteOffset||0),w=g.byteStride||0,A;if(w&&w!==m*h.BYTES_PER_ELEMENT){A=new h(_.count*m);for(var E=0;E<_.count;E++)for(var te=new h(r.buffer,R+E*w,m),I=0;I<m;I++)A[E*m+I]=te[I]}else A=new h(r.buffer,R,_.count*m);if(_.normalized){for(var me=_.componentType===5121?255:_.componentType===5123?65535:_.componentType===5120?127:32767,U=new Float32Array(A.length),F=0;F<A.length;F++)U[F]=A[F]/me;return U}return A}var p=(i.meshes||[]).map(function(d){return d.primitives.map(function(_){var g=(i.materials||[])[_.material]||{},h=g.pbrMetallicRoughness||{};return{pos:l(_.attributes.POSITION),nrm:_.attributes.NORMAL!==void 0?l(_.attributes.NORMAL):null,uv:_.attributes.TEXCOORD_0!==void 0?l(_.attributes.TEXCOORD_0):null,idx:_.indices!==void 0?l(_.indices):null,color:(h.baseColorFactor||[.8,.8,.8,1]).slice(0,3),rough:h.roughnessFactor===void 0?1:h.roughnessFactor,metal:h.metallicFactor===void 0?1:h.metallicFactor,emissive:(g.emissiveFactor||[0,0,0]).slice(0,3),matName:g.name||""}})}),v=(i.nodes||[]).map(function(d){return{name:d.name||"",children:d.children||[],mesh:d.mesh,local:d.matrix?d.matrix.slice():N.trs(d.translation,d.rotation,d.scale),extras:d.extras||{}}}),b=i.scenes&&i.scenes[i.scene||0]&&i.scenes[i.scene||0].nodes||[0],u=Object.create(null);function c(d,_,g,h){var m=v[d];m.world=N.mul(_,m.local),m.parent=g,m.chain=h.concat([m.name]),m.name&&(u[m.name]=m),m.children.forEach(function(R){c(R,m.world,m.name,m.chain)})}return b.forEach(function(d){c(d,N.ident(),null,[])}),{json:i,nodes:v,meshes:p,byName:u,rootExtras:(v[b[0]]||{}).extras||{}}}var Z,$;function $e(){return Z||(Z=new Promise(function(e,t){var a=setTimeout(function(){t(new Error("RENDERER_TIMEOUT"))},be);var coreKey="sv-model/space/sv-engine-core-v2.js";var coreUrl=f.__svResolveCdnAsset&&f.__svResolveCdnAsset(coreKey);var core=coreUrl&&coreUrl!==coreKey?import(new URL(coreUrl,document.baseURI).href).then(m=>m.getPageFrame(f)):Promise.resolve();Promise.all([core,import((document.querySelector("[data-sv-msp-renderer]")||{}).dataset?.svMspRenderer||Ua("sv-model/space/sv-model-space-renderer.js"))]).then(function([_,i]){$=i.bindRenderer({IDLE_FREEZE_MS:Ge,MM:je,safe:y,clamp:ye,lerp:ze,now:M,isMobile:O,reducedMotion:H,getDriver:ne,M4:N,cross3:ie,norm3:se,Spring:X,glbMemCache:V,resolveModelUrl:q,fetchGlbCached:ue,parseGlb:Y,cacheHits:function(){return Ie}}),clearTimeout(a),e($)}).catch(function(i){clearTimeout(a),t(i)})}).catch(function(e){throw Z=null,e})),Z}function ce(host, assets, options) {
  if (!budget().waveWeight) return {ok:false,reason:"BUDGET_BYPASS"};
  return $ ? $(host, assets, options) : {ok:false,reason:"RENDERER_NOT_READY"};
}
let mountToken = 0;
let rendererMount = null;
let ambientMount = null;
let entryFrame = null;
const clock={longestSliceMs:0,peaks:Object.create(null)};
function measureSlice(name,run) {
  const start=M();
  try { return run(); }
  finally {
    const elapsed=M()-start;
    clock.peaks[name]=Math.max(clock.peaks[name]||0,elapsed);
    clock.longestSliceMs=Math.max(clock.longestSliceMs,elapsed);
  }
}
const pointers=new Set(), deferred=new Map();
let isPointerActive=false, settleTimer=0;
function afterPointer(key,work){
  if(isPointerActive)deferred.set(key,work);
  else work();
}
function clearTimeout(id){
  deferred.delete(id);
  f.clearTimeout(id);
}
function setTimeout(callback,delay,...args){
  const id=f.setTimeout(()=>afterPointer(id,()=>measureSlice("source-timer",()=>callback(...args))),delay);
  return id;
}
function flushPointer(released=true){
  isPointerActive=false;
  const jobs=Array.from(deferred.keys());
  function drain(){
    if(isPointerActive||!jobs.length)return;
    const key=jobs.shift(),job=deferred.get(key);
    deferred.delete(key);
    job?.();
    if(jobs.length)f.requestAnimationFrame(drain);
  }
  drain();
  if(released){postReleaseUntil=M()+430;cueLeader(true)}
}
f.addEventListener("pointerdown",event=>{
  if(n.state!=="STATE_2_ASCENDED"||!n.layer?.contains(event.target))return;
  leaderEpoch++;
  pointers.add(event.pointerId);
  isPointerActive=true;
  clearTimeout(settleTimer);
  clearTimeout(leaderTimer);
  f.requestAnimationFrame(()=>{if(isPointerActive)leaderAnimation?.cancel()});
},true);
function endPointer(event){
  if(!isPointerActive)return;
  if(event.type==="blur")pointers.clear();
  else if(!pointers.delete(event.pointerId))return;
  if(!pointers.size){
    clearTimeout(settleTimer);
    settleTimer=f.setTimeout(flushPointer,80);
  }
}
for(const type of ["pointerup","pointercancel","blur"])f.addEventListener(type,endPointer,true);
function endSession(){
  leaderEpoch++;
  clearTimeout(settleTimer);
  clearTimeout(leaderTimer);
  leaderAnimation?.cancel();
  edgeObserver?.disconnect();
  pointers.clear();
  isPointerActive=false;
  deferred.delete("caliper");
  deferred.delete("mto-panel");
  deferred.delete("mto-render");
  for(const key of deferred.keys())if(typeof key==="string")deferred.delete(key);
  deferred.delete("edges");
  flushPointer(false);
  edgeRects.clear();
  edgeLayer=edgeCanvas=null;
  postReleaseUntil=0;
}
function pauseSpace(entry,layer) {
  if (n.entry!==entry || entry.paused) return;
  endSession();
  const renderer=n.renderer;
  entry.paused=true;
  if (renderer && !entry.restoring) {
    entry.checkpoint={render:renderer.captureCheckpoint(),mechanism:n.mech.pauseMechanism?.(n)};
  }
  cancelMount();
  clearTimeout(leaderTimer);
  leaderAnimation?.cancel();
  entry.rebuilding?.dispose();
  entry.rebuilding=null;
  renderer?.dispose();
  n.renderer=null;
  layer.hidden=true;
}
async function resumeSpace(entry,layer) {
  if (n.entry!==entry || !entry.paused) return;
  entry.paused=false;
  layer.hidden=false;
  if (!n.assets || n.mode!=="3d") return;
  const token=mountToken;
  entry.restoring=true;
  if(entry.checkpoint)n.mech.restoreMechanism?.(entry.checkpoint.mechanism);
  try {
    const ok=await fe(false,null,entry.checkpoint);
    if (token!==mountToken || n.entry!==entry) return;
    if (!ok) return W("WEBGL_CONTEXT_LOST");
    entry.checkpoint=null;
  } catch (error) {
    if (token===mountToken && n.entry===entry) W("WEBGL_CONTEXT_LOST");
  } finally {
    if (token===mountToken) entry.restoring=false;
  }
}
function requestEntry(host, trigger) {
  if (entryFrame || n.state !== "STATE_0_AMBIENT") return;
  const token = mountToken;
  const request = {};
  entryFrame = request;
  afterModelPaint().then(() => {
    if (entryFrame !== request) return;
    entryFrame = null;
    host ||= trigger.closest("[data-sv-model-space-preset]") ||
      document.querySelector('[data-sv-model-space-preset="'+(trigger.getAttribute("data-sv-model-space-trigger")||"bundle-studio-v25")+'"]');
    if(host?.isConnected && token===mountToken)L(host,{trigger});
  });
}
function cancelMount() {
  mountToken++;
  entryFrame = null;
  ambientMount?.controller.abort();
  rendererMount?.controller.abort();
  ambientMount = null;
  rendererMount = null;
}
function mountRenderer(host, assets, options) {
  if (!budget().waveWeight) return Promise.resolve({ok:false,reason:"BUDGET_BYPASS"});
  if (rendererMount?.host === host) return rendererMount.promise;
  if (rendererMount) return Promise.resolve({ok:false,reason:"MOUNT_IN_PROGRESS"});
  const token = mountToken;
  const controller = new AbortController();
  const mount = {host,controller,promise:null};
  rendererMount = mount;
  mount.promise = Promise.resolve(ce(host, assets, {
    ...options, deferSetup:true, signal:controller.signal
  })).then(renderer => {
    if (token === mountToken && host.isConnected) return renderer;
    renderer.ok && renderer.dispose();
    return {ok:false,reason:"MOUNT_ABORTED"};
  }).finally(() => {
    if (rendererMount === mount) rendererMount = null;
  });
  return mount.promise;
}
var P=Object.create(null),G=Object.create(null),J=Object.create(null),lt=null,n={state:"STATE_0_AMBIENT",preset:null,host:null,trigger:null,layer:null,renderer:null,ambient:null,assets:null,profile:null,mode:"3d",fallbackReason:"",faults:[],metrics:{lastAscendInpMs:0,lastAbortMs:0,loadMs:0},mech:null,retreating:false};function le(e,t){if(!e||!t||typeof t!="object")return{ok:false,reason:"INVALID_PRESET"};var a=JSON.stringify(t);return/#[0-9a-f]{3,8}\b/i.test(a)?{ok:false,reason:"BARE_HEX_FORBIDDEN"}:/https?:\/\/(?!assets\.spacevanta\.com)/i.test(a)?{ok:false,reason:"EXTERNAL_CDN_FORBIDDEN"}:(P[e]=Object.freeze(Object.assign({id:e},t)),{ok:true,id:e,mechanism:t.mechanism,status:t.status||"ACTIVE"})}function Je(e,t){return G[e]=t,{ok:true,mechanism:e}}function ke(e){return e?G[e]?Promise.resolve(G[e]):(J[e]||(J[e]=new Promise(function(t,a){var i=document.createElement("script");i.async=true;var o=e==="mto-stage"&&document.querySelector('[data-sv-spatial-mode="mto"][data-sv-msp-mechanism]');i.src=o&&o.dataset.svMspMechanism||Ua("sv-model/space/mechanisms/sv-msp-"+encodeURIComponent(e)+".js"),i.onload=function(){G[e]?t(G[e]):a(new Error("UNKNOWN_MECHANISM"))},i.onerror=function(){a(new Error("UNKNOWN_MECHANISM"))},document.head.appendChild(i)})),J[e]):Promise.resolve(null)}function Q(e,t){return Re(e,"json",t).then(function(a){var i=y(function(){return JSON.parse(a)},null);if(!i)throw new Error("MALFORMED_PROFILE");return i})}function Oe(e){var t=e.getAttribute("data-sv-model-space-preset");return P[t]?Promise.resolve(P[t]):Q(document.querySelector('[data-sv-msp-preset="'+t+'"],[data-sv-model-space-preset="'+t+'"]')?.dataset?.svMspPresetUrl||Ua("sv-model/space/presets/"+encodeURIComponent(t)+".json")).then(function(a){return le(t,a),P[t]})}var binCache=new Map;function importPinnedFallback(profile,key){var lod=key==="card"?"card":"lod2";var rawKey=lod==="card"?profile.assets.card_key:profile.assets.lod_keys.lod2;if(!rawKey||!/\.glb$/.test(rawKey))return Promise.reject(new Error("MISSING_BIN_FALLBACK"));var expected=lod==="card"?profile.card_model_sha256:profile.lod_sha256.lod2;var binKey=rawKey.replace(/\.glb$/,".bin.js");var url=f.__svResolveCdnAsset&&f.__svResolveCdnAsset(binKey);if(!url||url===binKey||K(url)||!expected)return Promise.reject(new Error("MISSING_BIN_FALLBACK"));var cacheKey=url+" "+expected;if(!binCache.has(cacheKey)){var loaded=import(new URL(url,document.baseURI).href).then(function(mod){var bytes=mod.materialize();return Ke(bytes).then(function(actual){if(actual!==expected)throw new Error("SHA256_MISMATCH");return{ab:bytes,sha256:actual,lod}})});binCache.set(cacheKey,loaded);loaded.catch(function(){binCache.delete(cacheKey)})}return binCache.get(cacheKey)}function de(e,t){t=t||{};var timer;var work=loadAssets(e,t);var deadline=new Promise(function(_,reject){timer=setTimeout(function(){reject(new Error("TIMEOUT_3000MS"))},be)});return Promise.race([work,deadline]).finally(function(){clearTimeout(timer)})}function loadAssets(e,t){t=t||{};var a=M(),i=t.profileUrlOverride||document.querySelector('[data-sv-msp-preset="'+e.id+'"],[data-sv-model-space-preset="'+e.id+'"]')?.dataset?.svMspProfile||Ua(String(e.fx_profile||"")),o=t.malformedProfile?Promise.resolve("{corrupt_profile_json").then(function(r){var s=y(function(){return JSON.parse(r)},null);if(!s)throw new Error("MALFORMED_PROFILE");return s}):Q(i,{registerAbort:t.registerAbort});return o.then(function(r){return r.shared_bundle_profile?Q(Ua(r.shared_bundle_profile),{registerAbort:t.registerAbort}).then(function(s){if(!s.card_model_sha256||!s.lod_sha256||!s.assets)throw new Error("MALFORMED_PROFILE");r.card_model_sha256=s.card_model_sha256,s.assets&&s.assets.card_key&&r.assets&&(r.assets.card_key=s.assets.card_key);var l=r.guest_bundle_container;for(var p of Object.keys(l.lod_keys))l.lod_sha256[p]!==s.lod_sha256[p]&&(l.lod_keys[p]=s.assets.lod_keys[p]);return l.lod_sha256=s.lod_sha256,r}):r}).then(function(r){if(!r.schema_version||!r.model_sha256)throw new Error("MALFORMED_PROFILE");y(function(){var u=f.SVFxSource;u&&typeof u.registerPlugin=="function"&&r.registry_id&&u.registerPlugin(r.registry_id,{scope:r.scope||"SFX-3",carrierType:"model-profile",slotId:"model-profile:"+r.model_id,tier:"r1|r2|r3"})});var s=t.tier||"r3",l=t.mobile?r.assets.mobile_lod||"lod1":r.assets.lod_by_tier[s]||"lod0",p=t.modelUrlOverride||q(r,l),v=q(r,"card"),b={simulateHang:!!t.simulateHang,registerAbort:t.registerAbort,bypassCache:!!t.expectedShaOverride||!!t.simulateHang};var ue2=function(u,sh,bb,key){return ue(u,sh,bb).catch(function(er){var m=er&&er.message||"";if(/SHA256_MISMATCH|MALFORMED/.test(m)||t.modelUrlOverride)throw er;var alt=q(r,key,{forceR2:true});if(t.simulateHang||t.expectedShaOverride||bb.bypassCache)throw er;var r2=!alt||alt===u?Promise.reject(er):ue(alt,sh,bb);return r2.catch(function(error){if(/SHA256_MISMATCH|MALFORMED/.test(String(error&&error.message)))throw error;return importPinnedFallback(r,key)})})};return Promise.all([ue2(p,t.expectedShaOverride||r.lod_sha256&&r.lod_sha256[l]||r.model_sha256,b,l),ue2(v,r.card_model_sha256||"",b,"card"),$e()]).then(function(u){var c=f.SVFxSource;if(c&&typeof c.bindModelProfile=="function"){var d=c.bindModelProfile(r.model_id,{sha256:r.model_sha256},r,n.layer||document.body);if(!d.ok&&d.reason!=="FORBIDDEN_ZONE_Z1")throw new Error(d.reason||"MALFORMED_PROFILE")}var _=Y(u[0].ab),g=Y(u[1].ab);t.stripAnchor&&delete _.byName[t.stripAnchor];var h=(r.required_anchors||[]).filter(function(R){return!_.byName[R]});if(h.length){var m=new Error("MISSING_ANCHOR");throw m.missing=h,m}return{model:_,card:g,profile:r,lod:u[0].lod||l,sha256:u[0].sha256,loadMs:Math.round(M()-a),bytes:u[0].ab.byteLength}})})}function Ne(){var e=y(function(){return f.SVAssetTierNegotiator.negotiate()},null),t=y(function(){return f.SVFxSource.getTier()},"r2"),a=y(function(){return!!(f.navigator&&f.navigator.connection&&f.navigator.connection.saveData)},false),i=H()||a?"r1":O()?"r2":"r3";return{tier:i,fxTier:t,neg:e,mobile:O(),saveData:a}}function we(e){var t=e&&e.lineage_m||{},a=y(function(){return f.SVMotionDNA.deriveModelProfile(t.profile||"M-Bundle",{zeta:t.zeta,stageGlowPct:t.stage_glow_pct,viewportGlowPct:t.viewport_glow_pct})},null),i=a&&a.ok?a.profile:{zeta:.88};return Object.assign({},i,{omega_rad_s:t.omega_rad_s||13.5,zeta:i.zeta||t.zeta||.88})}function Qe(){return y(function(){return f.localStorage.getItem(Ee)||"3d-spatial"},"3d-spatial")}function ee(e){var t=f.SVTemplateRuntime;t&&typeof t.syncViewModePreference=="function"&&y(function(){t.syncViewModePreference(e==="2d"?"2d":"3d")}),y(function(){f.localStorage.setItem(Ee,e==="2d"?"2d-minimal":"3d-spatial")})}function afterModelPaint(){
  return new Promise(resolve => f.requestAnimationFrame(() => f.requestAnimationFrame(() => setTimeout(resolve,0))));
}
function L(e,t){if(!budget().waveWeight)return Promise.resolve({ok:false,reason:"BUDGET_BYPASS"});t=t||{};var a=M();if(e||(e=document.querySelector("[data-sv-model-space-preset]")),!e)return Promise.resolve({ok:false,reason:"MISSING_MOUNT"});if(n.state==="STATE_1_TRANSITION_400MS"||n.state==="STATE_2_ASCENDED")return Promise.resolve({ok:true,state:n.state,already:true});var i=y(function(){return f.SVElevationArbiter.checkZone(e,{carrierType:"portal-elevation"})},{allowed:true});return i&&i.allowed===false?Promise.resolve({ok:false,reason:i.reason}):Oe(e).then(function(o){return o.status==="RESERVED_NEXT_WAVE"?{ok:false,reason:"PRESET_RESERVED_NEXT_WAVE"}:ke(o.mechanism).then(function(r){if(!r)return{ok:false,reason:"UNKNOWN_MECHANISM"};
if(n.state==="STATE_1_TRANSITION_400MS"||n.state==="STATE_2_ASCENDED")return {ok:true,state:n.state,already:true};
n.preset=o,n.host=e,n.trigger=t.trigger||null,n.mech=r,n.retreating=false,n.fallbackReason="",n.mode="3d";var canReuse=n.ambient&&n.ambientHost===e&&n.ambientPreset.id===o.id&&typeof n.ambient.rehost==="function"&&!t.fault;var waitingForAmbient=!t.fault&&ambientMount?.host===e?ambientMount.promise:null;
if(!canReuse&&!waitingForAmbient){cancelMount();ve()}
else if(canReuse)n.ambient.suspendForRehost?.();
var s=tt(o),entry={};
n.entry=entry;
function entering(){return n.entry===entry&&n.state==="STATE_1_TRANSITION_400MS"}
n.layer=s;
D("STATE_1_TRANSITION_400MS");
return afterModelPaint().then(()=>{
if(!entering())return {ok:false,reason:"ENTRY_CANCELLED"};
s.setAttribute("data-sv-msp-shell","true");
s.setAttribute("data-sv-msp-first-paint","true");
s.removeAttribute("data-sv-msp-shell-parked"),s.inert=false,s.hidden=false,
s.setAttribute("data-sv-msp-entered","true"),
f.SVElevationArbiter&&typeof f.SVElevationArbiter.requestElevation=="function"&&f.SVElevationArbiter.requestElevation("SV-Spatial-Source","model-space:"+o.id,{triggerEl:e,onPause:()=>pauseSpace(entry,s),onResume:()=>resumeSpace(entry,s),onRetreat:function(u){n.state!=="STATE_0_AMBIENT"&&!n.retreating&&j(u||"ARBITER_RETREAT",false,true)}});
n.metrics.lastAscendInpMs=Number((M()-a).toFixed(2));var p=Ne();n.tier=p.tier,s.setAttribute("data-sv-fx-tier",p.tier),s.setAttribute("data-sv-stage-b-lod",p.mobile?"4k-clamped":"4k-atlas");if(new URLSearchParams(f.location.search).get("sv_fx_model")==="off"){
  s.removeAttribute("data-sv-msp-first-paint");
  document.documentElement.setAttribute("data-sv-msp-lock","true");
  r.prepareEntry?.(n);
  return W("USER_2D");
}var v=[],b=t.fault||{};entry.abortLoad=()=>v.forEach(c=>c.abort());return afterModelPaint().then(async function(){
  if(!entering())return null;
  s.removeAttribute("data-sv-msp-first-paint");
  document.documentElement.setAttribute("data-sv-msp-lock","true");
  r.prepareEntry?.(n);
  if(r.renderEntry){
    for(const commit of r.renderEntry(n,{full:true})){
      if(!entering())return null;
      measureSlice("entry-dom",commit);
      await afterModelPaint();
    }
  }else r.render(n,{full:true});
  await afterModelPaint();
  if(!entering())return null;
  if(waitingForAmbient&&!canReuse){
    await waitingForAmbient;
    if(!entering())return null;
    canReuse=n.ambient&&n.ambientHost===e&&n.ambientPreset.id===o.id;
    if(canReuse)n.ambient.suspendForRehost?.();
  }
  return canReuse?n.ambientAssets:de(o,Object.assign({tier:p.tier,mobile:p.mobile,registerAbort:function(u){if(entering())v.push(u);else u.abort()}},b));
}).then(async function(u){
  if(!u||!entering())return{ok:false,reason:"RETREATED_DURING_LOAD"};n.assets=u,n.profile=u.profile,n.metrics.loadMs=u.loadMs;s.removeAttribute("data-sv-msp-shell");var c=await fe(true,canReuse?n.ambient:null);if(!entering())return {ok:false,reason:"RETREATED_DURING_LOAD"};return c?(setTimeout(function(){entering()&&(D("STATE_2_ASCENDED"),syncSlotPort(n.renderer,"sv-model-space-"+o.id),re("sv:model-space:ascended",{preset:o.id,tier:n.tier}),n.renderer&&n.renderer.startStageB(),afterModelPaint().then(()=>{
  if(n.entry===entry&&n.state==="STATE_2_ASCENDED"){
    const heading=s.querySelector("[data-sv-msp-heading]");
    heading?.focus({preventScroll:true});
  }
}))},Math.max(0,400-(M()-a))),{ok:true,state:"STATE_1_TRANSITION_400MS",preset:o.id,lod:u.lod,inpMs:n.metrics.lastAscendInpMs}):W("WEBGL_CONTEXT_LOST")}).catch(function(u){if(!entering())return{ok:false,reason:"RETREATED_DURING_LOAD"};var c=u&&u.message||"MALFORMED_CONFIG";return(/^HTTP_/.test(c)||c==="Failed to fetch")&&(c="MALFORMED_CONFIG"),W(c,u&&u.missing)})})}).catch(function(o){return{ok:false,reason:o&&o.message||"PRESET_LOAD_FAILED"}})}); }const SLOT_PORT_SCHEMA = "sv.slot-port.v1.1";
const slotPortRows = new Map();
const stageKind = id => /^sv-model-space-(bundle|mto)(?:-|$)/.exec(id)?.[1];
const shorten = (value, count) => Array.from(String(value ?? "")).slice(0,count).join("");
function readSlotPort(payload, stageId) {
  const canonical = payload?.schemaVersion === SLOT_PORT_SCHEMA;
  if (payload?.schemaVersion !== undefined && !canonical) return;
  if (!canonical && payload?.schema !== SLOT_PORT_SCHEMA && payload?.schema_version !== SLOT_PORT_SCHEMA) return;
  if (payload.stageId !== (canonical ? stageKind(stageId) : stageId) || !Array.isArray(payload.slots)) return;
  const ca = /^\/en-ca(\/|$)/i.test(location.pathname) || C()?.getState?.().market === "en-ca";
  const rows = new Array(6);
  for (const slot of payload.slots) {
    if (!slot || slot.isPrivilegeCompanion || !Number.isInteger(slot.slotIndex)) continue;
    const index = slot.slotIndex - Number(canonical);
    if (index < 0 || index >= 6) continue;
    rows[index] = null;
    if (slot.occupied === false || (!slot.occupied && !slot.sku && !slot.skuId)) continue;
    const sku = String(slot.sku || slot.skuId || "");
    const product = sku ? qe()?.getItemById?.(sku) : null;
    if (ca && [product,slot].some(row => row && (row.is_food || row.isFood ||
        [1,2,3].includes(Number(row.pool_number ?? row.poolNumber)) ||
        /^(food|coffee|snack|breakfast|pantry)/i.test(row.category || "")))) continue;
    const label = slot.overLabel || {};
    const item = {
      ...product, ...slot, slotIndex:index, sku,
      title:slot.title || product?.title,
      subtitle_sensory:slot.subtitle || product?.subtitle_sensory,
      finish:shorten(slot.finish ?? product?.finish,32),
      engraving_text:shorten(slot.engravingText ?? product?.engraving_text,24),
      overLabel:{...label, ddpComplianceLine:label.complianceLine ?? label.ddpComplianceLine}
    };
    delete item.engravingText;
    delete item.overLabel.complianceLine;
    rows[index] = {sku,item,primaryUrl:slot.imageUrl4000k || product?.imageUrl4000k,
      fallbackUrl:slot.imageFallbackUrl || product?.imageFallbackUrl};
  }
  return rows;
}
function syncSlotPort(renderer, stageId) {
  const state = f.__SV_SLOT_PORT_STATE__;
  const rows = slotPortRows.get(stageId) || readSlotPort(state?.[stageId] ?? state?.[stageKind(stageId)] ??
    (state?.slots ? state : qe()?.getSlotState?.(stageId)), stageId);
  if (rows) renderer?.setCardPortSlots(rows);
}
let storeDirty = false, syncPending = false;
const syncTurn=()=>typeof f.requestAnimationFrame==="function"?afterModelPaint():new Promise(resolve=>setTimeout(resolve,0));
function scheduleSync() {
  if (syncPending) return;
  syncPending = true;
  const target = n.mech;
  syncTurn().then(() => {
    syncPending = false;
    if (target !== n.mech) {storeDirty=false;return;}
    const refresh = storeDirty;
    storeDirty = false;
    if (n.renderer && n.preset && n.state!=="STATE_1_TRANSITION_400MS")
      syncSlotPort(n.renderer,"sv-model-space-"+n.preset.id);
    if (refresh && target) {
      const token = mountToken;
      syncTurn().then(() => {
        if (token===mountToken && target===n.mech && !governor?.signal?.aborted) target.onStoreChange(n);
      });
    }
  });
}
function acceptSlots(payload) {
  const kind = payload?.stageId;
  const id = kind === "bundle" || kind === "mto" ? "sv-model-space-"+kind+"-studio-v25" : kind;
  if (!stageKind(id)) return false;
  const rows = readSlotPort(payload,id);
  if (!rows) return false;
  const prior=slotPortRows.get(id);
  rows.forEach((row,index)=>{
    const previous=prior?.[index];
    if (row?.sku && row.sku===previous?.sku) {
      row.primaryUrl ||= previous.primaryUrl;
      row.fallbackUrl ||= previous.fallbackUrl;
    }
  });
  slotPortRows.set(id,rows);
  if (id === "sv-model-space-"+n.preset?.id) scheduleSync();
  return true;
}
f.addEventListener("sv:model-data:sync",event => acceptSlots(event.detail));
function publishSlots(payload) {
  if (payload?.schemaVersion !== undefined ? !["mto","bundle"].includes(payload.stageId) : !stageKind(payload?.stageId)) return false;
  if (!Array.isArray(payload.slots) || (payload.schemaVersion ?? payload.schema) !== SLOT_PORT_SCHEMA) return false;
  f.__SV_SLOT_PORT_STATE__ = {...f.__SV_SLOT_PORT_STATE__, [payload.stageId]:payload};
  f.dispatchEvent(new CustomEvent("sv:model-data:sync",{detail:payload}));
  return true;
}

const profiles = new Map(), requests = new Map();
const ranges = {emptyDamping:[12,19], fullDamping:[10,18], detentDeg:[1,6], grazing:[0,.08],
  desktopBias:[-.12,0], wideBias:[-.055,0], seamPeakMs:[200,240]};
async function loadMechanismPack({stage,url,sha256} = {}) {
  if (!["bundle","mto"].includes(stage)) return false;
  requests.get(stage)?.abort();
  profiles.delete(stage);
  const controller = new AbortController();
  requests.set(stage,controller);
  const timeout = setTimeout(() => controller.abort(),3000);
  try {
    const target = new URL(url,location.href);
    const local = ["127.0.0.1","localhost"].includes(location.hostname) && target.origin === location.origin;
    const remote = target.origin === "https://assets.spacevanta.com" &&
      /^\/sv-model\/mechanisms\/v1\/[\w.-]+\.json$/.test(target.pathname);
    if (!(local || remote) || target.username || target.password || !/^[a-f0-9]{64}$/i.test(sha256)) return false;
    const response = await fetch(target,{signal:controller.signal,redirect:"error",credentials:"omit"});
    if (!response.ok || Number(response.headers.get("content-length")) > 8192) return false;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > 8192) return false;
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256",bytes));
    if (controller.signal.aborted || Array.from(hash,x=>x.toString(16).padStart(2,"0")).join("") !== sha256.toLowerCase()) return false;
    const pack = JSON.parse(new TextDecoder().decode(bytes));
    if (pack.schemaVersion !== "sv.mechanism-pack.v1.0" || pack.stage !== stage || !pack.tuning) return false;
    for (const [key,value] of Object.entries(pack.tuning)) {
      if (!Object.hasOwn(ranges,key) || !Number.isFinite(value) ||
          value < ranges[key][0] || value > ranges[key][1]) return false;
    }
    profiles.set(stage,Object.freeze({...pack.tuning}));
    return true;
  } catch { return false; }
  finally {
    clearTimeout(timeout);
    if (requests.get(stage) === controller) requests.delete(stage);
  }
}
let governor, backend;
function budget() {
  const excluded = /^(?:\/[a-z]{2}-[a-z]{2})?\/(?:checkout|cart\b|policies\b|pages\/policy)/i.test(location.pathname);
  const waveWeight = excluded || governor?.signal?.aborted ? 0 : ye(Number(governor?.waveWeight ?? 100),0,100);
  return {waveWeight,sliceMs:ye(Number(governor?.sliceMs)||8,1,20),idleMs:500,signal:governor?.signal};
}
function applyBudget() {
  if (!budget().waveWeight) {
    cancelMount();
    if (n.renderer) Pe();
    if (n.ambient) ve();
  }
}
function attachBudgetGovernor(next) {
  governor?.signal?.removeEventListener("abort",applyBudget);
  governor = next;
  governor?.signal?.addEventListener("abort",applyBudget,{once:true});
  applyBudget();
  return budget();
}
function negotiate(tier, mobile=O()) {
  const selected = ["r1","r2","r3","r4"].includes(tier) ? tier : "r1";
  const level = mobile && selected === "r4" ? "r3" : selected;
  return {tier:level,maxPx:{r1:1024,r2:2048,r3:4096,r4:12288}[level],progressive:level==="r4"?[8192,12288]:[]};
}
function connectHost() {
  if (qe()) qe().publishSlots = publishSlots;
  const bridge = f.SVSmartBridge ||= {};
  const register = bridge.registerEcoModule?.bind(bridge);
  const registry = new Map();
  bridge.registerEcoModule = function(def,...args) {
    if (typeof def === "string") return bridge.registerEcoModule({id:def,capabilities:args[0],stateSlice:args[1],routes:args[2]});
    if (!def?.id) return {ok:false};
    if (register) return register.length <= 1 ? register(def) : register(def.id,def.capabilities,def.stateSlice,def.routes);
    registry.set(def.id,def);
    return {ok:true,id:def.id};
  };
  bridge.getRegisteredModules ||= () => [...registry.values()];
  for (const id of ["bundle","mto"]) {
    if (!bridge.getRegisteredModules().some(module=>module.id===id))
      bridge.registerEcoModule({id,capabilities:["3d"],stateSlice:id==="bundle"?"bundleView":"mtoDraft",
        routes:[id==="bundle"?"/pages/bundles":"/pages/made-to-order"]});
  }
  const router = f.SVIntentRouter;
  if (router) router.propose = (intent,data) => {
    if (!["MOVE_MTO_TO_BUNDLE","APPLY_MODEL_GROUP"].includes(intent) || !data ||
        typeof data[intent==="APPLY_MODEL_GROUP"?"groupId":"sku_id"] !== "string")
      return {ok:false,llmCallsCount:0};
    return {...router.dispatch(intent,data),llmCallsCount:0};
  };
  const tiers = f.SVAssetTierNegotiator ||= {};
  const existing = tiers.negotiate?.bind(tiers);
  tiers.negotiate = (input,viewport) => {
    if (typeof input !== "string" && existing) return existing(input,viewport);
    return negotiate(input, O() || viewport===true || (typeof viewport==="number" && viewport<=959));
  };
}

let leaderTimer, leaderAnimation, leaderLine, edgeObserver, postReleaseUntil=0, leaderEpoch=0,edgeFrame=0;
const edgeRects=new Map();
let edgeLayer, edgeCanvas;
const edgeSelectors=['[data-sv-drawer-edge="specs"]','[data-sv-drawer-edge="info"]',
  '[data-sv-drawer-edge="configure" i]','[aria-label="Configure" i]',
  '[data-sv-zone-info][data-sv-open=true]','[data-sv-zone-dock]'];
function cacheEdges(){
  if(!edgeLayer||edgeLayer.hidden)return;
  if(isPointerActive){afterPointer("edges",observeEdges);return}
  for(const el of edgeRects.keys()){
    const visible=el===edgeCanvas || el.isConnected&&!el.closest('[hidden],[inert],[aria-hidden="true"]')&&
      el.checkVisibility?.({opacityProperty:true,visibilityProperty:true})!==false;
    edgeRects.set(el,visible?el.getBoundingClientRect():null);
  }
}
function observeEdges(){
  const layer=n.layer,canvas=n.renderer?.canvas;
  if(!layer||!canvas||layer.hidden||n.state==="STATE_0_AMBIENT")return;
  if(isPointerActive){afterPointer("edges",observeEdges);return}
  if(!leaderLine){
    leaderLine=document.createElement("div");
    leaderLine.setAttribute("aria-hidden","true");
    leaderLine.dataset.svOpticalLeader="";
    leaderLine.style.cssText="position:fixed;left:0;top:0;width:256px;height:1.5px;opacity:0;pointer-events:none;contain:layout style paint;z-index:2147483646;transform-origin:left center;background:linear-gradient(90deg,rgb(229 255 255),rgb(29 107 255) 23%,rgb(29 107 255) 85%,rgb(229 255 255))";
    (layer.closest(":modal")||document.body).append(leaderLine);
  }
  edgeLayer=layer;edgeCanvas=canvas;
  edgeObserver?.disconnect();
  edgeRects.clear();
  edgeRects.set(canvas,null);
  for(const selector of edgeSelectors){
    const root=selector.startsWith("[data-sv-zone")?layer:document;
    for(const el of root.querySelectorAll(selector))edgeRects.set(el,null);
  }
  if(f.ResizeObserver){
    edgeObserver ||= new ResizeObserver(cacheEdges);
    for(const el of edgeRects.keys())edgeObserver.observe(el);
  }else f.requestAnimationFrame(cacheEdges);
}
f.addEventListener("scroll",()=>{
  if(!edgeLayer||edgeFrame)return;
  edgeFrame=f.requestAnimationFrame(()=>{edgeFrame=0;cacheEdges()});
},true);
function cueLeader(released) {
  if(isPointerActive||released!==true && M()<postReleaseUntil)return;
  clearTimeout(leaderTimer);
  if (isPointerActive || n.entry?.restoring || !n.layer || !n.renderer || H() || !budget().waveWeight) return;
  const epoch=++leaderEpoch;
  leaderTimer=setTimeout(()=>{
    f.requestAnimationFrame(()=>{
      if(isPointerActive||epoch!==leaderEpoch)return;
      measureSlice("leader-geometry",show);
    });
  },40);
  function show(){
    const layer = n.layer, renderer = n.renderer;
    if (!renderer || !layer || layer.hidden) return;
    const bundle = n.preset.mechanism === "bundle-tray";
    const state = n.mech._st || n.mech.getState?.();
    const index = bundle ? state?.selectedBay : state?.selectedSat;
    const name = (bundle ? "HS_BAY_" : "HS_MTO_01_SAT_") + String((index ?? 0)+1).padStart(2,"0");
    const anchor = projectAnchors().find(point=>point.name===name);
    if (!anchor) return;
    const canvas=edgeRects.get(edgeCanvas);
    if(!canvas||edgeCanvas!==renderer.canvas||!leaderLine)return;
    const poly=!bundle && index>=0 ? renderer.cardScreenPoly(index) : [];
    // Use the convex hull's interior, even when the semantic anchor is off-card.
    const x=poly.length?poly.reduce((v,p)=>v+p[0],0)/poly.length:canvas.left+canvas.width*anchor.x;
    const y=poly.length?poly.reduce((v,p)=>v+p[1],0)/poly.length:canvas.top+canvas.height*anchor.y;
    let panel;
    for(const [el,rect] of edgeRects){
      if(el===edgeCanvas||!rect?.width||!rect.height||rect.right<=0||
        rect.left>=f.innerWidth||rect.bottom<=0||rect.top>=f.innerHeight)continue;
      if(x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom)continue;
      panel=rect;break;
    }
    if(!panel)return;
    const dx = Math.min(panel.right,Math.max(panel.left,x))-x;
    const dy = Math.min(panel.bottom,Math.max(panel.top,y))-y;
    if (Math.hypot(dx,dy)<1) return;
    let start=0;
    if (!bundle && index>=0) {

      for (let i=0;i<poly.length;i++) {
        const [ax,ay]=poly[i], [bx,by]=poly[(i+1)%poly.length];
        const ex=bx-ax,ey=by-ay,det=dx*ey-dy*ex;
        if (Math.abs(det)<1e-6) continue;
        const along=((ax-x)*ey-(ay-y)*ex)/det;
        const across=((ax-x)*dy-(ay-y)*dx)/det;
        if (across>=0 && across<=1 && along>start && along<=1) start=along;
      }
    }
    leaderAnimation?.cancel();
    const length=(1-start)*Math.hypot(dx,dy);
    const transform="translate3d("+(x+start*dx)+"px,"+(y+start*dy)+"px,0) rotate("+Math.atan2(dy,dx)+"rad) scaleX("+length/256+")";
    leaderAnimation=leaderLine.animate([{transform,opacity:0},{transform,opacity:1,offset:.14},
      {transform,opacity:.92,offset:.6},{transform,opacity:0}],360);
  }
}
f.addEventListener("sv:model-space:anchors",cueLeader);
f.addEventListener("resize",()=>{observeEdges();cueLeader()});
for (const type of ["focusin","input"]) {
  f.addEventListener(type,event=>{
    if (!isPointerActive && n.layer?.contains(event.target) && event.target.closest?.("button,[data-sv-orbit-lock]")) cueLeader();
  });
}

async function fe(e,prior,checkpoint){
const owner=n.entry,epoch=mountToken;
var t=n.preset,a=n.assets,i=n.layer,o=i.querySelector("[data-sv-zone-center-canvas]");n.renderer&&(n.renderer.dispose(),n.renderer=null);var r=n.mech,s=we(a.profile),options={restoring:!!checkpoint,checkpoint:checkpoint?.render,
  publishRestored(){
    if(!owner||owner.paused||owner!==n.entry||mountToken!==epoch)return false;
    n.renderer=l;
    return true;
  },eventTarget:n.host,ambient:false,stageId:"sv-model-space-"+t.id,mobile:O(),lod:a.lod,tier:n.tier,modeKind:t.mechanism==="mto-stage"?"mto":"bundle",articulatedNodes:a.profile.articulated_nodes||[],defaultPaletteCtx:t.default_palette_ctx||"coffee-ritual",lineage:s,guard:a.profile.p2_anti_misorbit_guard,tactile:a.profile.p2_tactile,ceremonyMs:(a.profile.p2_milestone_seal_ceremony||{}).duration_ms_max,initialLidDeg:e?(a.profile.p2_lid_ceremony||{}).state0_ambient_ajar_deg||12:(a.profile.p2_lid_ceremony||{}).state2_ascended_open_deg||72,initialDolly:e?1.18:1,sampleTiles:r.sampleTiles(),desktopFitPct:t.layout&&t.layout.desktop_fit_width_pct?t.layout.desktop_fit_width_pct/100:.49,fitHeightPct:O()?.8:.92,centerBiasY:O()?.02:0,onSelect:function(v,b){afterPointer("select",()=>{if(n.entry===owner){r.onSelect(n,v,b);cueLeader()}})},onStageSelect:function(){typeof r.onStageSelect=="function"?r.onStageSelect(n):r.onCrest(n)},onCardFlip:function(v,b){afterPointer("flip",()=>{if(n.entry===owner){r.onCardFlip(n,v,b);cueLeader()}})},onCardMove:function(v,b){r.onCardMove(n,v,b)},onFlickRemove:function(v){r.onFlickRemove(n,v)},onCrest:function(){r.onCrest(n)},onLid:function(){r.onLid(n)},onEmptyTap:function(){r.onEmptyTap(n)},onInteraction:function(v){i.setAttribute("data-sv-msp-interacting",v),clearTimeout(n._intT),n._intT=setTimeout(function(){i.removeAttribute("data-sv-msp-interacting")},700)},onBreaker:function(v){i.setAttribute("data-sv-msp-breaker",v),v==="L2"&&W("FPS_BREAKER_L2")},onContextLost:function(){W("WEBGL_CONTEXT_LOST")}};var l;if(prior&&prior.rehost(o,options)){l=prior;n.ambient=null;n.reusedAmbient=true}else{if(prior)ve();l=await mountRenderer(o,a,options);n.reusedAmbient=false}
if(!l.ok)return n.lastRendererError=l.detail||l.reason,false;
if (checkpoint) {
  if(!owner||owner!==n.entry||epoch!==mountToken){l.dispose();return false}
  owner.rebuilding=l;
  try{
    if(!await l.restoreCheckpoint(checkpoint.render)||n.renderer!==l){
      l.dispose();
      return false;
    }
  }catch(error){l.dispose();throw error}
  finally{if(owner.rebuilding===l)owner.rebuilding=null}
  observeEdges();
  syncSlotPort(l,options.stageId);
  return true;
}
if(n.renderer=l,i.setAttribute("data-sv-msp-mode","3d"),typeof r.onRendererReady=="function"&&r.onRendererReady(n,l,{ambient:false,entering:e}),r.syncRenderer(n,{animateDrop:false}),a.profile.p2_lid_ceremony){var p=a.profile.p2_lid_ceremony;l.setLid(Number(p.state2_ascended_open_deg||72),!e)}l.setGlowBase(0);l.setDolly(1,!e);
observeEdges();
syncSlotPort(l, options.stageId);
if (options.modeKind === "bundle") syncBundleFraming(i);
return await l.whenSized() && n.renderer===l;
}function W(e,t){cancelMount();var a=n.layer;return n.fallbackReason=e,n.faults.push({ts:Date.now(),reason:e,missing:t||null}),n.renderer&&(n.metrics.lastAbortMs=n.renderer.abortStageB(),n.renderer.dispose(),n.renderer=null),n.mode="2d",D("STATE_3_RETREAT_OR_2D"),a&&(a.removeAttribute("data-sv-msp-shell"),a.setAttribute("data-sv-msp-mode","2d-minimal"),a.setAttribute("data-sv-msp-fallback-reason",e),n.mech&&n.mech.render(n,{full:true})),re("sv:model-space:fallback",{reason:e,missing:t||null}),{ok:false,fallback:"2d-minimal",reason:e,recoveredSilently:true,missing:t||null}}function Pe(){cancelMount();n.entry?.abortLoad?.();var e=M(),t=0;return n.renderer&&(t=n.renderer.abortStageB(),n.renderer.dispose(),n.renderer=null),n.metrics.lastAbortMs=Number(Math.max(t,M()-e>2?t:M()-e).toFixed(3)),ee("2d"),n.mode="2d",n.fallbackReason="USER_2D",n.layer&&(n.layer.removeAttribute("data-sv-msp-shell"),n.layer.setAttribute("data-sv-msp-mode","2d-minimal"),n.layer.setAttribute("data-sv-msp-fallback-reason","USER_2D")),D("STATE_3_RETREAT_OR_2D"),n.mech&&n.mech.render(n,{full:true}),{ok:true,abortMs:n.metrics.lastAbortMs}}async function Ce(){if(!n.assets)return et();ee("3d"),n.mode="3d",n.fallbackReason="",n.layer.removeAttribute("data-sv-msp-fallback-reason"),n.layer.setAttribute("data-sv-msp-mode","3d"),n.mech.render(n,{full:true});var token=mountToken, e=await fe(false);
if(token!==mountToken)return {ok:false,reason:"MOUNT_ABORTED"};
return e?(D("STATE_2_ASCENDED"),{ok:true}):W("WEBGL_CONTEXT_LOST")}function et(){var e=n.host,t=n.trigger;return j("RELOAD",false),L(e,{trigger:t})}function j(e,t,a){var retreatStarted=M();if(n.retreating)return{ok:true,abortMs:n.metrics.lastAbortMs||0,reason:e};n.retreating=true;endSession();cancelMount();n.entry?.abortLoad?.();
n.entry?.rebuilding?.dispose();
for(const face of n.entry?.checkpoint?.render?.atlas?.faces||[])face?.close?.();
n.entry=null;var i=n.layer,o=0,r=n.renderer;if(r){o=r.abortStageB();var s=n.profile&&n.profile.p2_lid_ceremony||{};r.setLid(Number(s.retreat_to_deg||12))}n.metrics.lastAbortMs=o,D("STATE_3_RETREAT_OR_2D"),i&&(i.removeAttribute("data-sv-msp-shell"),i.removeAttribute("data-sv-msp-first-paint"),i.removeAttribute("data-sv-msp-entered"));var l=function(){if(n.renderer){if(!t&&n.reusedAmbient&&n.renderer.returnToAmbient())n.ambient=n.renderer;else n.renderer.dispose();n.renderer=null}n.reusedAmbient=false;n.ambient?.resumeAfterRehost?.();
if(n.ambient&&n.preset?.mechanism==="mto-stage"&&i?.dataset.svMtoFormation==="FORMATION_WORKBENCH"){
  const ambient=n.ambient;
  afterModelPaint().then(()=>{
    if(n.ambient===ambient&&n.state==="STATE_0_AMBIENT")n.mech?.onRendererReady?.({renderer:ambient,preset:n.preset,assets:n.ambientAssets,layer:null},ambient,{ambient:true});
  });
}i&&(i.hidden=true),document.documentElement.removeAttribute("data-sv-msp-lock"),n.retreating=false,t&&ee("2d"),n.mode=Qe()==="2d-minimal"&&e!=="POPSTATE_BACK"?"2d":"3d",n.fallbackReason="",D("STATE_0_AMBIENT"),n.trigger&&restoreTriggerFocus(n.trigger),!n.ambient&&e!=="SECTION_UNLOAD"&&_e(n.host),re("sv:model-space:retreated",{reason:e,abortMs:o})};return l(),!a&&f.SVElevationArbiter&&n.preset&&y(function(){f.SVElevationArbiter.releaseElevation("SV-Spatial-Source","model-space:"+n.preset.id,e||"RETREAT")}),n.metrics.lastRetreatHandlerMs=M()-retreatStarted,{ok:true,abortMs:o,reason:e}}
function restoreTriggerFocus(trigger){
  f.requestAnimationFrame(()=>setTimeout(()=>{
    if(n.state==="STATE_0_AMBIENT"&&n.trigger===trigger)y(()=>trigger.focus({preventScroll:true}));
  },0));
}
const emptyAnchors = Object.freeze([]);
function projectAnchors() {
  return y(() => n.renderer?.projectAnchors?.() || emptyAnchors, emptyAnchors);
}
function setFocalBias(x, yOffset) {
  const inspect = n.preset?.mechanism === "bundle-tray" &&
    n.layer?.querySelector('[data-sv-zone-info][data-sv-open="true"]');
  return y(() => n.renderer?.setFocalBias?.(inspect ? 0 : x, yOffset) === true, false);
}
const observedBundleInspectors = new WeakSet();
function syncBundleFraming(layer) {
  const info = layer.querySelector("[data-sv-zone-info]");
  if (info && !observedBundleInspectors.has(info)) {
    const observer = new MutationObserver(() => {
      if (n.layer === layer && !layer.hidden) setFocalBias(-.0675, 0);
    });
    observer.observe(info, {attributes:true, attributeFilter:["data-sv-open"]});
    observedBundleInspectors.add(info);
  }
  setFocalBias(-.0675, 0);
}
function D(e){n.state=e,n.layer&&n.layer.setAttribute("data-sv-msp-state",e),n.host&&n.host.setAttribute("data-sv-model-space-state",e),document.documentElement.setAttribute("data-sv-model-space-state",e)}function bindActions(layer){
  const inputs=new Map();let frame=0;
  layer.addEventListener("pointermove",event=>{
    if(isPointerActive)event.stopPropagation();
  });
  layer.addEventListener("click",event=>{
    const target=event.target;
    if(!target?.closest)return;
    if(!event.isTrusted&&target.hasAttribute("data-sv-mto-stage-switch")&&n.mech?._st?.formation==="FORMATION_WORKBENCH"&&layer.dataset.svAtelierTab==="configure"&&n.mech._st.stage!=="stage3")return;
    const entry=n.entry;
    f.requestAnimationFrame(()=>afterPointer("panel-click",()=>{
      if(n.entry!==entry||layer.hidden||!target.isConnected)return;
      if(target.closest("[data-sv-msp-close]"))return j("CLOSE_BUTTON",false);
      if(target.closest("[data-sv-msp-2d]"))return n.mode==="3d"?Pe():Ce();
      n.mech?.onClick?.(n,event);
      cueLeader();
    }));
  });
  layer.addEventListener("input",event=>{
    inputs.set(event.target,event);
    if(frame)return;
    frame=f.requestAnimationFrame(()=>{
      frame=0;
      for(const input of inputs.values()){
        if(n.layer===layer&&!layer.hidden&&input.target.isConnected)n.mech?.onInput?.(n,input);
      }
      inputs.clear();
    });
  });
}
function tt(e){var t=document.querySelector('[data-sv-model-space-layer="'+e.id+'"]');if(t)return t;t=document.createElement("div"),t.className="sv-msp-layer",t.setAttribute("data-sv-model-space-layer",e.id),t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label",e.title||"Model Space"),t.setAttribute("data-sv-sector","business"),t.setAttribute("data-sv-palette-ctx",e.default_palette_ctx||"coffee-ritual"),t.hidden=true,t.innerHTML='<header class="sv-msp-topbar">  <div class="sv-msp-title-group">    <span class="sv-msp-crest" data-sv-logo-mark="sv-primary" data-sv-fx-carrier="inline:brand-logo-seam" style="display:inline-flex;align-items:center;"><svg class="sv-brand-mark-svg" data-sv-brand-img="true" viewBox="250 195 650 705" width="24" height="24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none"><defs><linearGradient id="svEngLT" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="rgb(176, 180, 189)"/><stop offset="82%" stop-color="rgb(196, 198, 204)"/><stop offset="100%" stop-color="rgb(219, 217, 218)"/></linearGradient><linearGradient id="svEngLD" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="rgb(111, 115, 127)"/><stop offset="65%" stop-color="rgb(75, 79, 90)"/><stop offset="100%" stop-color="rgb(49, 53, 64)"/></linearGradient><linearGradient id="svEngLV" x1="15%" y1="0%" x2="90%" y2="100%"><stop offset="0%" stop-color="rgb(242, 241, 240)"/><stop offset="100%" stop-color="rgb(176, 180, 189)"/></linearGradient><linearGradient id="svEngLS" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="rgb(229, 255, 255)"/><stop offset="48%" stop-color="rgb(29, 107, 255)"/><stop offset="100%" stop-color="rgb(10, 108, 245)"/></linearGradient></defs><polygon points="291,363 540,217 668,293 651,331 562,355 423,434 524,544 434,602 294,515" fill="url(#svEngLD)"/><polygon points="291,363 540,217 668,293 562,355 423,434" fill="url(#svEngLT)"/><polygon points="291,363 423,434 434,602 294,515" fill="url(#svEngLD)"/><polygon points="440,610 525,556 566,631" fill="url(#svEngLT)"/><polygon points="274,789 566,636 553,818 418,878" fill="url(#svEngLD)"/><polygon points="547,533 646,597 718,706 585,789 597,634" fill="url(#svEngLT)"/><polygon points="597,634 718,706 585,789" fill="url(#svEngLD)"/><polygon points="417,300 426,296 426,435 415,431" fill="url(#svEngLS)"/><polyline points="423,434 524,544 434,602" stroke="url(#svEngLS)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="440,610 566,631 274,789" stroke="url(#svEngLS)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><polyline points="547,533 597,634 718,706 585,789" stroke="url(#svEngLS)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><polygon points="609,480 696,525 737,598 738,571 875,449 735,677" fill="url(#svEngLV)" stroke="rgb(111, 115, 127)" stroke-width="2"/><polyline points="609,480 735,677 875,449" stroke="url(#svEngLS)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>    <h2 class="sv-msp-title" tabindex="-1" data-sv-msp-heading data-sv-editorial-display="true"></h2>    <div class="sv-msp-switcher" data-sv-msp-switcher></div>  </div>  <div class="sv-msp-top-actions">    <button type="button" class="sv-msp-hairline-btn" data-sv-msp-2d>2D</button>    <button type="button" class="sv-msp-hairline-btn sv-msp-close" data-sv-msp-close>Close</button>  </div></header><div class="sv-msp-center" data-sv-zone-center>  <div class="sv-msp-canvas-host" data-sv-zone-center-canvas data-sv-stage-id="sv-model-space-'+Te(e.id)+'"></div>  <div class="sv-msp-hs-layer" data-sv-msp-hs-layer aria-hidden="true"></div></div><aside class="sv-msp-info" data-sv-zone-info data-sv-open="false" aria-label="Piece details"></aside><aside class="sv-msp-guide" data-sv-zone-guide aria-label="How this box works"></aside><nav class="sv-msp-rail" data-sv-zone-rail aria-label="Box slots"></nav><div class="sv-msp-selbar" data-sv-msp-selbar data-sv-empty="true"></div><section class="sv-msp-dock" data-sv-zone-dock aria-label="Quick add"></section><div class="sv-msp-fallback" data-sv-msp-fallback hidden></div><div class="sv-msp-toast" data-sv-msp-toast role="status" aria-live="polite" hidden></div><div class="sv-msp-z1" data-sv-zone="Z1" data-sv-z-zone="Z1" data-sv-zone-z1></div><div class="sv-msp-debug" data-sv-msp-debug hidden></div>',document.body.appendChild(t),bindActions(t);
var a="",i=function(r){if(!r||!r.tagName)return false;var s=r.tagName.toUpperCase();if(s==="TEXTAREA"||s==="SELECT")return true;if(s==="INPUT"){var l=String(r.getAttribute("type")||"text").toLowerCase();return l!=="range"&&l!=="button"&&l!=="submit"&&l!=="checkbox"&&l!=="radio"}return false},o=function(){a&&(x(false,a),a="")};t.querySelector("[data-sv-msp-heading]").textContent=e.title||"Model Space";
  return t.addEventListener("change",function(r){var s=r.target&&r.target.closest?r.target.closest("[data-sv-orbit-lock]"):null;s&&!i(s)&&x(false,s.getAttribute("data-sv-orbit-lock")||"pointer"),o(),n.mech&&n.mech.onChange&&n.mech.onChange(n,r)}),t.addEventListener("focusin",function(r){var s=r.target&&r.target.closest?r.target.closest("[data-sv-orbit-lock]"):null;s&&i(s)&&x(true,s.getAttribute("data-sv-orbit-lock")||"focus")}),t.addEventListener("focusout",function(r){var s=r.target&&r.target.closest?r.target.closest("[data-sv-orbit-lock]"):null;s&&x(false,s.getAttribute("data-sv-orbit-lock")||"focus")}),t.addEventListener("pointerdown",function(r){var s=r.target&&r.target.closest?r.target.closest("[data-sv-orbit-lock]"):null;if(s){var l=s.getAttribute("data-sv-orbit-lock")||"pointer";a=l,x(true,l)}}),t.addEventListener("pointerup",function(r){var s=r.target&&r.target.closest?r.target.closest("[data-sv-orbit-lock]"):null;s&&x(false,s.getAttribute("data-sv-orbit-lock")||"pointer"),o()}),t.addEventListener("pointercancel",o),f.addEventListener("pointerup",o),f.addEventListener("pointercancel",o),t.addEventListener("keydown",function(r){n.mech&&n.mech.onKey&&n.mech.onKey(n,r)}),t}function x(e,t){return n.renderer&&typeof n.renderer.setInputOrbitLock=="function"?n.renderer.setInputOrbitLock(e,t):false}function rt(e){var t=String(e||"tabletop-object");if(n.layer&&n.layer.setAttribute("data-sv-palette-ctx",t),n.host){n.host.setAttribute("data-sv-palette-ctx",t);var a=n.host.closest&&n.host.closest("[data-sv-section]");a&&a.setAttribute("data-sv-palette-ctx",t)}return n.renderer&&typeof n.renderer.setPaletteContext=="function"&&n.renderer.setPaletteContext(t),t}function ve(){
  if(!n.ambient)return;
  var parked=document.querySelector('[data-sv-msp-shell-parked="true"]');
  if(parked)parked.hidden=true;
  n.ambient.dispose();
  n.ambient=null;
}
function _e(e) {
  const t=e?.querySelector("[data-sv-model-space-ambient]");
  if(!budget().waveWeight||!t||H()||new URLSearchParams(f.location.search).get("sv_fx_model")==="off"){
    e?.setAttribute("data-sv-model-space-state","STATE_0_AMBIENT");
    return;
  }
  if(n.ambientHost===e&&n.ambient)return Promise.resolve(n.ambient);
  if(ambientMount?.host===e)return ambientMount.promise;
  if(n.state!=="STATE_0_AMBIENT")return;
  if(ambientMount)cancelMount();
  const token=mountToken;
  const controller=new AbortController();
  const job={host:e,controller,promise:null};
  const current=()=>token===mountToken&&e.isConnected&&
    (n.state==="STATE_0_AMBIENT"||(n.host===e&&n.state==="STATE_1_TRANSITION_400MS"));
  ambientMount=job;
  job.promise=(async function(){
    const a=await Oe(e);
    if(!current()||a.status==="RESERVED_NEXT_WAVE")return;
    const i=await ke(a.mechanism);
    if(!i||!current())return;
    const o=Ne();
    const r=await de(a,{tier:o.mobile?"r2":"r3",mobile:o.mobile,registerAbort:abort=>{
      if(controller.signal.aborted)abort.abort();
      else controller.signal.addEventListener("abort",()=>abort.abort(),{once:true});
    }});
    if(!current())return;
    ve();
    if(n.state==="STATE_0_AMBIENT"){
      const shell=tt(a);
      shell.setAttribute("data-sv-msp-shell","true");
      shell.setAttribute("data-sv-msp-shell-parked","true");
      shell.inert=true;
      shell.hidden=false;
    }
    t.setAttribute("data-sv-ambient-state","poster");
    const s=t.querySelector("[data-sv-model-space-ambient-canvas]")||t;
    const l=r.profile.p2_lid_ceremony||{};
    const p=await mountRenderer(s,r,{eventTarget:e,ambient:true,stageId:"sv-model-space-ambient-"+a.id,mobile:O(),lod:r.lod,tier:o.tier,modeKind:a.mechanism==="mto-stage"?"mto":"bundle",articulatedNodes:r.profile.articulated_nodes||[],defaultPaletteCtx:a.default_palette_ctx||"coffee-ritual",lineage:we(r.profile),guard:r.profile.p2_anti_misorbit_guard,tactile:r.profile.p2_tactile,initialLidDeg:Number(l.state0_ambient_ajar_deg||12),sampleTiles:i.sampleTiles(),desktopFitPct:a.layout&&a.layout.ambient_fit_width_pct?a.layout.ambient_fit_width_pct/100:a.mechanism==="mto-stage"?.49:.42,fitHeightPct:a.mechanism==="mto-stage"?O()?.8:.78:O()?.78:.6,centerBiasY:a.mechanism==="mto-stage"?(O(),.04):O()?0:.16,onSelect:function(){L(e,{trigger:e.querySelector("[data-sv-model-space-trigger]")})},onEmptyTap:function(){L(e,{trigger:e.querySelector("[data-sv-model-space-trigger]")})},onCrest:function(){},onLid:function(){L(e,{trigger:e.querySelector("[data-sv-model-space-trigger]")})},onContextLost:function(){t.setAttribute("data-sv-ambient-state","poster"),ve()}});
    if(!p.ok)return;
    if(!current()){p.dispose();return}
    if(n.state==="STATE_0_AMBIENT"){
      n.host=e;n.preset=a;n.mode="3d";D("STATE_0_AMBIENT");
    }
    n.ambient=p;n.ambientHost=e;n.ambientAssets=r;n.ambientMech=i;n.ambientPreset=a;
    const space={renderer:p,preset:a,layer:null};
    i.onRendererReady?.(space,p,{ambient:true});
    i.syncRenderer(space,{animateDrop:false});
    if(r.profile.p2_lid_ceremony)p.setLid(Number(l.state0_ambient_ajar_deg||12),true);
    p.setGlowBase(Number((l.state0_seam_glow||{}).intensity||.22));
    Promise.all([p.firstAtlas,p.whenSized()]).then(([,sized])=>{
      if(!sized)return;
      f.requestAnimationFrame(()=>f.requestAnimationFrame(()=>{
        if(n.ambient===p)t.setAttribute("data-sv-ambient-state","live");
      }));
    }).catch(()=>{
      if(n.ambient===p)t.setAttribute("data-sv-ambient-state","poster");
    });
    return p;
  })().catch(()=>{
    if(current())t.setAttribute("data-sv-ambient-state","poster");
  }).finally(()=>{
    if(ambientMount===job)ambientMount=null;
  });
  return job.promise;
}
for(const event of ["shopline:section:unload","section:unload"]){
  document.addEventListener(event,ev=>{
    const el=ev.target;
    if(![n.host,n.ambientHost,ambientMount?.host].some(host=>host&&el.contains?.(host)))return;
    cancelMount();
    n.entry?.abortLoad?.();
    n.entry=null;
    if(n.state!=="STATE_0_AMBIENT")j("SECTION_UNLOAD",true);
    ve();
  });
}
function pe(){var e=document.querySelectorAll("[data-sv-model-space-preset]");Array.prototype.forEach.call(e,function(t){if(t.getAttribute("data-sv-model-space-bound")!=="true"){t.setAttribute("data-sv-model-space-bound","true");var a=t.querySelector("[data-sv-model-space-ambient]");if(a&&typeof IntersectionObserver=="function"){var i=new IntersectionObserver(function(o){o.forEach(function(r){r.isIntersecting&&(i.disconnect(),n.state==="STATE_0_AMBIENT"&&!n.ambient&&_e(t))})},{rootMargin:"120px"});i.observe(a)}else a&&_e(t)}}),pe.bound||(pe.bound=true,document.addEventListener("click",function(t){var a=t.target&&t.target.closest?t.target.closest('[data-sv-model-space-trigger], [data-sv-ascend-trigger="bundle"]'):null;if(a){t.preventDefault();t.stopImmediatePropagation();requestEntry(null,a)}},true))}function nt(){var e={"16078190337932942440441170":Ua("sv-copy/samples/pool5-monogram-4000k.webp"),"16077903942110866329511170":Ua("sv-copy/samples/scene-coffee-4000k.webp"),"16075695105851478577721170":Ua("sv-copy/samples/scene-choco-4000k.webp"),"16077872741237729594831170":Ua("sv-copy/samples/scene-choco-4000k.webp"),"16078190337955927227031170":Ua("sv-copy/samples/mto-matcha-4000k.webp")},t={"16076259261661764230551170":2200,"16077807139069899588741170":2400,"16077709396489066329681170":1800,"16077873110712459007351170":1800,"16077605699530158264661170":2600,"16077903942110866329511170":2800,"16077342851613744237041170":4200,"16077872741237729594831170":1600,"16075695105851478577721170":3400,"16078190337932942440441170":2200,"16078190337955927227031170":3600};function a(v,b){var u=String(b||v&&(v.product_id||v.sku_id)||"");if(v&&v.fallback)return v.fallback;if(e[u])return e[u];var c=Number(v&&v.pool_number||0);return c===1?Ua("sv-copy/samples/pool1-coffee-4000k.webp"):c===2?Ua("sv-copy/samples/pool2-oats-4000k.webp"):c===3?Ua("sv-copy/samples/pool3-snack-4000k.webp"):c===4?Ua("sv-copy/samples/pool4-tabletop-4000k.webp"):Ua("sv-copy/samples/home-hero-4000k.webp")}function i(v,b){var u=a(v,b),c=v&&(v.clean_override_url||v.primary_image_url||v.image)||"",d=c&&!/^javascript:/i.test(c)&&!/^data:/i.test(c)&&!/\.r2\.dev(\/|$|:)/i.test(c);return d&&ae()&&!(v&&v.clean_override_url)&&/^https?:\/\/img\.myshopline\.com\//i.test(c)&&(d=false),{primaryUrl:d?String(c):u,fallbackUrl:u}}var o=[{id:"grp-morning-bar-trio",title:"Morning Coffee & Scale Trio",pools:[1,4],size:3,tags:["coffee","tabletop"],itemIds:["16077807139069899588741170","16078190337705611167791170","16077903942110866329511170"]},{id:"grp-clean-pantry-pair",title:"Zero-Sugar Pantry Pair",pools:[2,3],size:2,tags:["zero_added_sugar","plant_based"]},{id:"grp-narrow-bar-duo",title:"30cm Narrow Bar Duo",pools:[4,5],size:2,tags:["tabletop","custom"],ca_month1_allowed:true},{id:"grp-artisan-gift-pair",title:"Coffee & Engraved Mug Pair",pools:[1,5],size:2,tags:["coffee","gifting"],itemIds:["16078190337714838636801170","16078190337932942440441170"]},{id:"grp-cocoa-air-pair",title:"Artisan Cocoa Air Duo",pools:[4,5],size:2,tags:["chocolate","tabletop"],itemIds:["16078190337857780520671170","16075695105851478577721170"]},{id:"grp-tabletop-studio-trio",title:"Tabletop & Matcha Studio Trio",pools:[4,5],size:3,tags:["tabletop","custom"],ca_month1_allowed:true,itemIds:["16078190337885966234211170","16077903942110866329511170","16078190337955927227031170"]}];if(!f.SVModelDataPort){let v=function(u){if(!u)return u;var c=String(u.product_id||u.sku_id||"");return Object.assign({bundle_eligible:u.bundle_eligible!==false,price_minor:Number(u.price_minor||t[c]||2200)},u,{sku_id:String(u.sku_id||c),product_id:String(u.product_id||c)})},b=function(u){r.items=Array.isArray(u)?u.map(v):[],r.byId=Object.create(null),r.items.forEach(function(c){c&&(c.product_id&&(r.byId[String(c.product_id)]=c),c.sku_id&&(r.byId[String(c.sku_id)]=c),c.handle&&(r.byId[String(c.handle)]=c))}),r.loaded=true,r.listeners.slice().forEach(function(c){y(function(){c(r.items.slice())})})};var r={providerName:"static-c03-fixture",customProvider:null,items:[],byId:Object.create(null),loaded:false,listeners:[]};f.SVModelDataPort={registerProvider:function(u){if(!u||typeof u!="object")return false;r.customProvider=u,r.providerName=String(u.name||"custom-provider");var c=function(d){Array.isArray(d)?b(d):r.listeners.slice().forEach(function(_){y(function(){_(r.items.slice())})})};return Array.isArray(u.items)?c(u.items):typeof u.load=="function"?Promise.resolve(u.load()).then(c):typeof u.getPoolItems=="function"?c(u.getPoolItems("all")):c(null),true},getProviderName:function(){return r.providerName},ensureLoaded:function(){if(r.customProvider&&typeof r.customProvider.load=="function")return Promise.resolve(r.customProvider.load()).then(function(c){return Array.isArray(c)&&b(c),r.items});var u=f.SVTemplateRuntime;return u&&typeof u.fetchC03Metadata=="function"?u.fetchC03Metadata().then(function(c){return c&&Array.isArray(c.items)&&b(c.items.map(function(d){return u.mergeItemWithC03?u.mergeItemWithC03(d):d})),r.items}):Promise.resolve(r.items)},getPoolItems:function(u,c){var d=String(c||(C()?C().getState().market:"en-us")).toLowerCase();if(r.customProvider&&typeof r.customProvider.getPoolItems=="function"){var _=r.customProvider.getPoolItems(u,d);if(Array.isArray(_))return _.map(v)}var g=u==="all"||u===void 0||u===null?null:Number(u);return r.items.filter(function(h){return!(!h||h.bundle_eligible===false||d==="en-ca"&&(h.ca_month1_food_lock===true||h.is_food===true||Number(h.pool_number)<4)||g!==null&&Number(h.pool_number)!==g)})},getItemById:function(u){var c=String(u||"");if(r.customProvider&&typeof r.customProvider.getItemById=="function"){var d=r.customProvider.getItemById(c);if(d)return v(d)}return r.byId[c]||null},subscribe:function(u){return typeof u!="function"?function(){}:(r.listeners.push(u),function(){var c=r.listeners.indexOf(u);c!==-1&&r.listeners.splice(c,1)})}}}var s=f.SVModelDataPort;if(s.resolveItemImage=i,s.getCategoryGroups=function(v){v=v||{};var b=String(v.market||(C()?C().getState().market:"en-us")).toLowerCase(),u=b==="en-ca",c=null;s._customGroupsProvider&&typeof s._customGroupsProvider=="function"&&(c=s._customGroupsProvider(v));var d=(function(){try{return v.customProvider||null}catch{return null}})();if(!c&&f.SVModelDataPort.getProviderName()!=="static-c03-fixture"){var _=s.getPoolItems("all",b);_&&_._groupRecipes&&(c=_._groupRecipes)}var g=s.getPoolItems("all",b)||[];function h(E){var te=Math.max(2,Math.min(3,Number(E.size||E.items&&E.items.length||E.sku_ids&&E.sku_ids.length||2))),I=[],me=E.sku_ids||E.itemIds||[];if(me.forEach(function(S){var k=s.getItemById(S);k&&k.bundle_eligible!==false&&I.push(k)}),Array.isArray(E.items)&&E.items.forEach(function(S){S&&S.bundle_eligible!==false&&I.push(S)}),!I.length&&Array.isArray(E.pools)){var U=Object.create(null);if(E.pools.forEach(function(S){var k=g.filter(function(z){return Number(z.pool_number)===Number(S)&&!U[z.sku_id]});if(Array.isArray(E.tags)&&E.tags.length){var Fe=k.filter(function(z){var ut=(String(z.title||"")+" "+String(z.subtitle_sensory||"")+" "+(z.dietary_tags||[]).join(" ")).toLowerCase();return E.tags.some(function(ct){return ut.indexOf(String(ct).toLowerCase())!==-1})});Fe.length&&(k=Fe)}k[0]&&(U[k[0].sku_id]=true,I.push(k[0]))}),I.length<te)for(var F=g.filter(function(S){return!U[S.sku_id]&&E.pools.indexOf(Number(S.pool_number))!==-1});I.length<te&&F.length;){var De=F.shift();U[De.sku_id]=true,I.push(De)}}var xe=Object.create(null),B=I.filter(function(S){return!S||xe[S.sku_id]?false:(xe[S.sku_id]=true,true)}).slice(0,3);if(B.length<2||u&&B.some(function(S){return S.ca_month1_food_lock===true||S.is_food===true||Number(S.pool_number)<4}))return null;var Ue=B.some(function(S){return S.fulfillment_type==="air_only"||S.air_only===true}),ot=Array.from(new Set(B.map(function(S){return Number(S.pool_number||4)}))).sort(function(S,k){return S-k}),st=B.reduce(function(S,k){return S+Number(k.price_minor||2200)},0);return{id:String(E.id),title:String(E.title),pools:ot,size:B.length,items:B,tags:E.tags||[],has_air_only:Ue,fulfillment_badge:Ue?"Air Only":"Regular / Express",total_minor:st,llmCallsCount:0,source:E.source||"deterministic-auto-group"}}var m=r&&r.customProvider;if(m&&typeof m.getCategoryGroups=="function"){var R=m.getCategoryGroups({market:b,ca_month1_gate:u});if(Array.isArray(R)){var w=R.map(function(E){return h(Object.assign({source:"provider"},E))}).filter(Boolean);if(w.length)return w}}if(m&&Array.isArray(m.group_recipes)&&m.group_recipes.length){var A=m.group_recipes.map(function(E){return h(Object.assign({source:"provider-recipe"},E))}).filter(Boolean);if(A.length)return A}return o.map(h).filter(Boolean)},!f.SVIntentRouter){var l=[];f.SVIntentRouter={getLlmCallsCount:function(){return 0},getHistory:function(){return l.slice()},dispatch:function(v,b){var u=String(v||"").toUpperCase(),c=b||{},d=C(),_={ok:false,intent:u,llmCallsCount:0,reason:"UNKNOWN_INTENT"};if(u==="MOVE_MTO_TO_BUNDLE"){var g=String(c.sku_id||c.product_id||"16078190337932942440441170"),h=String(c.engraving_text||"").slice(0,24),m=s.getItemById(g)||{},R=d&&d.setMtoDraft?d.setMtoDraft({track:"mto_express",sku_id:g,engraving_text:h,finish:c.finish}):null,w=Object.assign({bundle_eligible:true,fulfillment_type:"mto_express",pool_number:5,price_minor:2200},m,{sku_id:g,product_id:g,fulfillment_type:m.fulfillment_type==="mto_bespoke"?"mto_bespoke":"mto_express",engraving_text:h,finish:c.finish,title:(m.title||c.title||"Engraved Item")+(h?" ["+h+"]":"")}),A=d&&d.addSlot?d.addSlot(w):{ok:false};A.reason==="DUPLICATE_SKU"&&d.replaceSlot&&(A=d.replaceSlot(g,w)),_={ok:!!(A&&A.ok),intent:u,llmCallsCount:0,mtoDraft:R,addResult:A}}else u==="IMPORT_SCENE_CARDS"?_={ok:true,intent:u,llmCallsCount:0}:u==="INSPECT_BATCH"&&(_={ok:true,intent:u,llmCallsCount:0});return _.ts=Date.now(),l.push(_),_}}}var p=f.SVIntentRouter.dispatch;f.SVIntentRouter.dispatch=function(v,b){var u=String(v||"").toUpperCase(),c=b||{};if(u==="APPLY_MODEL_GROUP"){if(n.mech&&typeof n.mech.applyModelGroup=="function")return n.mech.applyModelGroup(n,c);for(var d=s.getCategoryGroups?s.getCategoryGroups({market:C()?C().getState().market:"en-us"}):[],_=null,g=0;g<d.length;g++)if(d[g].id===c.groupId){_=d[g];break}if(!_&&Array.isArray(c.items)&&(_={id:c.groupId||"custom",items:c.items}),!_)return{ok:false,intent:"APPLY_MODEL_GROUP",llmCallsCount:0,reason:"GROUP_NOT_FOUND"};var h=C(),m=[];if(h&&typeof h.addSlot=="function"){var R=h.getState().boxes.filter(function(A){return A.box_id===h.getState().active_box_id})[0]||{slots:[]},w={};R.slots.forEach(function(A){w[A.sku_id]=true}),_.items.forEach(function(A){if(!w[A.sku_id]){var E=h.addSlot(Object.assign({bundle_eligible:true},A));E&&E.ok&&m.push(A.sku_id)}})}return{ok:true,intent:"APPLY_MODEL_GROUP",llmCallsCount:0,mode:c.mode||"add",groupId:_.id,appliedSkus:m,reusable:true}}return p.call(f.SVIntentRouter,v,b)}}nt();connectHost();function Le(){if(!qe()?.publishSlots)connectHost();var e=qe(),t=e&&typeof e.ensureLoaded=="function"?Promise.resolve(e.ensureLoaded()).catch(function(){}):Promise.resolve();t.then(function(){pe(),f.addEventListener("sv:eco:change",function(){storeDirty=true;scheduleSync()})})}function he(e,t){return new Promise(function(a){var i=M();(function o(){e()||M()-i>t?a(e()):setTimeout(o,30)})()})}function at(e,t){t=t||{};var a=String(e||"").toUpperCase(),i=document.querySelector("[data-sv-model-space-preset]"),o=C(),r=o?o.getBoxSummary().count:0,s=M(),l={};a==="MISSING_ANCHOR"?l.stripAnchor=t.anchor||n.profile&&n.profile.required_anchors&&n.profile.required_anchors[0]||i&&i.getAttribute("data-sv-required-anchor")||"SLOT_03":a==="SHA256_MISMATCH"?l.expectedShaOverride="deadbeef".repeat(8):a==="MALFORMED_PROFILE"?l.malformedProfile=true:a==="TIMEOUT_3000MS"?l.simulateHang=true:a==="UNTRUSTED_R2_ORIGIN"&&(l.modelUrlOverride="https://pub-evil123.r2.dev/sv-model/SV_MODEL_BUNDLE_B.glb");var p,v=function(){return n.state!=="STATE_0_AMBIENT"&&j("FAULT_TEST_DONE",false),he(function(){return n.state==="STATE_0_AMBIENT"},1500)},b=n.state==="STATE_0_AMBIENT"?Promise.resolve():v();return a==="WEBGL_CONTEXT_LOST"?p=b.then(function(){return L(i,{})}).then(function(){return he(function(){return!!n.renderer},2500)}).then(function(){var u=n.renderer;if(!u)return{reason:"NO_RENDERER"};var c=u.gl.getExtension("WEBGL_lose_context");return c&&c.loseContext(),he(function(){return n.mode==="2d"},1500).then(function(){return{reason:n.fallbackReason}})}):p=b.then(function(){return L(i,{fault:l})}),p.then(function(u){var c=o?o.getBoxSummary().count:0,d=n.layer,_=d&&d.querySelector("[data-sv-msp-fallback]"),g={fault:a,reason:u&&u.reason||n.fallbackReason,fallbackMode:d?d.getAttribute("data-sv-msp-mode"):null,posterVisible:!!(_&&!_.hidden&&_.querySelector("[data-sv-msp-poster]")),workbenchVisible:!!(_&&!_.hidden&&_.querySelector("[data-sv-msp-workbench]")),storePreserved:r===c,elapsedMs:Math.round(M()-s),webglContexts:y(function(){return ne().getWebGLContextCount()},0),z1Static:!!(d&&d.querySelector("[data-sv-zone-z1]"))};return g.recoveredSilently=g.fallbackMode==="2d-minimal"&&g.posterVisible&&g.workbenchVisible&&g.storePreserved,a==="TIMEOUT_3000MS"&&(g.withinHardTimeout=g.elapsedMs<=3e3),g})}function it(){var e=n.renderer||n.ambient;return{version:ge,clock,state:n.state,preset:n.preset&&n.preset.id,mode:n.mode,tier:n.tier,fallbackReason:n.fallbackReason,lastRendererError:n.lastRendererError||null,faults:n.faults.slice(-10),metrics:Object.assign({},n.metrics),renderer:e?e.getStats():null,lod:n.assets&&n.assets.lod,modelSha256:n.assets&&n.assets.sha256,webglContexts:y(function(){return ne().getWebGLContextCount()},0),seo:y(function(){return f.SVSeoIsolationSentinel.getDriftReport()},null),arbiter:y(function(){return f.SVElevationArbiter.getState()},null),llmCallsCount:y(function(){return f.SVIntentRouter.getLlmCallsCount()},0),presets:Object.keys(P).map(function(t){return{id:t,mechanism:P[t].mechanism,status:P[t].status||"ACTIVE"}}),mechanisms:Object.keys(G)}}document.readyState!=="loading"?Le():document.addEventListener("DOMContentLoaded",Le),f.SVModelSpaceSource={version:ge,clock,measureSlice,loadMechanismPack,attachBudgetGovernor,
  attachComputeBackend(adapter){backend=adapter},
  get isPointerActive(){return isPointerActive},afterPointer,observeEdges,
  getComputeBackend:()=>backend,getBudget:budget,getMechanismPack:stage=>profiles.get(stage),
  projectAnchors,setFocalBias,registerPreset:le,registerMechanism:Je,resolveModelUrl:q,getPreset:function(e){return P[e]||null},loadPreset:function(e){return P[e]?Promise.resolve(P[e]):Q(document.querySelector('[data-sv-msp-preset="'+e+'"],[data-sv-model-space-preset="'+e+'"]')?.dataset?.svMspPresetUrl||Ua("sv-model/space/presets/"+encodeURIComponent(e)+".json")).then(function(t){return le(e,t),P[e]})},ascend:L,retreat:j,switchTo2D:Pe,backTo3D:Ce,setInputOrbitLock:x,setPaletteContext:rt,injectFault:at,getMetrics:it,getSpace:function(){return n},syncAmbient:function(o){var s=n;if(!s.ambient||!s.ambientMech||!s.ambientPreset)return false;return y(function(){s.ambientMech.syncRenderer({renderer:s.ambient,preset:s.ambientPreset,layer:null},{animateDrop:!(o&&o.animateDrop===false)});return true},false)},isAmbientLive:function(){
  return !!(n.ambient&&n.ambientHost?.querySelector('[data-sv-model-space-ambient][data-sv-ambient-state="live"]'))
},_internal:{createRenderer:ce,parseGlb:Y,loadModelAssets:de,resolveModelUrl:q,isForbiddenUrl:K,springAt:Me,M4:N,esc:Te,PUBLIC_BASE:T,isMobile:O,now:M,safe:y,reducedMotion:H,isDebug:He,writeViewPref:ee,retreat:j}}})(window);
