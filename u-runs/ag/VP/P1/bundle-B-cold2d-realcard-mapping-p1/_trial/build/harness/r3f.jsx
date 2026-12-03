// Gate C · engine 2: React Three Fiber + drei useGLTF (headless QA harness, not runtime code).
import React, { Suspense, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';

const REQUIRED = ['Child_Tray_B', 'HS_BAY_GRID', 'bay_1', 'bay_2', 'bay_3', 'bay_4', 'bay_5', 'bay_6',
  'HS_SV_CREST', 'SVFX_seam_seal', 'SVFX_ms_dock', 'lid_hinge'];

function Model({ url, t0, done }) {
  const gltf = useGLTF(url, false, false);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const t1 = performance.now();
    let meshes = 0, tris = 0; const mats = new Set(); const names = new Set();
    gltf.scene.traverse((n) => {
      names.add(n.name);
      if (n.isMesh) { meshes++; const g = n.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; [].concat(n.material).forEach((m) => mats.add(m.name)); }
    });
    const hinge = gltf.scene.getObjectByName('lid_hinge');
    if (hinge) hinge.rotation.x = -72 * Math.PI / 180;
    requestAnimationFrame(() => requestAnimationFrame(() => done({
      engine: 'r3f-useGLTF', mountToReadyMs: +(t1 - t0).toFixed(1), firstFramesMs: +(performance.now() - t0).toFixed(1),
      meshes, tris, materialCount: mats.size, missingAnchors: REQUIRED.filter((r) => !names.has(r)),
      animations: gltf.animations.length, contexts: gl.getContext() ? 1 : 0,
    })));
  }, [gltf]);
  return <primitive object={gltf.scene} />;
}

window.runR3F = (url) => new Promise((done, fail) => {
  const el = document.createElement('div'); el.style.cssText = 'width:640px;height:400px'; document.body.appendChild(el);
  const t0 = performance.now();
  window.addEventListener('error', (e) => fail(String(e.message)));
  createRoot(el).render(
    <Canvas camera={{ position: [0.33, 0.30, 0.37], fov: 34 }} gl={{ preserveDrawingBuffer: true }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[0.42, 0.68, 0.38]} intensity={1.28} />
      <Suspense fallback={null}><Model url={url} t0={t0} done={done} /></Suspense>
    </Canvas>,
  );
});
