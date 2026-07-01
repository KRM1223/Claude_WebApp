import { useEffect, useState } from 'react'

function formatTime(d) {
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

export default function Status() {
  const [time, setTime] = useState(formatTime(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(formatTime(new Date())), 15_000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="status">
      <span className="dot" />
      <span>now brewing</span>
      <span className="time">{time}</span>
    </div>
  )
}
