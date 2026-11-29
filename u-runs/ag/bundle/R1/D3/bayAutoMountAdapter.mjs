/**
 * SpaceVanta D3 Sandbox: 6-Bay External GLB Auto-Mount & Tolerance Adapter
 * Automatically centers X/Z, grounds bbox.min.y === 0, and uniformly scales any external
 * SV_MP_SKU_*.glb to fit within bay inner tolerances with zero wall/divider/lid interpenetration.
 */
import * as THREE from "three";

export const BAY_ENVELOPE = {
  innerWidth: 0.080,
  innerDepth: 0.086,
  clearHeight: 0.0285,
  safetyMargin: 0.0020 // 2.0mm tolerance clearance on every side & below closed lid
};

export function autoFitExternalSkuToBay(skuRoot, bayMountNode, envelope = BAY_ENVELOPE) {
  const wrapper = new THREE.Group();
  wrapper.name = (skuRoot.name || "external_sku") + "_autofit";
  wrapper.add(skuRoot);

  // Measure raw unscaled bounds in wrapper local space
  wrapper.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(skuRoot);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);

  const maxW = Math.max(0.001, envelope.innerWidth - envelope.safetyMargin * 2);
  const maxD = Math.max(0.001, envelope.innerDepth - envelope.safetyMargin * 2);
  const maxH = Math.max(0.001, envelope.clearHeight - envelope.safetyMargin);

  // Uniform scale-to-fit ONLY if oversized (never upscale small items awkwardly past 1.0)
  const scaleW = rawSize.x > 0 ? maxW / rawSize.x : 1.0;
  const scaleD = rawSize.z > 0 ? maxD / rawSize.z : 1.0;
  const scaleH = rawSize.y > 0 ? maxH / rawSize.y : 1.0;
  const appliedScale = Math.min(1.0, scaleW, scaleD, scaleH);

  skuRoot.scale.multiplyScalar(appliedScale);
  wrapper.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(skuRoot);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  // Center X/Z and strictly ground bbox.min.y === 0.0000m on bay floor
  skuRoot.position.x -= scaledCenter.x;
  skuRoot.position.z -= scaledCenter.z;
  skuRoot.position.y -= scaledBox.min.y;
  wrapper.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(wrapper);
  const finalSize = new THREE.Vector3();
  const finalCenter = new THREE.Vector3();
  finalBox.getSize(finalSize);
  finalBox.getCenter(finalCenter);

  if (bayMountNode) {
    while (bayMountNode.children.length > 0) {
      bayMountNode.remove(bayMountNode.children[0]);
    }
    bayMountNode.add(wrapper);
  }

  return {
    wrapper,
    appliedScale: Number(appliedScale.toFixed(5)),
    rawSizeMm: [
      Number((rawSize.x * 1000).toFixed(2)),
      Number((rawSize.y * 1000).toFixed(2)),
      Number((rawSize.z * 1000).toFixed(2))
    ],
    finalSizeMm: [
      Number((finalSize.x * 1000).toFixed(2)),
      Number((finalSize.y * 1000).toFixed(2)),
      Number((finalSize.z * 1000).toFixed(2))
    ],
    finalMinYMm: Number((finalBox.min.y * 1000).toFixed(4)),
    finalMaxYMm: Number((finalBox.max.y * 1000).toFixed(3)),
    finalCenterXMm: Number((finalCenter.x * 1000).toFixed(4)),
    finalCenterZMm: Number((finalCenter.z * 1000).toFixed(4)),
    fitsEnvelope:
      finalSize.x <= maxW + 1e-4 &&
      finalSize.z <= maxD + 1e-4 &&
      finalSize.y <= maxH + 1e-4 &&
      Math.abs(finalBox.min.y) < 1e-4 &&
      Math.abs(finalCenter.x) < 1e-4 &&
      Math.abs(finalCenter.z) < 1e-4
  };
}
