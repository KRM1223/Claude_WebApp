import { useMemo, forwardRef } from 'react'
import * as THREE from 'three'

// A radial-alpha additive sprite material. Use instead of MeshBasicMaterial
// on plane geometries for steam, clouds, halos, etc, so they stop reading
// as flat rectangles.
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv - 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision mediump float;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uSoftness;
  varying vec2 vUv;
  void main() {
    float d = length(vUv);
    float a = exp(-d * uSoftness);
    a *= smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * uOpacity);
    if (gl_FragColor.a < 0.005) discard;
  }
`

// Programmatic factory: returns a fresh ShaderMaterial. Each puff plane gets
// its own instance so opacity can be animated independently.
export function makePuffMaterial({ color = '#f1e4cf', opacity = 0.4, softness = 6 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
      uSoftness: { value: softness },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

// Declarative wrapper if you'd rather use JSX.
const SoftPuff = forwardRef(function SoftPuff(
  { color = '#f1e4cf', opacity = 0.4, softness = 6, size = 1, position, scale, ...rest },
  ref,
) {
  const material = useMemo(() => makePuffMaterial({ color, opacity, softness }), [color, opacity, softness])
  return (
    <mesh ref={ref} position={position} scale={scale} {...rest}>
      <planeGeometry args={[size, size]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
})
export default SoftPuff
