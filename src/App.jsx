import { Suspense, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ScrollProvider } from './ScrollContext.jsx'
import Stage from './three/Stage.jsx'
import ScrollLayer from './ui/ScrollLayer.jsx'
import Brand from './ui/Brand.jsx'
import Status from './ui/Status.jsx'
import Rail from './ui/Rail.jsx'
import Notes from './ui/Notes.jsx'
import ChapterBadge from './ui/ChapterBadge.jsx'
import ScrollCue from './ui/ScrollCue.jsx'
import Cursor from './ui/Cursor.jsx'
import Loader from './ui/Loader.jsx'

export default function App() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1100)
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
      <div className="frame-ticks"><span /></div>

      <Brand />
      <Status />
      <Rail />
      <Notes />
      <ChapterBadge />
      <ScrollCue />

      <ScrollLayer />

      <Cursor />
    </ScrollProvider>
  )
}
