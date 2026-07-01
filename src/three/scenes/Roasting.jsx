import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { makeCoffeeBeanGeometry, slotPresence } from '../util.js'
import { makePuffMaterial } from '../SoftPuff.jsx'

// A cutaway drum, tilted toward the camera so the interior fire glow is
// visible. Beans tumble inside. Sparks flick up along the open front.

const drumLength = 2.6
const drumRadius = 1.15

function TumblingBeans({ count = 36 }) {
  const meshRef = useRef()
  const geom = useMemo(() => makeCoffeeBeanGeometry({ segments: 28, rings: 20 }), [])
  const data = useMemo(() => {
    const arr = []
    for (let i = 0; i < count; i++) {
      arr.push({
        angle: Math.random() * Math.PI * 2,
        radius: 0.35 + Math.random() * 0.65,
        depth: -drumLength / 2 + Math.random() * drumLength,
        spin: 0.5 + Math.random() * 1.4,
        size: 0.14 + Math.random() * 0.05,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.55,
      })
    }
    return arr
  }, [count])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    data.forEach((b, i) => {
      const a = b.angle + t * b.speed
      const bob = Math.sin(t * 1.4 + b.phase) * 0.05
      dummy.position.set(
        b.depth,
        Math.cos(a) * b.radius + bob,
        Math.sin(a) * b.radius + bob,
      )
      dummy.rotation.set(t * b.spin, t * b.spin * 0.7, t * b.spin * 1.3)
      dummy.scale.setScalar(b.size)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[geom, undefined, count]}>
      <meshPhysicalMaterial
        color="#5a2410"
        roughness={0.5}
        metalness={0.08}
        clearcoat={0.3}
        emissive="#ff5514"
        emissiveIntensity={0.6}
      />
    </instancedMesh>
  )
}

function Sparks({ count = 100 }) {
  const ref = useRef()
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4
      positions[i * 3 + 1] = -1.6 + Math.random() * 0.2
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.4
      seeds[i] = Math.random()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        varying float vLife;
        void main(){
          float life = fract(uTime * 0.55 + aSeed);
          vec3 p = position;
          p.y += life * 3.4;
          p.x += sin(uTime + aSeed * 20.0) * 0.5 * life;
          vLife = life;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (4.5 + 14.0 * (1.0 - life)) * (1.0 / -mv.z);
        }
      `,
      fragmentShader: `
        varying float vLife;
        void main(){
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          float a = smoothstep(0.5, 0.0, d);
          vec3 col = mix(vec3(1.0, 0.9, 0.55), vec3(1.0, 0.35, 0.08), vLife);
          gl_FragColor = vec4(col, a * (1.0 - vLife));
          if (gl_FragColor.a < 0.01) discard;
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry: g, material: m }
  }, [count])

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
  })
  return <points ref={ref} geometry={geometry} material={material} />
}

function Smoke() {
  const refs = useRef([])
  const planes = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        x: -1.4 + i * 0.5,
        y: 0.4,
        z: 0.4,
        seed: Math.random() * 10,
        scale: 2.0 + Math.random(),
      })),
    [],
  )
  const materials = useMemo(
    () => planes.map(() => makePuffMaterial({ color: '#4a2818', opacity: 0.24, softness: 3 })),
    [planes],
  )
  useFrame((state) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      const p = planes[i]
      m.position.y = 0.4 + ((t * 0.16 + p.seed) % 4.5)
      m.position.x = p.x + Math.sin(t * 0.4 + p.seed) * 0.25
      materials[i].uniforms.uOpacity.value = Math.max(
        0,
        0.36 - (m.position.y / 4.5) * 0.36,
      )
    })
  })
  return (
    <group>
      {planes.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => (refs.current[i] = el)}
          position={[p.x, p.y, p.z]}
          scale={[p.scale, p.scale * 1.4, 1]}
        >
          <planeGeometry args={[1.6, 1.6]} />
          <primitive object={materials[i]} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

function HeatGlow() {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      const flicker = 0.55 + Math.sin(state.clock.elapsedTime * 7) * 0.08 + Math.sin(state.clock.elapsedTime * 3) * 0.05
      ref.current.material.uniforms.uOpacity.value = flicker
    }
  })
  return (
    <mesh ref={ref} position={[0, 0, -0.6]}>
      <planeGeometry args={[10, 6]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uColor: { value: new THREE.Color('#ff7020') },
          uOpacity: { value: 0.5 },
        }}
        vertexShader={`varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
        fragmentShader={`
          uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
          void main(){
            float d = length(vUv);
            float a = exp(-d * 3.6);
            gl_FragColor = vec4(uColor, a * uOpacity);
          }
        `}
      />
    </mesh>
  )
}

export default function Roasting({ propsRef }) {
  const lightRef = useRef()
  const groupRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (lightRef.current) {
      lightRef.current.intensity = 8 + Math.sin(t * 4) * 1.6 + Math.sin(t * 11) * 0.4
    }
    const slot = propsRef.current.t
    const k = slotPresence(slot)
    if (groupRef.current) {
      // Slight yaw drift + right offset (text sits on left of section).
      groupRef.current.rotation.y = slot * 0.08
      groupRef.current.position.x = 1.4
      groupRef.current.position.y = 0.05
      groupRef.current.scale.setScalar(0.7 * THREE.MathUtils.lerp(0.94, 1.02, k))
    }
  })

  return (
    <group ref={groupRef}>
      <pointLight ref={lightRef} position={[0, 0, 0.6]} color="#ff6e1e" intensity={8} distance={9} decay={2} />
      <pointLight position={[3, 2, 4]} color="#ffae62" intensity={2.6} distance={14} decay={2} />
      <ambientLight intensity={0.18} color="#3a1808" />

      <HeatGlow />
      {/* Drum + interior contents share the same tilt so beans tumble
          along the drum's axis. Yaw flips the open end toward the camera. */}
      <group rotation={[0.18, 0.75, 0]}>
        <DrumOnly />
        <TumblingBeans />
      </group>
      <Sparks />
      <Smoke />
    </group>
  )
}

// Drum without its parent rotation (that's handled by the wrapper above).
function DrumOnly() {
  const inner = useRef()
  useFrame((state) => {
    if (inner.current) inner.current.rotation.x = state.clock.elapsedTime * 0.5
  })
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[drumRadius, drumRadius, drumLength, 96, 1, true]} />
        <meshStandardMaterial
          color="#4a2a14"
          metalness={0.7}
          roughness={0.4}
          side={THREE.DoubleSide}
          envMapIntensity={1.4}
          emissive="#5a2210"
          emissiveIntensity={0.15}
        />
      </mesh>
      <mesh ref={inner} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[drumRadius - 0.06, drumRadius - 0.06, drumLength - 0.05, 96, 1, true]} />
        <meshStandardMaterial
          color="#2a1206"
          metalness={0.5}
          roughness={0.65}
          side={THREE.BackSide}
          emissive="#ff5514"
          emissiveIntensity={0.75}
        />
      </mesh>
      <mesh position={[drumLength / 2 + 0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[drumRadius, 0.055, 20, 96]} />
        <meshStandardMaterial color="#7a3818" metalness={0.7} roughness={0.4} emissive="#ff5514" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[-drumLength / 2 - 0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[drumRadius, 0.055, 20, 96]} />
        <meshStandardMaterial color="#3a1e10" metalness={0.7} roughness={0.5} />
      </mesh>
      <mesh position={[drumLength / 2 + 0.02, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[drumRadius - 0.05, 64]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{}}
          vertexShader={`varying vec2 vUv; void main(){ vUv = uv - 0.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            varying vec2 vUv;
            void main(){
              float d = length(vUv);
              float a = smoothstep(0.5, 0.0, d);
              vec3 col = mix(vec3(1.0, 0.4, 0.08), vec3(1.0, 0.85, 0.4), 1.0 - d * 1.5);
              gl_FragColor = vec4(col, a * 0.7);
            }
          `}
        />
      </mesh>
    </group>
  )
}
