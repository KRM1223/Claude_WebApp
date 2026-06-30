import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { makeCoffeeBeanGeometry, slotPresence } from '../util.js'
import { makePuffMaterial } from '../SoftPuff.jsx'

// Roasting drum scene: a rotating drum cutaway with tumbling beans, sparks, and smoke.

const drumLength = 3.2

function Drum() {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) ref.current.rotation.x = state.clock.elapsedTime * 0.6
  })
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh ref={ref}>
        <cylinderGeometry args={[1.6, 1.6, drumLength, 64, 1, true]} />
        <meshStandardMaterial
          color="#2c1206"
          metalness={0.7}
          roughness={0.55}
          side={THREE.DoubleSide}
          envMapIntensity={1.0}
        />
      </mesh>
      {/* Inner glow */}
      <mesh>
        <cylinderGeometry args={[1.55, 1.55, drumLength - 0.05, 64, 1, true]} />
        <meshBasicMaterial
          color="#ff7a22"
          transparent
          opacity={0.25}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function TumblingBeans({ count = 36 }) {
  const meshRef = useRef()
  const geom = useMemo(() => makeCoffeeBeanGeometry({ segments: 32, rings: 24 }), [])
  const data = useMemo(() => {
    const arr = []
    for (let i = 0; i < count; i++) {
      arr.push({
        angle: Math.random() * Math.PI * 2,
        radius: 0.4 + Math.random() * 0.9,
        depth: -drumLength / 2 + Math.random() * drumLength,
        spinAxis: new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize(),
        spin: 0.5 + Math.random() * 1.5,
        size: 0.15 + Math.random() * 0.06,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.5,
      })
    }
    return arr
  }, [count])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    data.forEach((b, i) => {
      // Beans tumble inside the drum.
      const a = b.angle + t * b.speed
      const bob = Math.sin(t * 1.6 + b.phase) * 0.06
      // Drum axis is X after the parent rotation; positions are inside drum cylinder.
      dummy.position.set(
        b.depth, // along drum axis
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
      <meshPhysicalMaterial color="#5a2410" roughness={0.55} metalness={0.05} clearcoat={0.25} emissive="#ff5a14" emissiveIntensity={0.45} />
    </instancedMesh>
  )
}

function Sparks({ count = 80 }) {
  const ref = useRef()
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4
      positions[i * 3 + 1] = -1.4 + Math.random() * 0.4
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.6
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
          float life = fract(uTime * 0.5 + aSeed);
          vec3 p = position;
          p.y += life * 3.0;
          p.x += sin(uTime + aSeed * 20.0) * 0.4 * life;
          vLife = life;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (4.0 + 12.0 * (1.0 - life)) * (1.0 / -mv.z);
        }
      `,
      fragmentShader: `
        varying float vLife;
        void main(){
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          float a = smoothstep(0.5, 0.0, d);
          vec3 col = mix(vec3(1.0, 0.85, 0.45), vec3(1.0, 0.4, 0.1), vLife);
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

  useFrame((state) => { material.uniforms.uTime.value = state.clock.elapsedTime })
  return <points ref={ref} geometry={geometry} material={material} />
}

function Smoke() {
  // A few additive plumes that drift upward.
  const refs = useRef([])
  const planes = useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    x: -1.2 + i * 0.5,
    y: 0.2,
    z: 0.5,
    seed: Math.random() * 10,
    scale: 1.8 + Math.random() * 0.8,
  })), [])
  const materials = useMemo(
    () => planes.map(() => makePuffMaterial({ color: '#3a2014', opacity: 0.22, softness: 3.5 })),
    [planes],
  )
  useFrame((state) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      const p = planes[i]
      m.position.y = 0.2 + ((t * 0.18 + p.seed) % 4)
      m.position.x = p.x + Math.sin(t * 0.4 + p.seed) * 0.2
      materials[i].uniforms.uOpacity.value = Math.max(0, 0.32 - (m.position.y / 4) * 0.32)
    })
  })
  return (
    <group>
      {planes.map((p, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[p.x, p.y, p.z]} scale={[p.scale, p.scale * 1.4, 1]}>
          <planeGeometry args={[1.6, 1.6]} />
          <primitive object={materials[i]} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

export default function Roasting({ propsRef }) {
  const lightRef = useRef()
  const groupRef = useRef()
  const heatRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (lightRef.current) {
      lightRef.current.intensity = 8 + Math.sin(t * 4) * 1.6 + Math.sin(t * 11) * 0.4
    }
    if (heatRef.current) {
      heatRef.current.uniforms.uTime.value = t
    }
    const slot = propsRef.current.t
    const k = slotPresence(slot)
    if (groupRef.current) {
      groupRef.current.rotation.y = slot * 0.18
      groupRef.current.position.y = -slot * 0.6
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.85, 1.0, k))
    }
  })

  return (
    <group ref={groupRef}>
      {/* Fire-warm key light */}
      <pointLight ref={lightRef} position={[0, 0, 0]} color="#ff6e1e" intensity={8} distance={8} decay={2} />
      <pointLight position={[3, 2, 4]} color="#ffae62" intensity={2.5} distance={14} decay={2} />
      <ambientLight intensity={0.18} color="#3a1808" />

      <Drum />
      <TumblingBeans />
      <Sparks />
      <Smoke />

      {/* Heat-distortion shimmer plane in front (cheap fake) */}
      <mesh position={[0, 1.4, 1.5]}>
        <planeGeometry args={[6, 1.4, 32, 1]} />
        <shaderMaterial
          ref={heatRef}
          transparent
          depthWrite={false}
          uniforms={{ uTime: { value: 0 } }}
          vertexShader={`
            uniform float uTime; varying vec2 vUv;
            void main(){ vUv = uv; vec3 p = position; p.x += sin(uv.y * 8.0 + uTime * 2.0) * 0.06; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); }
          `}
          fragmentShader={`
            varying vec2 vUv; void main(){ float a = smoothstep(0.0, 0.4, vUv.y) * smoothstep(1.0, 0.6, vUv.y); gl_FragColor = vec4(1.0, 0.5, 0.2, a * 0.08); }
          `}
        />
      </mesh>
    </group>
  )
}
