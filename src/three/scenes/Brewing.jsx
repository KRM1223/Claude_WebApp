import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { slotPresence } from '../util.js'
import { makePuffMaterial } from '../SoftPuff.jsx'

function Dripper() {
  return (
    <group>
      {/* Cone dripper */}
      <mesh position={[0, 0.75, 0]}>
        <coneGeometry args={[0.9, 1.1, 48, 1, true]} />
        <meshPhysicalMaterial
          color="#3a2415"
          roughness={0.4}
          metalness={0.2}
          clearcoat={0.5}
          side={THREE.DoubleSide}
          envMapIntensity={1.2}
        />
      </mesh>
      {/* Rim */}
      <mesh position={[0, 1.3, 0]}>
        <torusGeometry args={[0.9, 0.055, 20, 96]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.35} metalness={0.3} />
      </mesh>
      {/* Filter interior (lighter cone within cone) */}
      <mesh position={[0, 0.75, 0]}>
        <coneGeometry args={[0.82, 1.0, 48, 1, true]} />
        <meshBasicMaterial
          color="#c8926a"
          side={THREE.BackSide}
          transparent
          opacity={0.55}
        />
      </mesh>
      {/* Coffee bed in dripper */}
      <mesh position={[0, 0.4, 0]}>
        <circleGeometry args={[0.4, 48]} />
        <meshStandardMaterial color="#2a130a" roughness={0.75} />
      </mesh>

      {/* Cup + saucer */}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.72, 0.55, 0.85, 64]} />
        <meshPhysicalMaterial
          color="#efe1c0"
          roughness={0.32}
          metalness={0.0}
          clearcoat={0.65}
          sheen={0.5}
          sheenColor={'#c89b6c'}
        />
      </mesh>
      <mesh position={[0.75, -0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.06, 16, 32]} />
        <meshPhysicalMaterial color="#efe1c0" roughness={0.32} clearcoat={0.65} />
      </mesh>
      {/* Coffee surface */}
      <mesh position={[0, -0.14, 0]}>
        <circleGeometry args={[0.67, 64]} />
        <meshStandardMaterial
          color="#1a0904"
          roughness={0.15}
          metalness={0}
          emissive="#3a1808"
          emissiveIntensity={0.25}
        />
      </mesh>
      {/* Saucer */}
      <mesh position={[0, -1.03, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.04, 64]} />
        <meshPhysicalMaterial color="#efe1c0" roughness={0.36} clearcoat={0.6} sheen={0.4} />
      </mesh>
    </group>
  )
}

function WaterStream() {
  const matRef = useRef()
  const geom = useMemo(() => new THREE.CylinderGeometry(0.022, 0.022, 1.4, 20, 40, true), [])
  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })
  return (
    <mesh position={[0, 1.7, 0]} geometry={geom}>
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
            float w = sin(uv.y * 14.0 + uTime * 3.5) * 0.008;
            p.x += w;
            p.z += cos(uv.y * 12.0 - uTime * 2.8) * 0.007;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          void main(){
            float core = smoothstep(1.0, 0.3, abs(vUv.x - 0.5) * 2.0);
            vec3 col = mix(vec3(0.55, 0.75, 0.95), vec3(1.0), core);
            gl_FragColor = vec4(col, core * 0.9);
          }
        `}
      />
    </mesh>
  )
}

function Droplets({ count = 20 }) {
  const ref = useRef()
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        seed: Math.random(),
        x: (Math.random() - 0.5) * 0.06,
        z: (Math.random() - 0.5) * 0.06,
        speed: 0.9 + Math.random() * 0.6,
      })),
    [count],
  )
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      const d = data[i]
      const phase = ((t * d.speed + d.seed * 4) % 2) / 2
      m.position.y = 1.0 - phase * 0.9
      m.position.x = d.x
      m.position.z = d.z
      m.material.opacity = phase < 0.1 ? phase * 10 : 1 - (phase - 0.1) / 0.9
    })
  })
  return (
    <group ref={ref}>
      {data.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.024, 12, 12]} />
          <meshStandardMaterial
            color="#1a0904"
            roughness={0.15}
            transparent
            emissive="#3a1808"
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}
    </group>
  )
}

function Steam({ count = 20 }) {
  const ref = useRef()
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        seed: Math.random(),
        x: (Math.random() - 0.5) * 0.5,
        z: (Math.random() - 0.5) * 0.5,
        scale: 0.55 + Math.random() * 0.6,
        speed: 0.22 + Math.random() * 0.32,
      })),
    [count],
  )
  const materials = useMemo(
    () => data.map(() => makePuffMaterial({ color: '#c8b48c', opacity: 0, softness: 5.5 })),
    [data],
  )
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      const d = data[i]
      const life = ((t * d.speed + d.seed * 6) % 3) / 3
      m.position.y = 0.5 + life * 2.6
      m.position.x = d.x + Math.sin(t * 0.6 + d.seed * 10) * 0.22 * life
      m.position.z = d.z + Math.cos(t * 0.5 + d.seed * 7) * 0.22 * life
      const a = Math.sin(life * Math.PI) * 0.22
      materials[i].uniforms.uOpacity.value = a
      const s = d.scale * (0.35 + life * 1.15)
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

export default function Brewing({ propsRef }) {
  const groupRef = useRef()
  useFrame(() => {
    const slot = propsRef.current.t
    const k = slotPresence(slot)
    if (groupRef.current) {
      // Nudge left; text sits on the right side.
      groupRef.current.position.x = -0.7
      groupRef.current.position.y = -0.2
      groupRef.current.scale.setScalar(1.15 * THREE.MathUtils.lerp(0.94, 1.0, k))
    }
  })
  return (
    <group ref={groupRef}>
      <directionalLight position={[-4, 6, 4]} intensity={1.5} color="#ffd9a8" />
      <pointLight position={[3, 1, 3]} color="#a05a25" intensity={2.4} distance={14} />
      <pointLight position={[-2, 3, 3]} color="#ffb46a" intensity={1.6} distance={12} />
      <ambientLight intensity={0.24} color="#3a1f10" />

      <Dripper />
      <WaterStream />
      <Droplets />
      <Steam />
    </group>
  )
}
