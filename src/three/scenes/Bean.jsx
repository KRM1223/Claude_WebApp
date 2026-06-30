import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { makeCoffeeBeanGeometry, makeBeanHalfGeometry, slotPresence } from '../util.js'
import Dust from '../Dust.jsx'

export default function Bean({ propsRef }) {
  const wholeRef = useRef()
  const halfRef = useRef()
  const insideRef = useRef()
  const groupRef = useRef()

  const wholeGeo = useMemo(
    () => makeCoffeeBeanGeometry({ segments: 128, rings: 96, length: 1.05, thickness: 0.46, width: 0.66 }),
    [],
  )
  const halfGeo = useMemo(
    () => makeBeanHalfGeometry({ segments: 128, rings: 96, length: 1.05, thickness: 0.46, width: 0.66 }),
    [],
  )

  useFrame((state, dt) => {
    const time = state.clock.elapsedTime
    const t = propsRef.current.t
    const k = slotPresence(t)
    // Cross-section gradually reveals as we scroll deeper into the section.
    const reveal = THREE.MathUtils.smoothstep(t, 0.05, 0.75)
    if (wholeRef.current) {
      wholeRef.current.rotation.y += dt * 0.22
      wholeRef.current.rotation.x = Math.sin(time * 0.3) * 0.08
      wholeRef.current.position.x = -reveal * 1.6
      wholeRef.current.scale.setScalar(THREE.MathUtils.lerp(0.9, 1.2, k))
    }
    if (halfRef.current) {
      halfRef.current.position.x = reveal * 1.6
      halfRef.current.rotation.y = Math.PI + time * 0.18
      halfRef.current.material.opacity = reveal
      halfRef.current.scale.setScalar(THREE.MathUtils.lerp(0.9, 1.2, k))
    }
    if (insideRef.current) {
      insideRef.current.position.x = reveal * 1.6
      insideRef.current.rotation.y = Math.PI + time * 0.18
      insideRef.current.material.opacity = reveal * 0.95
      insideRef.current.scale.setScalar(THREE.MathUtils.lerp(0.9, 1.2, k))
    }
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.4) * 0.08
    }
  })

  return (
    <group ref={groupRef}>
      <spotLight position={[3, 4, 6]} angle={0.6} penumbra={0.7} intensity={2.4} color="#ffd9a8" castShadow={false} />
      <pointLight position={[-3, -1, 4]} color="#a55a22" intensity={2.0} distance={14} />
      <ambientLight intensity={0.2} color="#3a1f10" />

      {/* Whole bean */}
      <mesh ref={wholeRef} geometry={wholeGeo}>
        <meshPhysicalMaterial
          color="#2d1408"
          roughness={0.5}
          metalness={0.05}
          clearcoat={0.4}
          clearcoatRoughness={0.55}
          sheen={0.5}
          sheenColor={'#c08050'}
          envMapIntensity={1.1}
        />
      </mesh>

      {/* Cross section — half bean */}
      <mesh ref={halfRef} geometry={halfGeo}>
        <meshPhysicalMaterial
          color="#3a1d0d"
          roughness={0.6}
          metalness={0.0}
          clearcoat={0.2}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Cross-section interior — a richly colored disc with crease detail */}
      <mesh ref={insideRef} position={[0, 0, 0.001]}>
        <circleGeometry args={[0.66, 64]} />
        <shaderMaterial
          transparent
          uniforms={{
            uTime: { value: 0 },
            uColorA: { value: new THREE.Color('#f0d3a8') },
            uColorB: { value: new THREE.Color('#7a3f1a') },
          }}
          vertexShader={`
            varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
          `}
          fragmentShader={`
            uniform vec3 uColorA; uniform vec3 uColorB; uniform float uTime; varying vec2 vUv;
            void main(){
              float r = length(vUv);
              // Crease line down the middle
              float crease = exp(-pow(vUv.x * 16.0, 2.0));
              // Bean cross-section ellipse mask
              float mask = step(0.0, 0.5 - length(vec2(vUv.x * 1.4, vUv.y * 0.95)));
              vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 0.55, r));
              col = mix(col, vec3(0.18, 0.08, 0.03), crease * 0.7);
              // Fine grain detail
              float grain = sin(vUv.x * 80.0) * sin(vUv.y * 80.0);
              col += grain * 0.02;
              gl_FragColor = vec4(col, mask);
            }
          `}
        />
      </mesh>

      <Dust count={500} radius={6} color="#caa172" size={60} opacity={0.45} />
    </group>
  )
}
