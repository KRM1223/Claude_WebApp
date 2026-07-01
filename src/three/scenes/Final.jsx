import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { slotPresence } from '../util.js'
import { makePuffMaterial } from '../SoftPuff.jsx'

function Cup() {
  return (
    <group position={[0, -0.4, 0]}>
      <mesh>
        <cylinderGeometry args={[0.62, 0.5, 0.85, 96]} />
        <meshPhysicalMaterial
          color="#eddcbe"
          roughness={0.36}
          metalness={0.0}
          clearcoat={0.55}
          sheen={0.5}
          sheenColor={'#c89b6c'}
        />
      </mesh>
      <mesh position={[0.68, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.23, 0.06, 16, 32]} />
        <meshPhysicalMaterial color="#eddcbe" roughness={0.36} clearcoat={0.55} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <circleGeometry args={[0.57, 64]} />
        <meshStandardMaterial
          color="#1a0904"
          emissive="#3a1808"
          emissiveIntensity={0.28}
          roughness={0.16}
        />
      </mesh>
      <mesh position={[0, -0.44, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.04, 64]} />
        <meshPhysicalMaterial color="#eddcbe" roughness={0.4} clearcoat={0.55} sheen={0.4} />
      </mesh>
    </group>
  )
}

function Table() {
  return (
    <mesh position={[0, -1.05, 0]}>
      <boxGeometry args={[16, 0.2, 6]} />
      <meshPhysicalMaterial color="#3a2412" roughness={0.7} metalness={0.05} clearcoat={0.2} />
    </mesh>
  )
}

function FinalSteam({ count = 26 }) {
  const ref = useRef()
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        seed: Math.random(),
        speed: 0.12 + Math.random() * 0.18,
        x: (Math.random() - 0.5) * 0.24,
        z: (Math.random() - 0.5) * 0.24,
        scale: 0.7 + Math.random() * 0.7,
      })),
    [count],
  )
  const materials = useMemo(
    () => data.map(() => makePuffMaterial({ color: '#f2e7d1', opacity: 0, softness: 5 })),
    [data],
  )
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      const d = data[i]
      const life = ((t * d.speed + d.seed * 4) % 2.4) / 2.4
      m.position.y = 0.05 + life * 2.6
      m.position.x = d.x + Math.sin(t * 0.5 + d.seed * 12) * 0.2 * life
      m.position.z = d.z + Math.cos(t * 0.5 + d.seed * 7) * 0.2 * life
      const s = d.scale * (0.3 + life * 1.1)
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

function Halo() {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      const flicker = 0.32 + Math.sin(state.clock.elapsedTime * 0.4) * 0.03
      ref.current.material.uniforms.uOpacity.value = flicker
    }
  })
  return (
    <mesh ref={ref} position={[0, -0.1, -2.4]}>
      <planeGeometry args={[9, 9]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uColor: { value: new THREE.Color('#c07a3a') },
          uOpacity: { value: 0.32 },
        }}
        vertexShader={`varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
        fragmentShader={`
          uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
          void main(){
            float d = length(vUv);
            float a = exp(-d * 5.0);
            gl_FragColor = vec4(uColor, a * uOpacity);
          }
        `}
      />
    </mesh>
  )
}

export default function Final({ propsRef }) {
  const groupRef = useRef()
  const lightRef = useRef()
  useFrame((state) => {
    const slot = propsRef.current.t
    const k = slotPresence(slot)
    if (groupRef.current) {
      groupRef.current.position.y = 0.3 - slot * 0.3
      groupRef.current.position.z = -slot * 0.25
      groupRef.current.scale.setScalar(0.72 * THREE.MathUtils.lerp(0.96, 1.02, k))
    }
    if (lightRef.current) {
      lightRef.current.intensity = THREE.MathUtils.lerp(2.2, 0.6, THREE.MathUtils.clamp(slot, 0, 1))
    }
  })
  return (
    <group ref={groupRef}>
      <pointLight ref={lightRef} position={[2, 3, 2]} color="#ffae62" intensity={2.2} distance={12} />
      <pointLight position={[-3, 1, -1]} color="#7a3a18" intensity={0.8} />
      <directionalLight position={[0, 4, 3]} intensity={0.5} color="#ffd9a8" />
      <ambientLight intensity={0.18} color="#3a1f10" />
      <Halo />
      <Table />
      <Cup />
      <FinalSteam />
    </group>
  )
}
