import { motion } from 'framer-motion'
import { useScroll } from '../ScrollContext.jsx'
import { CHAPTERS, ROMAN } from './ChapterMeta.js'

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.11, delayChildren: 0.18 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.15, ease: [0.22, 1, 0.36, 1] },
  },
}

function Active({ index, align, children, backnum }) {
  const { section } = useScroll()
  const visible = section === index
  const alignClass =
    align === 'right' ? 'align-right' : align === 'center' ? 'align-center' : 'align-left'
  return (
    <section className={`section ${alignClass}`}>
      {backnum ? <div className="backnum" aria-hidden="true">{backnum}</div> : null}
      <motion.div
        className="inner"
        variants={container}
        initial="hidden"
        animate={visible ? 'visible' : 'hidden'}
        style={{ pointerEvents: visible ? 'auto' : 'none' }}
      >
        {children}
      </motion.div>
    </section>
  )
}

function Tag({ index }) {
  const c = CHAPTERS[index]
  return (
    <motion.div variants={fadeUp} className="chapter-tag">
      <span className="dot" />
      <span>{c.label} · {ROMAN[index]}</span>
    </motion.div>
  )
}

function Meta({ pairs }) {
  return (
    <motion.div variants={fadeUp} className="meta-line">
      {pairs.map(([k, v], i) => (
        <span key={k} style={{ display: 'inline-flex', gap: 12, alignItems: 'baseline' }}>
          {i > 0 ? <span className="sep" /> : null}
          <span className="k">{k}</span>
          <span className="v">{v}</span>
        </span>
      ))}
    </motion.div>
  )
}

export default function ScrollLayer() {
  return (
    <main className="scroll-layer">
      {/* I. Hero — center-aligned overture. */}
      <Active index={0} align="center" backnum={ROMAN[0]}>
        <Tag index={0} />
        <motion.h1 variants={fadeUp} className="display">
          A <em>slow</em> bloom.
        </motion.h1>
        <motion.p variants={fadeUp} className="lede" style={{ maxWidth: 520, margin: '24px auto 0' }}>
          A meditation on coffee in eight movements — from the cloud-line
          where it grows, to the quiet minute you spend with it in the
          morning.
        </motion.p>
        <Meta pairs={CHAPTERS[0].notes.meta} />
      </Active>

      {/* II. Origin — left-aligned, longer subtitle. */}
      <Active index={1} align="left" backnum={ROMAN[1]}>
        <Tag index={1} />
        <motion.h1 variants={fadeUp} className="display">
          Mountains<br />
          learn to <em>wait</em>.
        </motion.h1>
        <motion.p variants={fadeUp} className="lede">
          Twelve hundred metres up, the mist runs between the rows. Cherries
          ripen on their own clock — eight months, sometimes nine — and
          nothing about them can be hurried.
        </motion.p>
        <Meta pairs={CHAPTERS[1].notes.meta} />
      </Active>

      {/* III. Bean — right-aligned so it doesn't collide with the object on the left. */}
      <Active index={2} align="right" backnum={ROMAN[2]}>
        <Tag index={2} />
        <motion.h1 variants={fadeUp} className="display">
          Two halves,<br />
          one <span className="accent"><em>seam</em></span>.
        </motion.h1>
        <motion.p variants={fadeUp} className="lede">
          Under the parchment, a quiet geometry. The crease that splits the
          bean is the first thing a roaster reads — a line of intent before
          any heat is applied.
        </motion.p>
        <Meta pairs={CHAPTERS[2].notes.meta} />
      </Active>

      {/* IV. Fire — left. */}
      <Active index={3} align="left" backnum={ROMAN[3]}>
        <Tag index={3} />
        <motion.h1 variants={fadeUp} className="display">
          Then —<br />
          the <em>first crack</em>.
        </motion.h1>
        <motion.p variants={fadeUp} className="lede">
          Green softens to straw, then cinnamon, then the colour of old
          wood. Somewhere near 196 °C the beans speak: a sound like rain on
          a tin roof, and the room turns to caramel.
        </motion.p>
        <Meta pairs={CHAPTERS[3].notes.meta} />
      </Active>

      {/* V. Water — right. */}
      <Active index={4} align="right" backnum={ROMAN[4]}>
        <Tag index={4} />
        <motion.h1 variants={fadeUp} className="display">
          Pour,<br />
          and <em>pause</em>.
        </motion.h1>
        <motion.p variants={fadeUp} className="lede">
          A bloom. A breath. Thirty seconds of stillness while the grounds
          exhale. Then a thread of water, drawn in widening circles, never
          breaking the surface.
        </motion.p>
        <Meta pairs={CHAPTERS[4].notes.meta} />
      </Active>

      {/* VI. Aroma — center. */}
      <Active index={5} align="center" backnum={ROMAN[5]}>
        <Tag index={5} />
        <motion.h1 variants={fadeUp} className="display">
          What you taste,<br />
          you <em>smelled first</em>.
        </motion.h1>
        <motion.p variants={fadeUp} className="lede" style={{ margin: '24px auto 0' }}>
          Move your cursor through the air. Eight hundred aromatic
          compounds, rearranging themselves around your attention.
        </motion.p>
        <Meta pairs={CHAPTERS[5].notes.meta} />
      </Active>

      {/* VII. Ritual — left. */}
      <Active index={6} align="left" backnum={ROMAN[6]}>
        <Tag index={6} />
        <motion.h1 variants={fadeUp} className="display">
          The same<br />
          small <em>ceremony</em>.
        </motion.h1>
        <motion.p variants={fadeUp} className="lede">
          Notebook open to a fresh page. Keyboard cooling. Rain against the
          glass. The mug warms a circle into the wood, and the day has not
          yet begun.
        </motion.p>
        <Meta pairs={CHAPTERS[6].notes.meta} />
      </Active>

      {/* VIII. Stillness — center, the closing quote. */}
      <Active index={7} align="center" backnum={ROMAN[7]}>
        <Tag index={7} />
        <motion.blockquote variants={fadeUp} className="final-quote" style={{ marginTop: 30 }}>
          <span className="mark">“</span>Coffee is not a drink.<br />
          It’s a <em>moment</em>.<span className="mark">”</span>
        </motion.blockquote>
        <motion.div variants={fadeUp} className="final-signature">
          fin — slow bloom · vol. i
        </motion.div>
      </Active>

      {/* Tail so the last section fully settles. */}
      <div style={{ height: '15vh' }} />
    </main>
  )
}
