import { Suspense, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ScrollProvider, useScroll, SECTION_COUNT } from './ScrollContext.jsx'
import Stage from './three/Stage.jsx'
import ScrollLayer from './ui/ScrollLayer.jsx'
import TopBar from './ui/TopBar.jsx'
import ProgressRail from './ui/ProgressRail.jsx'
import Loader from './ui/Loader.jsx'

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Give fonts a beat to settle.
    const t = setTimeout(() => setReady(true), 900)
    return () => clearTimeout(t)
  }, [])

  return (
    <ScrollProvider>
      <AnimatePresence>{!ready && <Loader key="loader" />}</AnimatePresence>

      <div className="canvas-stage">
        <Suspense fallback={null}>
          <Stage />
        </Suspense>
      </div>

      <div className="vignette" />
      <div className="grain" />

      <TopBar />
      <ProgressRail />

      <ScrollLayer />
    </ScrollProvider>
  )
}
