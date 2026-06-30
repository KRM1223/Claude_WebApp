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
      beanRef.current.position.y = Math.sin(time * 0.5) * 0.12
      const scale = THREE.MathUtils.lerp(0.95, 1.1, k)
      beanRef.current.scale.setScalar(scale)
    }
    if (ringRef.current) {
      ringRef.current.material.uniforms.uOpacity.value = 0.55 * k
    }
    if (lightRef.current) {
      lightRef.current.intensity = 3.2 + Math.sin(time * 0.6) * 0.3
    }
  })

  return (
    <group>
      {/* Key light — warm rim */}
      <pointLight ref={lightRef} position={[3, 2, 3]} color="#ffae62" intensity={3.2} distance={20} decay={2} />
      <pointLight position={[-4, -1, 2]} color="#7a3a18" intensity={1.4} distance={18} decay={2} />
      <directionalLight position={[0, 4, 4]} intensity={0.35} color="#ffd9a8" />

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

      {/* Soft halo behind the bean — a single radial sprite, much subtler
          than overlapping cones and far less prone to looking like clip-art. */}
      <mesh ref={ringRef} position={[0, 0, -2.5]}>
        <planeGeometry args={[10, 10]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uColor: { value: new THREE.Color('#d99a4e') },
            uOpacity: { value: 0.55 },
          }}
          vertexShader={`varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
            void main(){
              float d = length(vUv);
              float a = exp(-d * 6.5);
              gl_FragColor = vec4(uColor, a * uOpacity);
            }
          `}
        />
      </mesh>

      {/* Dust */}
      <Dust count={600} radius={9} color="#d9a36b" size={48} opacity={0.28} />
    </group>
  )
}

