import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { makeCoffeeBeanGeometry } from '../util.js'
import { slotPresence } from '../util.js'
import Dust from '../Dust.jsx'

export default function Hero({ propsRef }) {
  const beanRef = useRef()
  const ringRef = useRef()
  const lightRef = useRef()

  const beanGeo = useMemo(() => makeCoffeeBeanGeometry({ segments: 96, rings: 96 }), [])

  useFrame((state, dt) => {
    const t = propsRef.current.t
    const k = slotPresence(t)
    const time = state.clock.elapsedTime
    if (beanRef.current) {
      beanRef.current.rotation.y += dt * 0.18
      beanRef.current.rotation.x = Math.sin(time * 0.35) * 0.12
      // Float
      beanRef.current.position.y = Math.sin(time * 0.5) * 0.12 - t * 0.6
      const scale = THREE.MathUtils.lerp(0.85, 1.05, k)
      beanRef.current.scale.setScalar(scale)
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = time * 0.06
      ringRef.current.material.opacity = 0.22 * k
    }
    if (lightRef.current) {
      lightRef.current.intensity = 6 + Math.sin(time * 0.6) * 0.6
    }
  })

  return (
    <group>
      {/* Key light — warm rim */}
      <pointLight ref={lightRef} position={[3, 2, 3]} color="#ffae62" intensity={6} distance={20} decay={2} />
      <pointLight position={[-4, -1, 2]} color="#7a3a18" intensity={2.2} distance={18} decay={2} />
      <directionalLight position={[0, 4, 4]} intensity={0.4} color="#ffd9a8" />

      {/* The bean */}
      <mesh ref={beanRef} geometry={beanGeo} castShadow>
        <meshPhysicalMaterial
          color="#3a1a0a"
          roughness={0.55}
          metalness={0.05}
          clearcoat={0.35}
          clearcoatRoughness={0.6}
          sheen={0.4}
          sheenColor={'#a86a2c'}
          envMapIntensity={0.85}
        />
      </mesh>

      {/* Subtle aura ring behind the bean */}
      <mesh ref={ringRef} position={[0, 0, -1.2]}>
        <ringGeometry args={[1.5, 2.4, 64]} />
        <meshBasicMaterial
          color="#d99a4e"
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Dust */}
      <Dust count={800} radius={9} color="#d9a36b" size={70} opacity={0.5} />

      {/* Volumetric beams */}
      <Beam position={[2.5, 4, -1]} rotation={[0, 0, -0.4]} length={9} />
      <Beam position={[-2.5, 4, -1]} rotation={[0, 0, 0.4]} length={9} />
    </group>
  )
}

function Beam({ position, rotation, length }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.material.opacity = 0.08 + Math.sin(state.clock.elapsedTime * 0.5) * 0.02
    }
  })
  return (
    <mesh ref={ref} position={position} rotation={rotation}>
      <coneGeometry args={[1.8, length, 32, 1, true]} />
      <meshBasicMaterial
        color="#ffb56b"
        transparent
        opacity={0.09}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}
