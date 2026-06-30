import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { makePuffMaterial } from '../SoftPuff.jsx'

// Misty mountain coffee farms. Layered ridges drift past at different speeds.

const ridgeVertex = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying float vHeight;
  varying vec2 vUv;
  // Simple sine-based pseudo-noise — cheap and stable.
  float ridge(float x, float seed) {
    return
      sin(x * 0.9 + seed) * 0.5 +
      sin(x * 2.1 + seed * 1.7) * 0.25 +
      sin(x * 4.3 + seed * 0.3) * 0.12 +
      sin(x * 9.0 + seed * 2.0) * 0.05;
  }
  void main() {
    vUv = uv;
    vec3 p = position;
    float h = ridge(p.x + uTime * 0.02, 12.3);
    p.y += h * uAmp;
    vHeight = p.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const ridgeFragment = /* glsl */ `
  precision mediump float;
  uniform vec3 uColor;
  uniform vec3 uMistColor;
  uniform float uMist;
  varying float vHeight;
  varying vec2 vUv;
  void main() {
    // Vertical mist gradient
    float mist = smoothstep(-1.5, 1.5, vHeight);
    vec3 col = mix(uColor * 0.55, uColor, mist);
    col = mix(uMistColor, col, 1.0 - uMist);
    gl_FragColor = vec4(col, 1.0);
  }
`

function Ridge({ z, color, amp, mist, mistColor, scale = [40, 6, 1], position = [0, 0, 0] }) {
  const matRef = useRef()
  const geom = useMemo(() => new THREE.PlaneGeometry(scale[0], scale[1], 240, 1), [scale[0], scale[1]])
  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })
  return (
    <mesh position={[position[0], position[1], z]} renderOrder={-z}>
      <primitive object={geom} attach="geometry" />
      <shaderMaterial
        ref={matRef}
        vertexShader={ridgeVertex}
        fragmentShader={ridgeFragment}
        uniforms={{
          uTime: { value: 0 },
          uAmp: { value: amp },
          uColor: { value: new THREE.Color(color) },
          uMistColor: { value: new THREE.Color(mistColor) },
          uMist: { value: mist },
        }}
      />
    </mesh>
  )
}

function Cloud({ position, scale, speed, opacity }) {
  const ref = useRef()
  const material = useMemo(
    () => makePuffMaterial({ color: '#f4d9b4', opacity, softness: 3.5 }),
    [opacity],
  )
  useFrame((state, dt) => {
    if (!ref.current) return
    ref.current.position.x += dt * speed
    if (ref.current.position.x > 25) ref.current.position.x = -25
  })
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <planeGeometry args={[6, 2.2]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}

export default function Origin({ propsRef }) {
  const groupRef = useRef()
  useFrame((state) => {
    const t = propsRef.current.t
    // Slight parallax tilt with t
    if (groupRef.current) {
      groupRef.current.rotation.z = t * 0.02
      groupRef.current.position.y = -t * 0.8
    }
  })

  const ridges = [
    { z: -1, color: '#2a1a10', amp: 0.6, mist: 0.0 },
    { z: -3, color: '#3a2412', amp: 1.0, mist: 0.15 },
    { z: -6, color: '#4a2e18', amp: 1.6, mist: 0.35 },
    { z: -10, color: '#6a3f20', amp: 2.2, mist: 0.55 },
    { z: -15, color: '#8a5a32', amp: 3.0, mist: 0.78 },
  ]

  return (
    <group ref={groupRef}>
      {/* Warm sky gradient backdrop */}
      <mesh position={[0, 4, -20]}>
        <planeGeometry args={[80, 30]} />
        <shaderMaterial
          uniforms={{
            uTop: { value: new THREE.Color('#ffb877') },
            uBottom: { value: new THREE.Color('#3a1a0a') },
          }}
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
          fragmentShader={`
            uniform vec3 uTop; uniform vec3 uBottom; varying vec2 vUv;
            void main(){
              vec3 c = mix(uBottom, uTop, smoothstep(0.0, 1.0, vUv.y));
              gl_FragColor = vec4(c, 1.0);
            }
          `}
        />
      </mesh>

      {/* Sun disc behind ridges */}
      <mesh position={[2, 1.2, -19]}>
        <circleGeometry args={[1.8, 64]} />
        <meshBasicMaterial color="#ffd09a" transparent opacity={0.95} />
      </mesh>
      <mesh position={[2, 1.2, -18.5]}>
        <circleGeometry args={[3.2, 64]} />
        <meshBasicMaterial color="#ffae62" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {ridges.map((r, i) => (
        <Ridge
          key={i}
          z={r.z}
          color={r.color}
          amp={r.amp}
          mist={r.mist}
          mistColor="#dca97a"
          scale={[60, 7, 1]}
          position={[0, -3 + i * 0.05, 0]}
        />
      ))}

      {/* Clouds at varying depths */}
      <Cloud position={[-6, 2.4, -7]} scale={[1.4, 0.8, 1]} speed={0.06} opacity={0.35} />
      <Cloud position={[2, 3.1, -9]} scale={[2.0, 0.9, 1]} speed={0.04} opacity={0.28} />
      <Cloud position={[8, 1.9, -5]} scale={[1.2, 0.6, 1]} speed={0.08} opacity={0.4} />
      <Cloud position={[-10, 0.8, -3.5]} scale={[1.6, 0.7, 1]} speed={0.1} opacity={0.45} />

      {/* Foreground trees — small swaying silhouettes */}
      <ForegroundTrees />

      {/* Warm key light */}
      <directionalLight position={[6, 4, 6]} color="#ffb47a" intensity={1.2} />
      <ambientLight intensity={0.25} color="#7a3a18" />
    </group>
  )
}

function ForegroundTrees() {
  const trees = useMemo(() => {
    const arr = []
    for (let i = 0; i < 14; i++) {
      arr.push({
        x: -10 + i * 1.5 + (Math.random() - 0.5) * 0.4,
        y: -2.4,
        scale: 0.5 + Math.random() * 0.4,
        seed: Math.random() * 6.28,
      })
    }
    return arr
  }, [])
  const groupRef = useRef()
  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    groupRef.current.children.forEach((c, i) => {
      c.rotation.z = Math.sin(t * 0.6 + trees[i].seed) * 0.04
    })
  })
  return (
    <group ref={groupRef} position={[0, 0, 0.6]}>
      {trees.map((tr, i) => (
        <mesh key={i} position={[tr.x, tr.y, 0]} scale={[tr.scale, tr.scale, 1]}>
          <coneGeometry args={[0.32, 1.4, 6]} />
          <meshBasicMaterial color="#1a0c05" />
        </mesh>
      ))}
    </group>
  )
}
