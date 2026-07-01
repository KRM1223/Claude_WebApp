import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { makeCoffeeBeanGeometry, slotPresence } from '../util.js'
import Dust from '../Dust.jsx'

export default function Hero({ propsRef }) {
  const beanRef = useRef()
  const haloRef = useRef()
  const horizonRef = useRef()
  const lightRef = useRef()

  const beanGeo = useMemo(
    () => makeCoffeeBeanGeometry({ segments: 128, rings: 96, length: 1.1, thickness: 0.44, width: 0.66 }),
    [],
  )

  useFrame((state, dt) => {
    const t = propsRef.current.t
    const k = slotPresence(t)
    const time = state.clock.elapsedTime

    if (beanRef.current) {
      beanRef.current.rotation.y += dt * 0.18
      beanRef.current.rotation.x = Math.sin(time * 0.3) * 0.08
      beanRef.current.rotation.z = Math.sin(time * 0.4) * 0.04
      beanRef.current.position.y = Math.sin(time * 0.5) * 0.08
      beanRef.current.scale.setScalar(0.85 * THREE.MathUtils.lerp(0.94, 1.0, k))
    }
    if (haloRef.current) {
      haloRef.current.material.uniforms.uOpacity.value = 0.5 * k
    }
    if (horizonRef.current) {
      horizonRef.current.material.opacity = 0.28 * k
    }
    if (lightRef.current) {
      lightRef.current.intensity = 3.6 + Math.sin(time * 0.6) * 0.3
    }
  })

  return (
    <group>
      {/* Warm rim key light behind bean. */}
      <pointLight
        ref={lightRef}
        position={[2.6, 1.6, 2.6]}
        color="#ffb060"
        intensity={3.6}
        distance={22}
        decay={2}
      />
      <pointLight position={[-3.5, -1.4, 1.6]} color="#7a2e12" intensity={1.6} distance={18} decay={2} />
      <directionalLight position={[-0.5, 3.2, 3]} intensity={0.55} color="#ffd9a8" />

      {/* Soft halo behind bean. */}
      <mesh ref={haloRef} position={[0, 0, -2.8]}>
        <planeGeometry args={[5.5, 5.5]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uColor: { value: new THREE.Color('#c47430') },
            uOpacity: { value: 0.5 },
          }}
          vertexShader={`
            varying vec2 vUv;
            void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }
          `}
          fragmentShader={`
            uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
            void main(){
              float d = length(vUv);
              float a = exp(-d * 7.5);
              gl_FragColor = vec4(uColor, a * uOpacity);
            }
          `}
        />
      </mesh>

      {/* Horizon line for a horizon-in-space design cue. */}
      <mesh ref={horizonRef} position={[0, 0, -2.2]}>
        <planeGeometry args={[24, 0.008]} />
        <meshBasicMaterial
          color="#f2e7d1"
          transparent
          opacity={0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* The bean. */}
      <mesh ref={beanRef} geometry={beanGeo}>
        <meshPhysicalMaterial
          color="#2b1108"
          roughness={0.55}
          metalness={0.05}
          clearcoat={0.5}
          clearcoatRoughness={0.5}
          sheen={0.6}
          sheenColor={'#c88055'}
          envMapIntensity={0.9}
        />
      </mesh>

      <Dust count={700} radius={9} color="#e0a56b" size={45} opacity={0.32} />
    </group>
  )
}
