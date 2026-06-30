import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, AdaptiveEvents, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom, DepthOfField, Vignette, ChromaticAberration } from '@react-three/postprocessing'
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
        toneMappingExposure: 1.05,
        outputColorSpace: SRGBColorSpace,
      }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor('#080503', 1)
        // Fog gives every scene the same warm haze; individual scenes can override.
        scene.fog = null
      }}
    >
      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
      <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={42} near={0.05} far={120} />
      <Director />
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom
          intensity={0.95}
          luminanceThreshold={0.32}
          luminanceSmoothing={0.85}
          mipmapBlur
          radius={0.85}
        />
        <DepthOfField
          focusDistance={0.025}
          focalLength={0.08}
          bokehScale={1.4}
          height={420}
        />
        <ChromaticAberration
          offset={[0.0005, 0.0008]}
          blendFunction={BlendFunction.NORMAL}
        />
        <Vignette eskil={false} offset={0.2} darkness={0.85} />
      </EffectComposer>
    </Canvas>
  )
}
