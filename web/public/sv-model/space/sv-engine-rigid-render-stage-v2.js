var M=Object.freeze({engraving_text:24,finish:32});var R=class{#e;#t=new Map;constructor({assetMap:t,baseUrl:o,fetchImpl:r=globalThis.fetch.bind(globalThis),subtle:i=globalThis.crypto?.subtle}){this.#e=new Map(Object.entries(t??{}));this.baseUrl=o;this.fetch=r;this.subtle=i}resolve(t){const o=this.#e.get(t);const r=typeof o==="string"?{url:o}:o;if(!r?.url)throw new Error("Asset is missing from the host map");const i=new URL(r.url,this.baseUrl);const c=this.baseUrl&&i.origin===new URL(this.baseUrl).origin;if(i.username||i.password||i.protocol!=="https:"&&!(i.protocol==="http:"&&c)){throw new Error("Unsupported asset URL")}return{url:i.href,sha256:r.sha256}}async load(t){const{url:o,sha256:r}=this.resolve(t);if(!/^[a-f0-9]{64}$/i.test(r??"")||!this.subtle){throw new Error("Asset has no verifiable SHA-256")}const i=r.toLowerCase();const c=o+" "+i;if(!this.#t.has(c)){const a=this.#r(o,i);this.#t.set(c,a);a.catch(()=>this.#t.delete(c))}return(await this.#t.get(c)).slice(0)}async#r(t,o){const r=await this.fetch(t,{credentials:"omit",redirect:"error"});if(!r.ok)throw new Error("Asset fetch failed");const i=await r.arrayBuffer();const c=await this.subtle.digest("SHA-256",i);const a=Array.from(new Uint8Array(c),e=>e.toString(16).padStart(2,"0")).join("");if(a!==o)throw new Error("Asset digest mismatch");return i}};var P=class{#e;#t="3d";static sealed=Object.freeze(["6k","8k","12k"]);constructor({mobile:t,devicePixelRatio:o=1}={}){this.mobile=t;this.#e=Math.min(o,t?1.5:1.75)}observe(t){if(this.mobile&&Number.isFinite(t)){if(t<24&&this.#e<=1)this.#t="2.5d";if(t<36)this.#e=Math.min(this.#e,1)}return this.getSettings()}getSettings(){return{maxWidth:3840,maxHeight:2160,dpr:this.#e,mode:this.#t}}};var _=Object.freeze([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);function T(n,t,o=new Float32Array(16)){for(let r=0;r<16;r+=4){for(let i=0;i<4;i++){o[r+i]=n[i]*t[r]+n[i+4]*t[r+1]+n[i+8]*t[r+2]+n[i+12]*t[r+3]}}return o}function D(n){if(n.matrix)return n.matrix;const[t,o,r,i]=n.rotation??[0,0,0,1];const[c,a,e]=n.scale??[1,1,1];const[g,E,v]=n.translation??[0,0,0];return[c*(1-2*(o*o+r*r)),c*2*(t*o+r*i),c*2*(t*r-o*i),0,a*2*(t*o-r*i),a*(1-2*(t*t+r*r)),a*2*(o*r+t*i),0,e*2*(t*r+o*i),e*2*(o*r-t*i),e*(1-2*(t*t+o*o)),0,g,E,v,1]}function S(n){const t=new DataView(n);if(t.byteLength<28||t.getUint32(0,true)!==1179937895||t.getUint32(4,true)!==2||t.getUint32(8,true)!==t.byteLength||t.getUint32(16,true)!==1313821514)throw new Error("Malformed GLB");const o=t.getUint32(12,true);const r=20+o;if(r+8>n.byteLength||t.getUint32(r+4,true)!==5130562){throw new Error("GLB has no binary geometry")}const i=r+8;const c=t.getUint32(r,true);if(i+c!==n.byteLength)throw new Error("Malformed GLB binary length");const a=JSON.parse(new TextDecoder().decode(new Uint8Array(n,20,o)));if(a.extensionsRequired?.length||a.skins?.length)throw new Error("Unsupported rigid GLB features");function e(v,m,h){const s=a.accessors[v];const u=a.bufferViews[s.bufferView];const x=u.byteStride??0;const p=s.byteOffset??0;const N={5121:1,5123:2,5125:4,5126:4};const L=N[s.componentType];const l=(s.count-1)*(x||L*h)+L*h;const f=u.byteOffset??0;if(s.type!==m||s.sparse||!L||u.buffer!==0||s.count<1||f<0||p<0||p+l>u.byteLength||f+u.byteLength>c)throw new Error("Invalid GLB accessor");return{offset:p,stride:x,count:s.count,componentType:s.componentType,bytes:new Uint8Array(n,i+f,u.byteLength),bufferView:s.bufferView}}function*g(v,m){for(const h of m){const s=a.nodes[h];const u=T(v,D(s));yield{index:h,name:s.name,world:u,primitives:a.meshes[s.mesh]?.primitives??[]};yield*g(u,s.children??[])}}function E(v){return v.primitives.map(m=>{if((m.mode??4)!==4||m.targets?.length)throw new Error("Unsupported rigid primitive");const h=e(m.attributes.POSITION,"VEC3",3);const s=e(m.attributes.NORMAL,"VEC3",3);const u=m.indices===void 0?null:e(m.indices,"SCALAR",1);if(h.componentType!==5126||s.componentType!==5126||s.count!==h.count||u&&(u.componentType===5126||u.stride))throw new Error("Unsupported attribute layout");const x=a.materials?.[m.material];const p=x?.pbrMetallicRoughness;return{pos:h,normal:s,indices:u,baseColor:p?.baseColorFactor??[1,1,1,1],surface:[p?.roughnessFactor??1,p?.metallicFactor??1],emissive:x?.emissiveFactor??[0,0,0]}})}return{nodes:()=>g(_,a.scenes[a.scene??0].nodes),primitives:E}}var B=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
uniform mat4 world;
uniform mat4 viewProjection;
out vec3 worldPosition;
out vec3 worldNormal;
void main(){
  vec4 point=world*vec4(position,1.0);
  worldPosition=point.xyz;
  worldNormal=transpose(inverse(mat3(world)))*normal;
  gl_Position=viewProjection*point;
}`;var O=`#version 300 es
precision highp float;
uniform vec3 eye;
uniform vec3 keyDirection;
uniform vec3 keyColor;
uniform vec3 rimDirection;
uniform vec3 rimColor;
uniform vec3 baseColor;
uniform vec3 emissive;
uniform vec2 surface;
in vec3 worldPosition;
in vec3 worldNormal;
out vec4 outputColor;
const float PI=3.14159265;
vec3 ggx(vec3 N,vec3 V,vec3 L,vec3 light,vec3 diffuse,vec3 F0,float rough){
  vec3 H=normalize(V+L);
  float NL=max(dot(N,L),0.0);
  float NV=max(dot(N,V),0.001);
  float NH=max(dot(N,H),0.0);
  float a2=pow(max(rough,0.14),4.0);
  float d=1.0+NH*NH*(a2-1.0);
  float distribution=a2/(PI*d*d);
  float k=pow(rough+1.0,2.0)*0.125;
  float visibility=NL*NV/((NL*(1.0-k)+k)*(NV*(1.0-k)+k));
  vec3 F=F0+(1.0-F0)*pow(1.0-max(dot(V,H),0.0),5.0);
  vec3 specular=distribution*visibility*F/max(4.0*NL*NV,0.001);
  return ((1.0-F)*diffuse/PI+specular)*NL*light;
}
void main(){
  vec3 V=normalize(eye-worldPosition);
  vec3 N=normalize(worldNormal);
  if(!gl_FrontFacing) N=-N;
  float rough=clamp(surface.x,0.04,1.0);
  float metal=surface.y;
  vec3 diffuse=baseColor*(1.0-metal);
  vec3 F0=mix(vec3(0.04),baseColor,metal);
  vec3 env=mix(vec3(0.45,0.40,0.36),vec3(0.82,0.77,0.69),N.y*0.5+0.5);
  vec3 color=env*(diffuse+F0*(1.0-rough*0.45))*0.42+emissive;
  color+=ggx(N,V,normalize(keyDirection),keyColor,diffuse,F0,rough);
  color+=ggx(N,V,normalize(rimDirection),rimColor,diffuse,F0,rough);
  color=pow(clamp(color/(color+0.62)*1.62,0.0,1.0),vec3(1.0/2.2));
  outputColor=vec4(min(color,vec3(0.980,0.968,0.945)),1.0);
}`;var V=128*1024;var k=["world","viewProjection","eye","keyDirection","keyColor","rimDirection","rimColor","baseColor","emissive","surface"];function I(n){const t=n.createProgram();const o=[];try{for(const[r,i]of[[n.VERTEX_SHADER,B],[n.FRAGMENT_SHADER,O]]){const c=n.createShader(r);o.push(c);n.shaderSource(c,i);n.compileShader(c);n.attachShader(t,c)}n.linkProgram(t);return t}catch(r){n.deleteProgram(t);throw r}finally{for(const r of o)n.deleteShader(r)}}function z(n,t,o){if(!t){for(const r of n)o?.throwIfAborted();return}return new Promise((r,i)=>{o?.throwIfAborted();const c=t.slice((function*(){try{yield*n;o?.removeEventListener("abort",a);r()}catch(e){o?.removeEventListener("abort",a);i(e)}})());function a(){c();i(o.reason)}o?.addEventListener("abort",a,{once:true})})}async function K(n,t,o,r,i){i?.throwIfAborted();const c=new R(t.assets);const a=await c.load(t.modelKey);i?.throwIfAborted();const e=n.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true});if(!e)return null;const g=new Map;const E=[];const v=[];const m=new Float32Array(16);let h;let s;let u=false;function x(l){l.preventDefault();o({type:"context-lost"})}n.addEventListener("webglcontextlost",x);function*p(l,f){const y=f+":"+l.bufferView;let w=g.get(y);if(!w){w=e.createBuffer();g.set(y,w);e.bindVertexArray(null);e.bindBuffer(f,w);e.bufferData(f,l.bytes.byteLength,e.STATIC_DRAW);for(let b=0;b<l.bytes.length;b+=V){e.bindBuffer(f,w);e.bufferSubData(f,b,l.bytes,b,Math.min(V,l.bytes.length-b));yield}}return w}function*N(){const l=S(a);yield;h=I(e);yield;if(!e.getProgramParameter(h,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(h));s=Object.fromEntries(k.map(f=>[f,e.getUniformLocation(h,f)]));for(const f of l.nodes()){for(const y of l.primitives(f)){const{pos:w,normal:b,indices:A}=y;const d=yield*p(w,e.ARRAY_BUFFER);const F=yield*p(b,e.ARRAY_BUFFER);const U=A?yield*p(A,e.ELEMENT_ARRAY_BUFFER):null;const C=e.createVertexArray();v.push(C);e.bindVertexArray(C);e.bindBuffer(e.ARRAY_BUFFER,d);e.enableVertexAttribArray(0);e.vertexAttribPointer(0,3,e.FLOAT,false,w.stride,w.offset);e.bindBuffer(e.ARRAY_BUFFER,F);e.enableVertexAttribArray(1);e.vertexAttribPointer(1,3,e.FLOAT,false,b.stride,b.offset);if(U)e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,U);e.bindVertexArray(null);E.push({node:f,vao:C,indices:A,count:A?.count??w.count,color:y.baseColor.slice(0,3),surface:y.surface,emissive:y.emissive});yield}}}function L(){if(u)return;u=true;n.removeEventListener("webglcontextlost",x);for(const l of v)e.deleteVertexArray(l);for(const l of g.values())e.deleteBuffer(l);if(h)e.deleteProgram(h);e.getExtension("WEBGL_lose_context")?.loseContext()}try{await z(N(),r,i)}catch(l){L();throw l}return{render(l){if(u||e.isContextLost())throw new Error("No render context");const{width:f,height:y,eye:w,viewProjection:b,poses:A}=l;if(n.width!==f||n.height!==y){n.width=f;n.height=y}e.viewport(0,0,f,y);e.enable(e.DEPTH_TEST);e.clearColor(0,0,0,0);e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT);e.useProgram(h);e.uniformMatrix4fv(s.viewProjection,false,b);e.uniform3fv(s.eye,w);e.uniform3fv(s.keyDirection,t.lighting.keyDirection);e.uniform3fv(s.keyColor,t.lighting.keyColor);e.uniform3fv(s.rimDirection,t.lighting.rimDirection);e.uniform3fv(s.rimColor,t.lighting.rimColor);for(const d of E){const F=A&&A[d.node.name];if(F===false)continue;e.bindVertexArray(d.vao);e.uniformMatrix4fv(s.world,false,F?T(d.node.world,F,m):d.node.world);e.uniform3fv(s.baseColor,d.color);e.uniform2fv(s.surface,d.surface);e.uniform3fv(s.emissive,d.emissive);if(d.indices){e.drawElements(e.TRIANGLES,d.count,d.indices.componentType,d.indices.offset)}else{e.drawArrays(e.TRIANGLES,0,d.count)}}e.bindVertexArray(null)},dispose:L}}export{K as createRenderStage};
