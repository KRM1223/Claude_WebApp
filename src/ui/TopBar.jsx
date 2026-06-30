import { useEffect, useState } from 'react'

function formatTime(d) {
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

export default function TopBar() {
  const [time, setTime] = useState(formatTime(new Date()))

  useEffect(() => {
    const id = setInterval(() => setTime(formatTime(new Date())), 15_000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="topbar">
      <div className="brand">
        <span className="dot" />
        <span className="brand-text">Slow Bloom</span>
      </div>
      <div className="time">{time} · a meditation</div>
    </header>
  )
}
