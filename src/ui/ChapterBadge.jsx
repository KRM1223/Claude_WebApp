import { AnimatePresence, motion } from 'framer-motion'
import { useScroll } from '../ScrollContext.jsx'
import { CHAPTERS, ROMAN } from './ChapterMeta.js'

export default function ChapterBadge() {
  const { section } = useScroll()
  const c = CHAPTERS[section]
  if (!c) return null
  return (
    <div className="chap-badge" aria-hidden="true">
      <AnimatePresence mode="wait">
        <motion.div
          key={c.key}
          className="roman"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {ROMAN[section]}
        </motion.div>
      </AnimatePresence>
      <div className="name">
        <span className="k">Chapter · {c.label.toLowerCase()}</span>
        <AnimatePresence mode="wait">
          <motion.span
            className="v"
            key={c.key + '-name'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {c.name}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  )
}
