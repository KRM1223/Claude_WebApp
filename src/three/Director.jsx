import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useScrollRef } from '../ScrollContext.jsx'

import Hero from './scenes/Hero.jsx'
import Origin from './scenes/Origin.jsx'
import Bean from './scenes/Bean.jsx'
import Roasting from './scenes/Roasting.jsx'
import Brewing from './scenes/Brewing.jsx'
import Aroma from './scenes/Aroma.jsx'
import Ritual from './scenes/Ritual.jsx'
import Final from './scenes/Final.jsx'
import GlobalEnv from './GlobalEnv.jsx'

// Each scene occupies one "slot" along Y. The camera moves between slots
// as the user scrolls, giving us continuous parallax depth.
const SLOT_HEIGHT = 30

const SCENES = [Hero, Origin, Bean, Roasting, Brewing, Aroma, Ritual, Final]

// Dwell easing: hold the camera at the current slot for the first ~55% of
// the scroll section, then smoothly transition into the next slot during
// the back half. This matches how the section text fades in / lingers /
// fades out, so the active scene is always centred when the text is.
function dwellEase(t) {
  const x = Math.min(1, Math.max(0, (t - 0.5) / 0.4))
  return x * x * (3 - 2 * x)
}

export default function Director() {
  const scrollRef = useScrollRef()
  const { camera, size } = useThree()
  const mouse = useRef(new THREE.Vector2(0, 0))
  const targetMouse = useRef(new THREE.Vector2(0, 0))
  const groupRef = useRef()

  // Mouse parallax
  useMemo(() => {
    if (typeof window === 'undefined') return
    const onMove = (e) => {
      targetMouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      targetMouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const tmp = useMemo(() => new THREE.Vector3(), [])
  const lookTmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, dt) => {
    const raw = scrollRef.current.raw // 0..(N-1)
    const total = SCENES.length

    // Smooth scroll progress with a tiny lerp for added silk.
    const t = THREE.MathUtils.clamp(raw, 0, total - 0.0001)

    // Easing per segment makes the camera linger on each scene.
    const sIndex = Math.floor(t)
    const sFrac = t - sIndex
    const easedFrac = dwellEase(sFrac)
    const easedT = sIndex + easedFrac

    // Camera path: a slow descent down through stacked scenes,
    // with a gentle horizontal drift sine-bound to the scroll.
    const camY = -easedT * SLOT_HEIGHT
    const camZ = 4.5 + Math.sin(easedT * 0.5) * 0.25
    const camX = Math.sin(easedT * 0.25) * 0.2

    // Mouse parallax (eased toward target each frame).
    mouse.current.x += (targetMouse.current.x - mouse.current.x) * Math.min(1, dt * 3)
    mouse.current.y += (targetMouse.current.y - mouse.current.y) * Math.min(1, dt * 3)

    camera.position.x = camX + mouse.current.x * 0.18
    camera.position.y = camY + mouse.current.y * 0.12
    camera.position.z = camZ

    // Always look at the current section's centre, slightly biased by mouse.
    lookTmp.set(mouse.current.x * 0.4, camY + mouse.current.y * 0.2, 0)
    camera.lookAt(lookTmp)

    // Aspect-aware FOV: tighter on narrow screens to keep framing.
    const targetFov = size.width < 720 ? 50 : 40
    if (Math.abs(camera.fov - targetFov) > 0.01) {
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 4)
      camera.updateProjectionMatrix()
    }
  })

  return (
    <group ref={groupRef}>
      <GlobalEnv />

      {SCENES.map((Scene, i) => (
        <SlotMount
          key={i}
          index={i}
          total={SCENES.length}
          slotHeight={SLOT_HEIGHT}
          scrollRef={scrollRef}
          mouseRef={mouse}
          Component={Scene}
        />
      ))}
    </group>
  )
}

// Wraps a scene in a group at its slot, computes a -1..1 local t, and
// only renders / animates scenes within a window for perf.
//
// Scenes sit at world Y = -index * slotHeight, the camera lingers there
// for most of each scroll section (see dwellEase), then transitions to
// the next slot during the back half — so the active scene is centred
// when its text is on screen.
function SlotMount({ index, total, slotHeight, scrollRef, mouseRef, Component }) {
  const ref = useRef()
  const propsRef = useRef({ t: 0, active: false, mouse: mouseRef.current })

  useFrame(() => {
    const raw = scrollRef.current.raw
    const localT = raw - index // 0 at section start (scene centred), 1 at section end
    propsRef.current.t = localT
    propsRef.current.active = localT > -0.4 && localT < 1.2
    // Cull out-of-range slots for perf.
    const visible = localT > -0.6 && localT < 1.4
    if (ref.current) ref.current.visible = visible
  })

  return (
    <group ref={ref} position={[0, -index * slotHeight, 0]}>
      <Component slotIndex={index} totalSlots={total} propsRef={propsRef} mouseRef={mouseRef} />
    </group>
  )
}
