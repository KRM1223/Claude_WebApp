import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { slotPresence } from '../util.js'
import { makePuffMaterial } from '../SoftPuff.jsx'

// Morning desk: mug in the foreground, keyboard + notebook + camera in
// the mid-ground, a smaller rain-streaked window in the back.

function Desk() {
  return (
    <group>
      <mesh position={[0, -1.05, 0]}>
        <boxGeometry args={[16, 0.2, 5]} />
        <meshPhysicalMaterial color="#3a2412" roughness={0.65} metalness={0.05} clearcoat={0.2} envMapIntensity={1.0} />
      </mesh>
      {/* Faint grain overlay so the desk reads as wood. */}
      <mesh position={[0, -0.94, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 5]} />
        <shaderMaterial
          uniforms={{}}
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            varying vec2 vUv;
            void main(){
              float grain = sin(vUv.x * 260.0) * 0.5 + 0.5;
              float ring = sin(vUv.x * 20.0 + sin(vUv.y * 7.0) * 1.5) * 0.5 + 0.5;
              float v = mix(grain * 0.35, ring, 0.65);
              vec3 col = mix(vec3(0.20,0.11,0.06), vec3(0.35,0.21,0.11), v);
              gl_FragColor = vec4(col, 0.68);
            }
          `}
          transparent
        />
      </mesh>
    </group>
  )
}

function Mug() {
  return (
    <group position={[-0.6, -0.5, 0.4]} rotation={[0, -0.35, 0]}>
      <mesh>
        <cylinderGeometry args={[0.5, 0.42, 0.72, 64]} />
        <meshPhysicalMaterial
          color="#eddcbe"
          roughness={0.38}
          metalness={0.0}
          clearcoat={0.6}
          sheen={0.55}
          sheenColor={'#c89b6c'}
        />
      </mesh>
      <mesh position={[0.55, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.055, 16, 32]} />
        <meshPhysicalMaterial color="#eddcbe" roughness={0.38} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, 0.31, 0]}>
        <circleGeometry args={[0.45, 48]} />
        <meshStandardMaterial color="#1a0904" emissive="#3a1808" emissiveIntensity={0.22} roughness={0.15} />
      </mesh>
      <MugSteam />
    </group>
  )
}

function MugSteam({ count = 16 }) {
  const ref = useRef()
  const data = useMemo(() => Array.from({ length: count }, () => ({
    seed: Math.random(),
    speed: 0.2 + Math.random() * 0.2,
    x: (Math.random() - 0.5) * 0.18,
    z: (Math.random() - 0.5) * 0.18,
  })), [count])
  const materials = useMemo(
    () => data.map(() => makePuffMaterial({ color: '#f2e7d1', opacity: 0, softness: 5 })),
    [data],
  )
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      const d = data[i]
      const life = ((t * d.speed + d.seed * 4) % 2) / 2
      m.position.y = 0.4 + life * 1.7
      m.position.x = d.x + Math.sin(t * 0.6 + d.seed * 12) * 0.14 * life
      m.position.z = d.z + Math.cos(t * 0.7 + d.seed * 7) * 0.14 * life
      const s = 0.28 + life * 0.9
      m.scale.set(s, s, s)
      materials[i].uniforms.uOpacity.value = Math.sin(life * Math.PI) * 0.42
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

function Notebook() {
  return (
    <group position={[1.4, -0.94, 0.5]} rotation={[0, 0.2, 0]}>
      <mesh>
        <boxGeometry args={[1.5, 0.04, 1.05]} />
        <meshStandardMaterial color="#1c110a" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.42, 0.04, 0.97]} />
        <meshStandardMaterial color="#efe1c0" roughness={0.75} />
      </mesh>
      {/* Ruled lines */}
      <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.05, 0.72]} />
        <shaderMaterial
          transparent
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            varying vec2 vUv;
            void main(){
              float line = 0.0;
              for (int i=0; i<6; i++) {
                float y = float(i) * 0.15 + 0.08;
                line += smoothstep(0.005, 0.0, abs(vUv.y - y));
              }
              gl_FragColor = vec4(0.22,0.13,0.07, line * 0.45);
            }
          `}
        />
      </mesh>
    </group>
  )
}

function Keyboard() {
  const keys = useMemo(() => {
    const arr = []
    const cols = 13
    const rows = 5
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        arr.push([(c - (cols - 1) / 2) * 0.15, 0, (r - (rows - 1) / 2) * 0.15])
      }
    }
    return arr
  }, [])
  return (
    <group position={[2.9, -0.93, 0.2]} rotation={[0, -0.25, 0]}>
      <mesh>
        <boxGeometry args={[2.1, 0.18, 0.95]} />
        <meshPhysicalMaterial color="#1a0e07" roughness={0.5} metalness={0.4} clearcoat={0.6} />
      </mesh>
      {keys.map(([x, y, z], i) => (
        <mesh key={i} position={[x, 0.12, z]}>
          <boxGeometry args={[0.12, 0.06, 0.12]} />
          <meshPhysicalMaterial color="#2b1810" roughness={0.4} metalness={0.25} clearcoat={0.35} />
        </mesh>
      ))}
    </group>
  )
}

function Camera() {
  return (
    <group position={[-2.6, -0.72, -0.2]} rotation={[0, 0.55, 0]}>
      <mesh>
        <boxGeometry args={[1.1, 0.58, 0.55]} />
        <meshPhysicalMaterial color="#1a0d06" roughness={0.7} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[1.12, 0.36, 0.56]} />
        <meshStandardMaterial color="#0c0603" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.23, 0.25, 0.48, 32]} />
        <meshPhysicalMaterial color="#2a1810" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.655]}>
        <circleGeometry args={[0.21, 32]} />
        <meshPhysicalMaterial color="#1a2228" roughness={0.05} metalness={0.9} clearcoat={1.0} envMapIntensity={1.4} />
      </mesh>
      <mesh position={[0.32, 0.32, 0.0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.08, 24]} />
        <meshStandardMaterial color="#a8835a" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  )
}

function Window() {
  const matRef = useRef()
  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })
  return (
    <group position={[-3.6, 1.6, -3.5]} rotation={[0, 0.15, 0]}>
      <mesh>
        <boxGeometry args={[4.2, 3.0, 0.15]} />
        <meshStandardMaterial color="#1a0e07" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[3.8, 2.65]} />
        <shaderMaterial
          ref={matRef}
          transparent
          uniforms={{ uTime: { value: 0 } }}
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            uniform float uTime; varying vec2 vUv;
            float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            void main(){
              vec3 sky = mix(vec3(0.05, 0.04, 0.06), vec3(0.3, 0.16, 0.07), smoothstep(0.0, 0.6, vUv.y));
              float rain = 0.0;
              for (int i = 0; i < 5; i++){
                float x = fract(vUv.x * (5.0 + float(i) * 2.3) + float(i) * 0.13);
                float speed = 0.7 + float(i) * 0.2;
                float y = fract(vUv.y * 4.0 - uTime * speed - hash(vec2(float(i), 1.0)));
                float streak = smoothstep(0.02, 0.0, abs(x - 0.5));
                streak *= smoothstep(0.0, 0.06, y) * smoothstep(0.0, 0.06, 1.0 - y);
                rain += streak * 0.55;
              }
              float drops = 0.0;
              for (int i = 0; i < 22; i++){
                vec2 c = vec2(hash(vec2(float(i), 7.0)), hash(vec2(float(i), 13.0)));
                c.y -= fract(uTime * 0.05 + hash(vec2(float(i), 19.0)));
                float d = length((vUv - c) * vec2(1.0, 1.6));
                drops += smoothstep(0.02, 0.0, d) * 0.7;
              }
              vec3 col = sky + vec3(0.42) * (rain + drops);
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[0.08, 2.8, 0.05]} />
        <meshStandardMaterial color="#1a0e07" />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[3.9, 0.08, 0.05]} />
        <meshStandardMaterial color="#1a0e07" />
      </mesh>
    </group>
  )
}

export default function Ritual({ propsRef }) {
  const groupRef = useRef()
  const lampRef = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime
    const slot = propsRef.current.t
    const k = slotPresence(slot)
    if (lampRef.current) {
      lampRef.current.intensity = 1.8 + Math.sin(t * 0.3) * 0.15 + Math.max(0, slot) * 0.4
    }
    if (groupRef.current) {
      // Push right; the text sits on the left of the section.
      groupRef.current.position.x = 1.6
      groupRef.current.position.y = slot * 0.12
      groupRef.current.scale.setScalar(0.75 * THREE.MathUtils.lerp(0.96, 1.02, k))
    }
  })
  return (
    <group ref={groupRef}>
      <pointLight ref={lampRef} position={[-2.4, 1.6, 1.6]} color="#ffae62" intensity={2.0} distance={14} decay={2} />
      <pointLight position={[3, 2, 1]} color="#a86a2c" intensity={1.4} distance={10} />
      <directionalLight position={[-4, 4, 3]} intensity={0.6} color="#ffd9a8" />
      <ambientLight intensity={0.2} color="#3a1f10" />

      <Window />
      <Desk />
      <Notebook />
      <Keyboard />
      <Camera />
      <Mug />
    </group>
  )
}
