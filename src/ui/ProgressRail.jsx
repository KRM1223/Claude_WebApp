import { useScroll, SECTION_COUNT } from '../ScrollContext.jsx'

export default function ProgressRail() {
  const { progress, section } = useScroll()
  return (
    <>
      <div className="progress-rail">
        <div className="progress-fill" style={{ height: `${progress * 100}%` }} />
      </div>
      <div className="chapter-list">
        {Array.from({ length: SECTION_COUNT }).map((_, i) => (
          <div
            key={i}
            className={`chapter-tick ${i === section ? 'active' : ''}`}
          />
        ))}
      </div>
    </>
  )
}
