import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { slotPresence } from '../util.js'
import { makePuffMaterial } from '../SoftPuff.jsx'

// Final scene: a single cup on the table, slow rising steam, camera-style pull-up.

function Cup() {
  return (
    <group position={[0, -0.6, 0]}>
      <mesh>
        <cylinderGeometry args={[0.5, 0.42, 0.7, 64]} />
        <meshPhysicalMaterial color="#efe1c0" roughness={0.4} metalness={0.0} clearcoat={0.55} sheen={0.4} sheenColor={'#c89b6c'} />
      </mesh>
      <mesh position={[0.55, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.19, 0.05, 16, 32]} />
        <meshPhysicalMaterial color="#efe1c0" roughness={0.4} clearcoat={0.55} />
      </mesh>
      {/* Coffee surface */}
      <mesh position={[0, 0.31, 0]}>
        <circleGeometry args={[0.46, 64]} />
        <meshStandardMaterial color="#1b0a04" emissive="#2a1208" emissiveIntensity={0.25} roughness={0.2} />
      </mesh>
      {/* Saucer */}
      <mesh position={[0, -0.36, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.04, 64]} />
        <meshPhysicalMaterial color="#efe1c0" roughness={0.45} clearcoat={0.5} sheen={0.4} />
      </mesh>
    </group>
  )
}

function Table() {
  return (
    <mesh position={[0, -1.2, 0]}>
      <boxGeometry args={[14, 0.2, 6]} />
      <meshPhysicalMaterial color="#3a2412" roughness={0.7} metalness={0.05} clearcoat={0.2} />
    </mesh>
  )
}

function FinalSteam({ count = 22 }) {
  const ref = useRef()
  const data = useMemo(() => Array.from({ length: count }, () => ({
    seed: Math.random(),
    speed: 0.12 + Math.random() * 0.18,
    x: (Math.random() - 0.5) * 0.22,
    z: (Math.random() - 0.5) * 0.22,
    scale: 0.6 + Math.random() * 0.7,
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
      const life = ((t * d.speed + d.seed * 4) % 2) / 2
      m.position.y = -0.25 + life * 2.4
      m.position.x = d.x + Math.sin(t * 0.5 + d.seed * 12) * 0.18 * life
      m.position.z = d.z + Math.cos(t * 0.5 + d.seed * 7) * 0.18 * life
      const s = d.scale * (0.3 + life * 1.0)
      m.scale.set(s, s, s)
      materials[i].uniforms.uOpacity.value = Math.sin(life * Math.PI) * 0.45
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

export default function Final({ propsRef }) {
  const groupRef = useRef()
  const lightRef = useRef()
  useFrame((state) => {
    const slot = propsRef.current.t
    const k = slotPresence(slot)
    if (groupRef.current) {
      // The camera up there pulls "away" — we simulate that by also pushing the cup down + back.
      groupRef.current.position.y = -slot * 0.6
      groupRef.current.position.z = -slot * 0.4
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.95, 1.05, k))
    }
    if (lightRef.current) {
      lightRef.current.intensity = THREE.MathUtils.lerp(1.6, 0.4, THREE.MathUtils.clamp(slot, 0, 1))
    }
  })
  return (
    <group ref={groupRef}>
      <pointLight ref={lightRef} position={[2, 3, 2]} color="#ffae62" intensity={1.8} distance={12} />
      <pointLight position={[-3, 1, -1]} color="#7a3a18" intensity={0.8} />
      <ambientLight intensity={0.16} color="#3a1f10" />
      <Table />
      <Cup />
      <FinalSteam />
    </group>
  )
}
