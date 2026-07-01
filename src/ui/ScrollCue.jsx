import { useScroll, SECTION_COUNT } from '../ScrollContext.jsx'

export default function ScrollCue() {
  const { progress, section } = useScroll()
  const pct = Math.min(100, Math.max(0, progress * 100))
  return (
    <div className="scroll-cue" aria-hidden="true">
      <div className="track">
        <div className="fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="count">
        <span>{String(section + 1).padStart(2, '0')}</span>
        <span className="of">/</span>
        <span>{String(SECTION_COUNT).padStart(2, '0')}</span>
      </div>
      <span>scroll on</span>
    </div>
  )
}
