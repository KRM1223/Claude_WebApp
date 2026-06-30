import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uSwirl;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aDrift;
  varying float vSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime + aSeed * 6.2831;
    p += aDrift * sin(t * 0.4) * 0.4;
    p.y += sin(t * 0.6 + aSeed * 3.0) * 0.18;
    p.x += cos(t * 0.5 + aSeed * 1.7) * 0.18 * uSwirl;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aSize * (1.0 / -mv.z);
    vSeed = aSeed;
    vAlpha = clamp(1.0 - smoothstep(8.0, 28.0, -mv.z), 0.0, 1.0);
  }
`

const fragment = /* glsl */ `
  precision mediump float;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vSeed;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 2.4);
    vec3 col = uColor * (0.8 + 0.4 * sin(vSeed * 30.0));
    gl_FragColor = vec4(col, a * uOpacity * vAlpha);
    if (gl_FragColor.a < 0.005) discard;
  }
`

export default function Dust({
  count = 600,
  radius = 8,
  color = '#d99a4e',
  size = 90,
  opacity = 0.55,
  swirl = 1,
  position = [0, 0, 0],
}) {
  const ref = useRef()

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const seeds = new Float32Array(count)
    const drifts = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = Math.cbrt(Math.random()) * radius
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi) * 0.6
      sizes[i] = 0.4 + Math.random() * 1.4
      seeds[i] = Math.random()
      drifts[i * 3 + 0] = (Math.random() - 0.5) * 0.6
      drifts[i * 3 + 1] = (Math.random() - 0.5) * 0.6
      drifts[i * 3 + 2] = (Math.random() - 0.5) * 0.6
    }
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    geom.setAttribute('aDrift', new THREE.BufferAttribute(drifts, 3))
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: size },
        uSwirl: { value: swirl },
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
      },
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry: geom, material: mat }
  }, [count, radius, color, size, opacity, swirl])

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
  })

  return <points ref={ref} geometry={geometry} material={material} position={position} />
}
