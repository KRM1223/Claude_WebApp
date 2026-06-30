import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { slotPresence } from '../util.js'
import { makePuffMaterial } from '../SoftPuff.jsx'

// A calm morning desk: notebook, mechanical keyboard, vintage camera, ceramic mug,
// a window with rain streaks. Procedural geometry only.

function Desk() {
  return (
    <group>
      {/* Desk top */}
      <mesh position={[0, -1.3, 0]} receiveShadow>
        <boxGeometry args={[14, 0.2, 5]} />
        <meshPhysicalMaterial color="#3a2412" roughness={0.65} metalness={0.05} clearcoat={0.2} envMapIntensity={1.0} />
      </mesh>
      {/* Wood grain darker stripe */}
      <mesh position={[0, -1.19, 0]}>
        <planeGeometry args={[14, 5]} />
        <shaderMaterial
          uniforms={{}}
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            varying vec2 vUv;
            void main(){
              float grain = sin(vUv.x * 220.0) * 0.5 + 0.5;
              float ring = sin(vUv.x * 18.0 + sin(vUv.y * 6.0) * 1.4) * 0.5 + 0.5;
              float v = mix(grain * 0.4, ring, 0.6);
              vec3 col = mix(vec3(0.22,0.13,0.07), vec3(0.36,0.22,0.12), v);
              gl_FragColor = vec4(col, 0.55);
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
    <group position={[-1.6, -0.9, 0.6]} rotation={[0, -0.2, 0]}>
      {/* Body */}
      <mesh>
        <cylinderGeometry args={[0.4, 0.34, 0.55, 48]} />
        <meshPhysicalMaterial color="#e8d8bc" roughness={0.45} metalness={0.0} clearcoat={0.6} sheen={0.5} sheenColor={'#c89b6c'} />
      </mesh>
      {/* Handle */}
      <mesh position={[0.45, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.045, 16, 32]} />
        <meshPhysicalMaterial color="#e8d8bc" roughness={0.45} clearcoat={0.6} />
      </mesh>
      {/* Coffee */}
      <mesh position={[0, 0.24, 0]}>
        <circleGeometry args={[0.36, 48]} />
        <meshStandardMaterial color="#1b0a04" emissive="#2a1208" emissiveIntensity={0.2} />
      </mesh>
      <MugSteam />
    </group>
  )
}

function MugSteam({ count = 14 }) {
  const ref = useRef()
  const data = useMemo(() => Array.from({ length: count }, () => ({
    seed: Math.random(),
    speed: 0.18 + Math.random() * 0.18,
    x: (Math.random() - 0.5) * 0.16,
    z: (Math.random() - 0.5) * 0.16,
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
      m.position.y = 0.3 + life * 1.6
      m.position.x = d.x + Math.sin(t * 0.6 + d.seed * 12) * 0.12 * life
      m.position.z = d.z + Math.cos(t * 0.7 + d.seed * 7) * 0.12 * life
      const s = 0.2 + life * 0.7
      m.scale.set(s, s, s)
      materials[i].uniforms.uOpacity.value = Math.sin(life * Math.PI) * 0.4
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
    <group position={[0.4, -1.18, 0.3]} rotation={[0, 0.12, 0]}>
      {/* Cover */}
      <mesh>
        <boxGeometry args={[1.4, 0.04, 1.0]} />
        <meshStandardMaterial color="#1f120a" roughness={0.7} />
      </mesh>
      {/* Pages */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[1.32, 0.04, 0.94]} />
        <meshStandardMaterial color="#efe1c0" roughness={0.8} />
      </mesh>
      {/* Ink line */}
      <mesh position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.0, 0.7]} />
        <shaderMaterial
          transparent
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            varying vec2 vUv;
            void main(){
              float line = 0.0;
              for (int i=0; i<5; i++) {
                float y = float(i) * 0.18 + 0.1;
                line += smoothstep(0.005, 0.0, abs(vUv.y - y));
              }
              gl_FragColor = vec4(0.2,0.13,0.07, line * 0.4);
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
    const cols = 12
    const rows = 4
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        arr.push([(c - (cols - 1) / 2) * 0.16, 0, (r - (rows - 1) / 2) * 0.16])
      }
    }
    return arr
  }, [])
  return (
    <group position={[2.2, -1.15, 0.4]} rotation={[0, -0.18, 0]}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[2.1, 0.18, 0.85]} />
        <meshPhysicalMaterial color="#1a0e07" roughness={0.5} metalness={0.4} clearcoat={0.6} />
      </mesh>
      {/* Key caps */}
      {keys.map(([x, y, z], i) => (
        <mesh key={i} position={[x, 0.11, z]}>
          <boxGeometry args={[0.13, 0.06, 0.13]} />
          <meshPhysicalMaterial color="#2a1810" roughness={0.45} metalness={0.2} clearcoat={0.3} />
        </mesh>
      ))}
    </group>
  )
}

function Camera() {
  return (
    <group position={[-3.6, -1.05, -0.2]} rotation={[0, 0.4, 0]}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[1.0, 0.55, 0.55]} />
        <meshPhysicalMaterial color="#1a0d06" roughness={0.7} metalness={0.2} />
      </mesh>
      {/* Leather */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[1.02, 0.34, 0.56]} />
        <meshStandardMaterial color="#0d0603" roughness={0.95} />
      </mesh>
      {/* Lens */}
      <mesh position={[0, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.24, 0.45, 32]} />
        <meshPhysicalMaterial color="#2a1810" roughness={0.4} metalness={0.4} />
      </mesh>
      {/* Lens glass */}
      <mesh position={[0, 0, 0.625]}>
        <circleGeometry args={[0.2, 32]} />
        <meshPhysicalMaterial color="#1a2228" roughness={0.05} metalness={0.9} clearcoat={1.0} envMapIntensity={1.4} />
      </mesh>
      {/* Top dial */}
      <mesh position={[0.3, 0.3, 0.0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.08, 24]} />
        <meshStandardMaterial color="#a8835a" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  )
}

function Window() {
  // A frame in the background with animated rain streaks.
  const matRef = useRef()
  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })
  return (
    <group position={[0, 1.8, -4]}>
      {/* Frame */}
      <mesh>
        <boxGeometry args={[7.2, 4.4, 0.15]} />
        <meshStandardMaterial color="#1a0e07" roughness={0.7} />
      </mesh>
      {/* Glass (animated rain) */}
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[6.6, 3.8]} />
        <shaderMaterial
          ref={matRef}
          transparent
          uniforms={{ uTime: { value: 0 } }}
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            uniform float uTime; varying vec2 vUv;
            float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            void main(){
              // Outside view: a faint amber/blue dusk
              vec3 sky = mix(vec3(0.06, 0.05, 0.07), vec3(0.35, 0.18, 0.08), smoothstep(0.0, 0.6, vUv.y));
              // Rain streaks: vertical lines that fall, randomized horizontally
              float rain = 0.0;
              for (int i = 0; i < 5; i++){
                float x = fract(vUv.x * (5.0 + float(i) * 2.3) + float(i) * 0.13);
                float speed = 0.6 + float(i) * 0.2;
                float y = fract(vUv.y * 4.0 - uTime * speed - hash(vec2(float(i), 1.0)));
                float streak = smoothstep(0.02, 0.0, abs(x - 0.5));
                streak *= smoothstep(0.0, 0.06, y) * smoothstep(0.0, 0.06, 1.0 - y);
                rain += streak * 0.5;
              }
              // Random droplets clinging to the glass
              float drops = 0.0;
              for (int i = 0; i < 24; i++){
                vec2 c = vec2(hash(vec2(float(i), 7.0)), hash(vec2(float(i), 13.0)));
                c.y -= fract(uTime * 0.04 + hash(vec2(float(i), 19.0)));
                float d = length((vUv - c) * vec2(1.0, 1.6));
                drops += smoothstep(0.02, 0.0, d) * 0.6;
              }
              vec3 col = sky + vec3(0.4) * (rain + drops);
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>
      {/* Window crossbars */}
      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[0.08, 4.0, 0.05]} />
        <meshStandardMaterial color="#1a0e07" />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <boxGeometry args={[6.8, 0.08, 0.05]} />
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
    // Slow ambient lighting transition based on scroll
    if (lampRef.current) {
      lampRef.current.intensity = 1.6 + Math.sin(t * 0.3) * 0.2 + Math.max(0, slot) * 0.6
    }
    if (groupRef.current) {
      groupRef.current.position.y = slot * 0.4
      groupRef.current.rotation.x = slot * 0.05
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.95, 1.05, k))
    }
  })
  return (
    <group ref={groupRef}>
      {/* Lamp warm light */}
      <pointLight ref={lampRef} position={[-3, 1.5, 1.5]} color="#ffae62" intensity={1.8} distance={14} decay={2} />
      <pointLight position={[3, 2, 1]} color="#a86a2c" intensity={1.2} distance={10} />
      <ambientLight intensity={0.18} color="#3a1f10" />

      <Window />
      <Desk />
      <Notebook />
      <Keyboard />
      <Camera />
      <Mug />
    </group>
  )
}
