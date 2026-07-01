import { useScroll, SECTION_COUNT } from '../ScrollContext.jsx'

const NAMES = [
  'Overture', 'Origin', 'The Bean', 'Fire',
  'Water', 'Aroma', 'Ritual', 'Stillness',
]

export default function BottomBar() {
  const { progress, section } = useScroll()
  const pct = Math.round(Math.min(100, Math.max(0, progress * 100)))
  const nextName = section < SECTION_COUNT - 1 ? NAMES[section + 1] : null
  return (
    <>
      <div className="progress" role="progressbar" aria-valuenow={pct}>
        <span className="icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g stroke="#3a1f13" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M4 12 L4 18 Q4 22 8 22 L16 22 Q20 22 20 18 L20 12 Z" fill="#e39a44" />
              <path d="M20 14 Q24 14 24 17 Q24 20 20 20" fill="#e39a44" />
              <path d="M9 6 Q7 3 9 1" />
              <path d="M13 6 Q11 3 13 1" />
              <path d="M17 6 Q15 3 17 1" />
            </g>
          </svg>
        </span>
        <div className="track"><div className="fill" style={{ width: `${pct}%` }} /></div>
        <div className="name">{NAMES[section]}</div>
      </div>

      {nextName ? (
        <div className="next-cue" aria-hidden="true">
          up next · {nextName}
          <span className="arrow">↓</span>
        </div>
      ) : null}
    </>
  )
}
