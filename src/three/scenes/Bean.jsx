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
  const haloRef = useRef()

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
    const reveal = THREE.MathUtils.smoothstep(t, 0.05, 0.75)

    if (wholeRef.current) {
      wholeRef.current.rotation.y += dt * 0.28
      wholeRef.current.rotation.x = Math.sin(time * 0.3) * 0.1
      // Sit slightly left-of-centre; text lives on the right.
      wholeRef.current.position.x = -1.6 - reveal * 0.4
      wholeRef.current.position.y = Math.sin(time * 0.4) * 0.06
      wholeRef.current.scale.setScalar(1.15 * THREE.MathUtils.lerp(0.94, 1.0, k))
    }
    if (halfRef.current) {
      halfRef.current.position.x = -1.6 + 1.7 + reveal * 0.6
      halfRef.current.position.y = Math.sin(time * 0.4 + 1) * 0.06
      halfRef.current.rotation.y = Math.PI + time * 0.22
      halfRef.current.material.opacity = reveal
      halfRef.current.scale.setScalar(1.1 * THREE.MathUtils.lerp(0.94, 1.0, k))
    }
    if (insideRef.current) {
      insideRef.current.position.x = -1.6 + 1.7 + reveal * 0.6
      insideRef.current.position.y = halfRef.current ? halfRef.current.position.y : 0
      insideRef.current.rotation.y = Math.PI + time * 0.22
      insideRef.current.material.uniforms.uOpacity.value = reveal * 0.98
      insideRef.current.scale.setScalar(1.1 * THREE.MathUtils.lerp(0.94, 1.0, k))
    }
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.4) * 0.04
    }
    if (haloRef.current) {
      haloRef.current.material.uniforms.uOpacity.value = 0.55 * k
    }
  })

  return (
    <group ref={groupRef}>
      <spotLight position={[3, 4, 6]} angle={0.6} penumbra={0.7} intensity={2.6} color="#ffd9a8" />
      <pointLight position={[-4, -1, 4]} color="#a55a22" intensity={2.0} distance={14} />
      <pointLight position={[0, 0, 2]} color="#ffae62" intensity={1.0} distance={8} />
      <ambientLight intensity={0.22} color="#3a1f10" />

      {/* Soft glow backdrop, sits left where the beans are. */}
      <mesh ref={haloRef} position={[-1.2, 0, -3]}>
        <planeGeometry args={[10, 10]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uColor: { value: new THREE.Color('#c07540') },
            uOpacity: { value: 0.55 },
          }}
          vertexShader={`varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
            void main(){
              float d = length(vUv);
              float a = exp(-d * 4.5);
              gl_FragColor = vec4(uColor, a * uOpacity);
            }
          `}
        />
      </mesh>

      {/* Whole bean */}
      <mesh ref={wholeRef} geometry={wholeGeo}>
        <meshPhysicalMaterial
          color="#2b1108"
          roughness={0.5}
          metalness={0.05}
          clearcoat={0.45}
          clearcoatRoughness={0.5}
          sheen={0.55}
          sheenColor={'#c88055'}
          envMapIntensity={1.0}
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

      {/* Cross-section interior */}
      <mesh ref={insideRef}>
        <circleGeometry args={[0.66, 96]} />
        <shaderMaterial
          transparent
          uniforms={{
            uTime: { value: 0 },
            uColorA: { value: new THREE.Color('#f2d6ab') },
            uColorB: { value: new THREE.Color('#6a2f14') },
            uOpacity: { value: 0 },
          }}
          vertexShader={`
            varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
          `}
          fragmentShader={`
            uniform vec3 uColorA; uniform vec3 uColorB; uniform float uOpacity; varying vec2 vUv;
            void main(){
              float r = length(vUv);
              float crease = exp(-pow(vUv.x * 18.0, 2.0));
              float mask = step(0.0, 0.5 - length(vec2(vUv.x * 1.42, vUv.y * 0.95)));
              vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 0.55, r));
              col = mix(col, vec3(0.12, 0.05, 0.02), crease * 0.85);
              // Fine radial grain
              float grain = sin(vUv.x * 120.0) * sin(vUv.y * 120.0);
              col += grain * 0.015;
              // Subtle radial rings
              float rings = sin(r * 60.0) * 0.02;
              col += rings;
              gl_FragColor = vec4(col, mask * uOpacity);
            }
          `}
        />
      </mesh>

      <Dust count={500} radius={7} color="#c8965d" size={45} opacity={0.28} />
    </group>
  )
}
