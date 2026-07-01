import { useScroll } from '../ScrollContext.jsx'
import { CHAPTERS, ROMAN } from './ChapterMeta.js'

export default function Rail() {
  const { section } = useScroll()
  return (
    <nav className="rail" aria-label="chapters">
      <div className="r-head">
        <span>Contents</span>
      </div>
      {CHAPTERS.map((c, i) => {
        const state = i < section ? 'done' : i === section ? 'active' : ''
        return (
          <div key={c.key} className={`rail-item ${state}`}>
            <span className="num">{ROMAN[i]}</span>
            <span className="label">{c.name}</span>
          </div>
        )
      })}
    </nav>
  )
}
