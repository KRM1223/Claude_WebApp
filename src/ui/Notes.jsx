import { AnimatePresence, motion } from 'framer-motion'
import { useScroll } from '../ScrollContext.jsx'
import { CHAPTERS, ROMAN } from './ChapterMeta.js'

export default function Notes() {
  const { section } = useScroll()
  const c = CHAPTERS[section]
  if (!c) return null
  return (
    <aside className="notes" aria-label="field notes">
      <AnimatePresence mode="wait">
        <motion.div
          key={c.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="n-head">
            <span>Field notes</span>
            <span className="n-idx">{ROMAN[section]}</span>
          </div>
          <div className="n-title">{c.notes.title}</div>
          <div className="n-tags">
            {c.notes.tags.map((t) => (
              <span className="n-tag" key={t}>
                {t}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </aside>
  )
}
