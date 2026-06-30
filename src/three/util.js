import * as THREE from 'three'

// Smooth step
export function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

// Smooth presence window aligned to the dwell-eased camera.
// t = raw - index, so t = 0 means the camera is centred on the scene, t = 1
// means the camera has moved to the next scene. We want presence ≈ 1 across
// the dwell zone [0, 0.5] and 0 outside [-0.4, 0.9].
export function slotPresence(t) {
  const ramp = (a, b, x) => {
    const k = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)
  }
  return ramp(-0.45, -0.05, t) - ramp(0.55, 0.95, t)
}

export function lerp(a, b, t) {
  return a + (b - a) * t
}

// A bumpy coffee bean shape, built by deforming a sphere with a deep crease
// along its longest axis. Returns a BufferGeometry. Cheap, no assets needed.
export function makeCoffeeBeanGeometry({
  segments = 96,
  rings = 64,
  length = 1,
  thickness = 0.42,
  width = 0.62,
  crease = 0.32,
  noise = 0.03,
} = {}) {
  const geom = new THREE.SphereGeometry(1, segments, rings)
  const pos = geom.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    // Stretch into bean shape.
    const stretched = new THREE.Vector3(v.x * width, v.y * length, v.z * thickness)
    // Crease along the equator on the +Z side: pull surface inward where
    // x is small and z > 0.
    const equatorial = 1 - Math.abs(stretched.y) / length
    const sideMask = Math.max(0, stretched.z) // crease only on one side
    const creaseAmount =
      crease * Math.pow(equatorial, 1.4) * sideMask * Math.exp(-Math.pow(stretched.x * 5, 2))
    stretched.z -= creaseAmount
    // A tiny bit of organic noise.
    const n =
      noise *
      (Math.sin(stretched.x * 24 + stretched.y * 18) +
        Math.cos(stretched.y * 22 - stretched.z * 17)) *
      0.5
    stretched.multiplyScalar(1 + n)
    pos.setXYZ(i, stretched.x, stretched.y, stretched.z)
  }
  geom.computeVertexNormals()
  return geom
}

// Half-bean (cross section). Used in The Bean scene to reveal interior structure.
export function makeBeanHalfGeometry(opts) {
  const geom = makeCoffeeBeanGeometry(opts)
  // Clip to z >= 0 by collapsing back half to a planar disc — easier than real CSG
  // and visually we just see the cross-section silhouette.
  const pos = geom.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i)
    if (z < 0) pos.setZ(i, 0)
  }
  geom.computeVertexNormals()
  return geom
}
