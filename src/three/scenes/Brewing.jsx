import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { slotPresence } from '../util.js'
import { makePuffMaterial } from '../SoftPuff.jsx'

function Dripper() {
  return (
    <group>
      {/* Cone dripper */}
      <mesh position={[0, 1.0, 0]}>
        <coneGeometry args={[0.85, 1.0, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#3a2415"
          roughness={0.45}
          metalness={0.15}
          clearcoat={0.4}
          side={THREE.DoubleSide}
          envMapIntensity={1.1}
        />
      </mesh>
      {/* Rim */}
      <mesh position={[0, 1.5, 0]}>
        <torusGeometry args={[0.85, 0.05, 16, 64]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Cup */}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.7, 0.5, 0.8, 64]} />
        <meshPhysicalMaterial color="#f1e4cf" roughness={0.35} metalness={0.0} clearcoat={0.6} sheen={0.4} />
      </mesh>
      {/* Coffee surface in cup */}
      <mesh position={[0, 0.18, 0]}>
        <circleGeometry args={[0.65, 64]} />
        <meshStandardMaterial color="#1b0a04" roughness={0.2} metalness={0.0} emissive="#3a1808" emissiveIntensity={0.18} />
      </mesh>
    </group>
  )
}

function WaterStream() {
  // Animated thin cylinder with a wavy noise vertex distortion.
  const matRef = useRef()
  const geom = useMemo(() => new THREE.CylinderGeometry(0.018, 0.018, 1.6, 16, 32, true), [])
  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })
  return (
    <mesh position={[0, 1.95, 0]} geometry={geom}>
      <shaderMaterial
        ref={matRef}
        transparent
        side={THREE.DoubleSide}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader={`
          uniform float uTime; varying vec2 vUv;
          void main(){
            vUv = uv;
            vec3 p = position;
            float w = sin(uv.y * 12.0 + uTime * 3.0) * 0.008;
            p.x += w;
            p.z += cos(uv.y * 10.0 - uTime * 2.5) * 0.006;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          void main(){
            float core = smoothstep(1.0, 0.4, abs(vUv.x - 0.5) * 2.0);
            vec3 col = mix(vec3(0.6, 0.78, 0.95), vec3(1.0), core);
            gl_FragColor = vec4(col, core * 0.85);
          }
        `}
      />
    </mesh>
  )
}

function Droplets({ count = 24 }) {
  const ref = useRef()
  const data = useMemo(() => Array.from({ length: count }, () => ({
    seed: Math.random(),
    x: (Math.random() - 0.5) * 0.06,
    z: (Math.random() - 0.5) * 0.06,
    speed: 0.8 + Math.random() * 0.6,
  })), [count])
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      const d = data[i]
      const phase = ((t * d.speed + d.seed * 4) % 2) / 2 // 0..1
      m.position.y = 1.2 - phase * 1.0
      m.position.x = d.x
      m.position.z = d.z
      m.material.opacity = phase < 0.1 ? phase * 10 : 1 - (phase - 0.1) / 0.9
    })
  })
  return (
    <group ref={ref}>
      {data.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial color="#1b0a04" roughness={0.2} transparent emissive="#3a1808" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  )
}

function Steam({ count = 28 }) {
  const ref = useRef()
  const data = useMemo(() => Array.from({ length: count }, () => ({
    seed: Math.random(),
    x: (Math.random() - 0.5) * 0.5,
    z: (Math.random() - 0.5) * 0.5,
    scale: 0.6 + Math.random() * 0.8,
    speed: 0.25 + Math.random() * 0.4,
  })), [count])
  const materials = useMemo(
    () => data.map(() => makePuffMaterial({ color: '#f1e4cf', opacity: 0, softness: 5 })),
    [data],
  )
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      const d = data[i]
      const life = ((t * d.speed + d.seed * 6) % 3) / 3 // 0..1
      m.position.y = 0.2 + life * 2.6
      m.position.x = d.x + Math.sin(t * 0.6 + d.seed * 10) * 0.2 * life
      m.position.z = d.z + Math.cos(t * 0.5 + d.seed * 7) * 0.2 * life
      const a = Math.sin(life * Math.PI) * 0.45
      materials[i].uniforms.uOpacity.value = a
      const s = d.scale * (0.4 + life * 1.2)
      m.scale.set(s, s, s)
    })
  })
  return (
    <group ref={ref}>
      {data.map((_, i) => (
        <mesh key={i}>
          <planeGeometry args={[1, 1]} />
          <primitive object={materials[i]} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

function LightRays() {
  const refs = useRef([])
  useFrame((state) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (m) m.material.opacity = 0.07 + Math.sin(t * 0.4 + i) * 0.02
    })
  })
  return (
    <group position={[-2, 4, -2]} rotation={[0, 0, 0.4]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[i * 0.5, 0, 0]}>
          <coneGeometry args={[0.6, 8, 24, 1, true]} />
          <meshBasicMaterial color="#ffd9a8" transparent opacity={0.07} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

export default function Brewing({ propsRef }) {
  const groupRef = useRef()
  useFrame(() => {
    const slot = propsRef.current.t
    const k = slotPresence(slot)
    if (groupRef.current) {
      groupRef.current.position.y = -0.4 + slot * 0.3
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.9, 1.0, k))
    }
  })
  return (
    <group ref={groupRef}>
      <directionalLight position={[-4, 6, 4]} intensity={1.4} color="#ffd9a8" />
      <pointLight position={[3, 1, 3]} color="#a05a25" intensity={2.4} distance={14} />
      <ambientLight intensity={0.2} color="#3a1f10" />

      <Dripper />
      <WaterStream />
      <Droplets />
      <Steam />
      <LightRays />
    </group>
  )
}
