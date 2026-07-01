import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, AdaptiveEvents, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import Director from './Director.jsx'

export default function Stage() {
  return (
    <Canvas
      dpr={[1, Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
        outputColorSpace: SRGBColorSpace,
      }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor('#0a0604', 1)
        scene.fog = null
      }}
    >
      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
      <PerspectiveCamera makeDefault position={[0, 0, 4.5]} fov={40} near={0.05} far={120} />
      <Director />
      {/* Post: subtle only. No DoF, no chromatic aberration — those were
          washing the whole canvas into an amber blur. Keep a soft bloom
          for highlights, a discreet vignette, and a hair of film grain. */}
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom
          intensity={0.55}
          luminanceThreshold={0.72}
          luminanceSmoothing={0.3}
          mipmapBlur
          radius={0.6}
        />
        <Vignette eskil={false} offset={0.28} darkness={0.7} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} />
      </EffectComposer>
    </Canvas>
  )
}
