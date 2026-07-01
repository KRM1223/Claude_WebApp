import { useScroll, SECTION_COUNT } from '../ScrollContext.jsx'

export default function TopBar() {
  const { section } = useScroll()
  return (
    <div className="top">
      <a className="brand" href="#top">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="13" cy="13" r="12" fill="#e39a44" />
          <path d="M13 5 Q9 13 13 21 Q17 13 13 5 Z" fill="#3a1f13" />
        </svg>
        Slow Bloom
        <small>vol. i</small>
      </a>
      <nav className="rail-top" aria-label="chapters">
        {Array.from({ length: SECTION_COUNT }).map((_, i) => (
          <span
            key={i}
            className={`dot ${i === section ? 'active' : i < section ? 'done' : ''}`}
            aria-label={`chapter ${i + 1}`}
          />
        ))}
      </nav>
    </div>
  )
}
