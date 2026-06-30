import { motion } from 'framer-motion'
import { useScroll } from '../ScrollContext.jsx'

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1] },
  },
}

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15, delayChildren: 0.15 },
  },
}

function Active({ index, children, side = 'left' }) {
  const { section } = useScroll()
  const visible = section === index
  return (
    <motion.div
      className="inner"
      variants={stagger}
      initial="hidden"
      animate={visible ? 'visible' : 'hidden'}
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
    >
      {children}
    </motion.div>
  )
}

const sections = [
  // 0 — Hero
  {
    align: 'center',
    chapter: 'I — Suspension',
    eyebrow: 'a moment, suspended',
    title: (
      <>
        Slow
        <br />
        <em>Bloom</em>
      </>
    ),
    body: 'A meditation in eight movements. Begin by letting yourself fall.',
    cue: true,
  },
  // 1 — Origin
  {
    align: 'left',
    chapter: 'II — Origin',
    eyebrow: 'somewhere above the cloud line',
    title: (
      <>
        Mountains
        <br />
        learn to <em>wait</em>
      </>
    ),
    body: 'Twelve hundred metres up, mist runs between the rows. Cherries ripen on their own clock — eight months, sometimes nine — and nothing about them can be hurried.',
  },
  // 2 — Bean
  {
    align: 'right',
    chapter: 'III — The Bean',
    eyebrow: 'a small architecture',
    title: (
      <>
        Two halves,
        <br />
        one <em>seam</em>
      </>
    ),
    body: 'Under the parchment, a quiet geometry. The crease that splits the bean is the first thing the roaster reads — a line of intent before any heat is applied.',
  },
  // 3 — Roasting
  {
    align: 'left',
    chapter: 'IV — Fire',
    eyebrow: 'the drum, the colour, the crack',
    title: (
      <>
        Then —
        <br />
        the <em>first crack</em>
      </>
    ),
    body: 'Green softens to straw, then cinnamon, then the colour of old wood. Somewhere near two hundred degrees the beans speak: a sound like rain on a tin roof, and the room turns to caramel.',
  },
  // 4 — Brewing
  {
    align: 'right',
    chapter: 'V — Water',
    eyebrow: 'a slow conversation',
    title: (
      <>
        Pour, and
        <br />
        <em>pause</em>
      </>
    ),
    body: 'A bloom. A breath. Thirty seconds of stillness while the grounds exhale. Then a thread of water, drawn in widening circles, never breaking the surface.',
  },
  // 5 — Aroma
  {
    align: 'center',
    chapter: 'VI — Aroma',
    eyebrow: 'before the first sip',
    title: (
      <>
        What you taste,
        <br />
        you <em>smelled first</em>
      </>
    ),
    body: 'Move your cursor through the air. Eight hundred aromatic compounds, rearranging themselves around your attention.',
  },
  // 6 — Ritual
  {
    align: 'left',
    chapter: 'VII — Ritual',
    eyebrow: 'a quiet desk, a known morning',
    title: (
      <>
        The same
        <br />
        small <em>ceremony</em>
      </>
    ),
    body: 'Notebook open to a fresh page. Keyboard cooling. Rain against the glass. The mug warms a circle into the wood, and the day has not yet begun.',
  },
  // 7 — Final
  {
    align: 'center',
    chapter: 'VIII — Stillness',
    eyebrow: 'end of the journey',
    final: true,
  },
]

export default function ScrollLayer() {
  return (
    <main className="scroll-layer">
      {sections.map((s, i) => (
        <section
          key={i}
          className={`section ${i === 0 ? 'tall' : ''} section-${s.align}`}
        >
          <div className="chapter-num">{s.chapter}</div>
          {s.final ? (
            <Active index={i} side={s.align}>
              <div className="epilogue">
                <motion.div variants={fadeUp} className="eyebrow center" style={{ display: 'inline-flex', justifyContent: 'center' }}>
                  {s.eyebrow}
                </motion.div>
                <motion.p variants={fadeUp} className="final-quote" style={{ marginTop: 28 }}>
                  <span className="mark">“</span>Coffee is not a drink.<br />
                  It’s a <em>moment</em>.<span className="mark">”</span>
                </motion.p>
                <motion.div variants={fadeUp} className="signature">
                  fin — slow bloom
                </motion.div>
              </div>
            </Active>
          ) : (
            <Active index={i} side={s.align}>
              <motion.div variants={fadeUp} className="eyebrow">
                {s.eyebrow}
              </motion.div>
              <motion.h1 variants={fadeUp} className="display">
                {s.title}
              </motion.h1>
              {s.body && (
                <motion.p variants={fadeUp} className={`lede ${s.align === 'center' ? 'center' : ''}`}>
                  {s.body}
                </motion.p>
              )}
              {s.cue && (
                <motion.div
                  variants={fadeUp}
                  className="scroll-cue"
                  style={{ position: 'static', transform: 'none', marginTop: 64 }}
                >
                  <span>scroll to begin</span>
                  <span className="line" />
                </motion.div>
              )}
            </Active>
          )}
        </section>
      ))}
      {/* A short tail so the last section settles into view fully. */}
      <div style={{ height: '20vh' }} />
    </main>
  )
}
