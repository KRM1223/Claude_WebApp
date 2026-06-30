import { createContext, useContext, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'

const ScrollContext = createContext({ progress: 0, sectionProgress: 0, section: 0 })

export const SECTION_COUNT = 8

export function ScrollProvider({ children }) {
  const [progress, setProgress] = useState(0)
  const [section, setSection] = useState(0)
  const [sectionProgress, setSectionProgress] = useState(0)
  // Mirror of scroll progress that components can read without re-rendering.
  const ref = useRef({ progress: 0, section: 0, sectionProgress: 0, raw: 0 })
  const lenisRef = useRef(null)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false,
      touchMultiplier: 1.2,
    })
    lenisRef.current = lenis

    let rafId = 0
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    let lastSection = -1
    function onScroll({ scroll, limit }) {
      const p = limit > 0 ? scroll / limit : 0
      const total = SECTION_COUNT
      const s = Math.min(total - 1, Math.floor(p * total))
      const sp = Math.min(1, Math.max(0, p * total - s))
      ref.current.progress = p
      ref.current.section = s
      ref.current.sectionProgress = sp
      ref.current.raw = p * total

      if (s !== lastSection) {
        lastSection = s
        setSection(s)
      }
      // throttle React state updates to ~30Hz for the progress display
      setProgress(p)
      setSectionProgress(sp)
    }
    lenis.on('scroll', onScroll)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return (
    <ScrollContext.Provider value={{ progress, sectionProgress, section, ref }}>
      {children}
    </ScrollContext.Provider>
  )
}

export function useScroll() {
  return useContext(ScrollContext)
}

// Hook returning a mutable ref so animation frames can read latest scroll without re-render.
export function useScrollRef() {
  return useContext(ScrollContext).ref
}
