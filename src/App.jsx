import { Suspense, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ScrollProvider } from './ScrollContext.jsx'
import TopBar from './ui/TopBar.jsx'
import BottomBar from './ui/BottomBar.jsx'
import Cursor from './ui/Cursor.jsx'
import Loader from './ui/Loader.jsx'
import Hero from './scenes/Hero.jsx'
import Farm from './scenes/Farm.jsx'
import Bean from './scenes/Bean.jsx'
import Roaster from './scenes/Roaster.jsx'
import Brew from './scenes/Brew.jsx'
import Aroma from './scenes/Aroma.jsx'
import Cozy from './scenes/Cozy.jsx'
import Farewell from './scenes/Farewell.jsx'

export default function App() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 900)
    return () => clearTimeout(t)
  }, [])

  return (
    <ScrollProvider>
      <AnimatePresence>{!ready && <Loader key="loader" />}</AnimatePresence>

      <TopBar />

      <main className="scroll" id="top">
        <Suspense fallback={null}>
          <Hero />
          <Farm />
          <Bean />
          <Roaster />
          <Brew />
          <Aroma />
          <Cozy />
          <Farewell />
        </Suspense>
      </main>

      <BottomBar />
      <div className="paper" aria-hidden="true" />
      <Cursor />
    </ScrollProvider>
  )
}
