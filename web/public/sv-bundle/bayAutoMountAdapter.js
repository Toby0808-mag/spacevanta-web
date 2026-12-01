/**
 * SpaceVanta Bundle 6-Bay External GLB Auto-Mount & Tolerance Adapter (L5@v03 §6.1 · D3)
 * Automatically centers X/Z, grounds bbox.min.y === 0.0000m, and uniformly scales any external
 * SV_MP_SKU_*.glb to fit within bay inner tolerances (80x86x28.5mm, safetyMargin = 2.0mm)
 * with zero wall, divider, or closed-lid interpenetration.
 */
import * as THREE from "three";

var BAY_ENVELOPE = Object.freeze({
  innerWidth: 0.080,
  innerDepth: 0.086,
  clearHeight: 0.0285,
  safetyMargin: 0.0020
});

function autoFitExternalSkuToBay(skuRoot, bayMountNode, envelope) {
  var env = envelope || BAY_ENVELOPE;
  var wrapper = new THREE.Group();
  wrapper.name = ((skuRoot && skuRoot.name) || "external_sku") + "_autofit";
  wrapper.add(skuRoot);

  wrapper.updateMatrixWorld(true);
  var rawBox = new THREE.Box3().setFromObject(skuRoot);
  if (rawBox.isEmpty()) {
    if (bayMountNode) {
      while (bayMountNode.children.length > 0) {
        bayMountNode.remove(bayMountNode.children[0]);
      }
      bayMountNode.add(wrapper);
    }
    return {
      wrapper: wrapper,
      appliedScale: 1,
      rawSizeMm: [0, 0, 0],
      finalSizeMm: [0, 0, 0],
      finalMinYMm: 0,
      finalMaxYMm: 0,
      finalCenterXMm: 0,
      finalCenterZMm: 0,
      fitsEnvelope: true
    };
  }
  var rawSize = new THREE.Vector3();
  var rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);

  var maxW = Math.max(0.001, env.innerWidth - env.safetyMargin * 2);
  var maxD = Math.max(0.001, env.innerDepth - env.safetyMargin * 2);
  var maxH = Math.max(0.001, env.clearHeight - env.safetyMargin);

  // Uniform scale-to-fit ONLY when oversized (never upscale small items past 1.0)
  var scaleW = rawSize.x > 0 ? maxW / rawSize.x : 1.0;
  var scaleD = rawSize.z > 0 ? maxD / rawSize.z : 1.0;
  var scaleH = rawSize.y > 0 ? maxH / rawSize.y : 1.0;
  var appliedScale = Math.min(1.0, scaleW, scaleD, scaleH);

  skuRoot.scale.multiplyScalar(appliedScale);
  wrapper.updateMatrixWorld(true);

  var scaledBox = new THREE.Box3().setFromObject(skuRoot);
  var scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  // Center X/Z and strictly ground bbox.min.y === 0.0000m on bay floor
  skuRoot.position.x -= scaledCenter.x;
  skuRoot.position.z -= scaledCenter.z;
  skuRoot.position.y -= scaledBox.min.y;
  wrapper.updateMatrixWorld(true);

  var finalBox = new THREE.Box3().setFromObject(wrapper);
  var finalSize = new THREE.Vector3();
  var finalCenter = new THREE.Vector3();
  finalBox.getSize(finalSize);
  finalBox.getCenter(finalCenter);

  if (bayMountNode) {
    while (bayMountNode.children.length > 0) {
      bayMountNode.remove(bayMountNode.children[0]);
    }
    bayMountNode.add(wrapper);
  }

  var report = {
    wrapper: wrapper,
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
  wrapper.userData.svAutoFit = {
    appliedScale: report.appliedScale,
    finalSizeMm: report.finalSizeMm,
    finalMinYMm: report.finalMinYMm,
    fitsEnvelope: report.fitsEnvelope
  };
  return report;
}

export { BAY_ENVELOPE, autoFitExternalSkuToBay };
export default autoFitExternalSkuToBay;
