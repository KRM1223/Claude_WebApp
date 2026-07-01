import { useEffect, useRef } from 'react'

export default function Cursor() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const pos = { x: target.x, y: target.y }
    let visible = false
    let raf = 0

    const onMove = (e) => {
      target.x = e.clientX
      target.y = e.clientY
      if (!visible) {
        visible = true
        el.classList.remove('hidden')
      }
    }
    const onLeave = () => {
      visible = false
      el.classList.add('hidden')
    }
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.22
      pos.y += (target.y - pos.y) * 0.22
      el.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`
      raf = requestAnimationFrame(tick)
    }
    el.classList.add('hidden')
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return <div className="cursor" ref={ref} aria-hidden="true" />
}
