import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { slotPresence } from '../util.js'

const vert = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uSize;
  attribute float aSeed;
  attribute vec3 aOrigin;
  varying float vSeed;
  varying float vLife;
  // Pseudo curl
  vec3 curl(vec3 p) {
    float a = sin(p.x * 0.6 + uTime * 0.4) + cos(p.y * 0.7 - uTime * 0.5);
    float b = sin(p.z * 0.5 + uTime * 0.6) + cos(p.x * 0.4 - uTime * 0.3);
    float c = sin(p.y * 0.8 - uTime * 0.5) + cos(p.z * 0.6 + uTime * 0.4);
    return vec3(a, b, c);
  }
  void main(){
    float t = uTime + aSeed * 6.28;
    vec3 p = aOrigin;
    p += curl(p + aSeed * 3.0) * 0.6;
    p.xy += uMouse * (0.4 + aSeed * 0.6);
    p.y += sin(t * 0.5 + aSeed * 12.0) * 0.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.4 + aSeed * 1.4) * (1.0 / -mv.z);
    vSeed = aSeed;
    vLife = 0.5 + 0.5 * sin(t * 0.4);
  }
`

const frag = /* glsl */ `
  precision mediump float;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vSeed;
  varying float vLife;
  void main(){
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 2.0);
    vec3 col = mix(uColorA, uColorB, vSeed);
    gl_FragColor = vec4(col, a * 0.6 * vLife);
    if (gl_FragColor.a < 0.005) discard;
  }
`

function AromaField({ mouseRef }) {
  const ref = useRef()
  const { geometry, material } = useMemo(() => {
    const COUNT = 1400
    const positions = new Float32Array(COUNT * 3)
    const seeds = new Float32Array(COUNT)
    const origins = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      // Flowing torus volume around origin.
      const theta = Math.random() * Math.PI * 2
      const r = 1.5 + Math.random() * 3
      const y = (Math.random() - 0.5) * 4
      const x = Math.cos(theta) * r
      const z = Math.sin(theta) * r
      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      origins[i * 3] = x
      origins[i * 3 + 1] = y
      origins[i * 3 + 2] = z
      seeds[i] = Math.random()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aOrigin', new THREE.BufferAttribute(origins, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 110 },
        uMouse: { value: new THREE.Vector2() },
        uColorA: { value: new THREE.Color('#d99a4e') },
        uColorB: { value: new THREE.Color('#7a3a18') },
      },
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry: g, material: m }
  }, [])
  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
    material.uniforms.uMouse.value.set(mouseRef.current.x * 0.6, -mouseRef.current.y * 0.6)
  })
  return <points ref={ref} geometry={geometry} material={material} />
}

function FlowingCurves() {
  // A handful of additive splines that breathe.
  const refs = useRef([])
  const curves = useMemo(() => Array.from({ length: 6 }, (_, i) => {
    const pts = []
    for (let j = 0; j < 60; j++) {
      const t = j / 59
      pts.push(new THREE.Vector3(
        Math.cos(t * Math.PI * 2 + i) * (1.5 + i * 0.4),
        (t - 0.5) * 4 + Math.sin(t * 6 + i) * 0.3,
        Math.sin(t * Math.PI * 2 + i) * (1.5 + i * 0.4),
      ))
    }
    return new THREE.CatmullRomCurve3(pts, true)
  }), [])
  useFrame((state) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (m) {
        m.rotation.y = t * 0.05 + i * 0.3
        m.material.opacity = 0.18 + Math.sin(t * 0.5 + i) * 0.05
      }
    })
  })
  return (
    <group>
      {curves.map((c, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)}>
          <tubeGeometry args={[c, 120, 0.012 + i * 0.003, 8, true]} />
          <meshBasicMaterial color={i % 2 === 0 ? '#d99a4e' : '#a86a2c'} transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

export default function Aroma({ propsRef, mouseRef }) {
  const groupRef = useRef()
  useFrame((state) => {
    const slot = propsRef.current.t
    const k = slotPresence(slot)
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.04 + slot * 0.4
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.8, 1.0, k))
    }
  })
  return (
    <group ref={groupRef}>
      <pointLight position={[0, 0, 3]} color="#ffae62" intensity={1.4} distance={10} />
      <ambientLight intensity={0.2} color="#3a1f10" />
      <AromaField mouseRef={mouseRef} />
      <FlowingCurves />
    </group>
  )
}
