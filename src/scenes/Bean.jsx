import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import BeanBuddy from '../character/BeanBuddy.jsx'
import { useSceneScroll } from './useParallax.js'

// A single giant coffee bean at centre, slowly rotating & scale-pulsing
// with scroll. Anatomy labels fade in as the user reads.

function BigBean({ opened = 0 }) {
  return (
    <g transform="translate(500 460)">
      {/* rear whole bean shadow disc */}
      <ellipse cx="0" cy="200" rx="220" ry="18" fill="#3a1f13" opacity="0.12" />

      {/* Left half — whole bean shape (dark exterior) */}
      <g transform="translate(-140 0)">
        <ellipse cx="0" cy="0" rx="150" ry="200" fill="#6b3b1e" stroke="#3a1f13" strokeWidth="4" />
        {/* crease */}
        <path d="M0 -180 Q-12 0 0 180" stroke="#2a1a0f" strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* highlight */}
        <path d="M-70 -140 Q-100 0 -70 140" stroke="#e39a44" strokeWidth="4" fill="none" opacity="0.35" />
      </g>

      {/* Right half — cross-section (endosperm colour) */}
      <g transform="translate(140 0)">
        <ellipse cx="0" cy="0" rx="150" ry="200" fill="#e7b578" stroke="#3a1f13" strokeWidth="4" />
        {/* crease shading */}
        <path d="M0 -180 Q-12 0 0 180 Q12 0 0 -180 Z" fill="#8f5528" opacity="0.55" />
        {/* endosperm layers */}
        <path d="M0 -160 Q60 -60 40 60 Q60 140 0 160" fill="none" stroke="#8f5528" strokeWidth="3" opacity="0.55" />
        <path d="M0 -160 Q80 -80 60 40 Q70 140 0 160" fill="none" stroke="#8f5528" strokeWidth="3" opacity="0.35" />
        {/* silverskin outline */}
        <ellipse cx="0" cy="0" rx="140" ry="188" fill="none" stroke="#b78b5a" strokeWidth="2" opacity="0.6" />
      </g>
    </g>
  )
}

function Label({ x, y, dotX, dotY, title, sub, delay = 0, active }) {
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: active ? 1 : 0.15 }}
      transition={{ duration: 0.6, delay }}
    >
      <circle cx={dotX} cy={dotY} r="6" fill="#c9552a" stroke="#3a1f13" strokeWidth="2" />
      <line x1={dotX} y1={dotY} x2={x} y2={y} stroke="#3a1f13" strokeWidth="1.5" strokeDasharray="4 4" />
      <g transform={`translate(${x} ${y})`}>
        <rect x="-8" y="-26" width="180" height="46" rx="10" fill="#fffbf0" stroke="#3a1f13" strokeWidth="2" />
        <text x="4" y="-8" fontFamily="Cormorant Garamond, serif" fontSize="18" fontStyle="italic" fill="#3a1f13">
          {title}
        </text>
        <text x="4" y="12" fontFamily="Inter, sans-serif" fontSize="10" letterSpacing="2" fill="#7b3a18" textTransform="uppercase">
          {sub}
        </text>
      </g>
    </motion.g>
  )
}

export default function Bean() {
  const ref = useRef(null)
  const sy = useSceneScroll(ref)

  const beanRot = useTransform(sy, [0, 1], [-8, 12])
  const beanY = useTransform(sy, [0, 1], [40, -60])
  const label1 = useTransform(sy, [0.15, 0.35], [0, 1])
  const label2 = useTransform(sy, [0.28, 0.48], [0, 1])
  const label3 = useTransform(sy, [0.4, 0.6], [0, 1])
  const copyY = useTransform(sy, [0, 1], [40, -60])
  const budY = useTransform(sy, [0, 1], [-30, 40])

  return (
    <section ref={ref} className="scene bean right" id="bean">
      <div className="art" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {/* soft radial glow */}
          <defs>
            <radialGradient id="beanGlow" cx="0.5" cy="0.5" r="0.6">
              <stop offset="0" stopColor="#f6d59e" stopOpacity="1" />
              <stop offset="1" stopColor="#f6d59e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="dashLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#3a1f13" />
              <stop offset="1" stopColor="#3a1f13" />
            </linearGradient>
          </defs>
          <circle cx="500" cy="460" r="360" fill="url(#beanGlow)" />

          {/* Tiny bean buddies floating around */}
          <motion.g style={{ y: budY }}>
            <g style={{ animation: 'floatY 4.2s ease-in-out infinite' }}>
              <BeanBuddy x={220} y={180} scale={0.75} color="#5b8a3c" belly="#e7f0c2" smile={false} />
            </g>
            <g style={{ animation: 'floatY 5.6s ease-in-out infinite' }}>
              <BeanBuddy x={1300} y={230} scale={0.8} color="#a35022" />
            </g>
            <g style={{ animation: 'floatY 3.6s ease-in-out infinite' }}>
              <BeanBuddy x={310} y={640} scale={0.7} color="#6b3b1e" />
            </g>
          </motion.g>

          {/* The big bean. Bob it with y only — SVG rotate needs the origin
              baked into the transform attribute, not applied via CSS. */}
          <motion.g style={{ y: beanY }}>
            <BigBean />
          </motion.g>

          {/* Labels — pointing to bean parts. viewBox is 1600×900 sliced
              into 1440×900, so the safe visible range is x≈80…1520. */}
          <motion.g style={{ opacity: label1 }}>
            <Label x={120} y={210} dotX={340} dotY={310} title="Silverskin" sub="thin paper layer" active />
          </motion.g>
          <motion.g style={{ opacity: label2 }}>
            <Label x={100} y={460} dotX={380} dotY={460} title="Endosperm" sub="the flavour store" active />
          </motion.g>
          <motion.g style={{ opacity: label3 }}>
            <Label x={140} y={710} dotX={640} dotY={640} title="Centre crease" sub="the tell-tale seam" active />
          </motion.g>
        </svg>
      </div>

      <motion.div className="copy" style={{ y: copyY }}>
        <div className="plate">
          <span className="chapter-tag"><span className="num">iii</span> The Bean</span>
          <h1 className="display">
            Two halves,<br />one <span className="h">seam</span>.
          </h1>
          <p className="lede">
            Under the parchment there’s a quiet little architecture — a
            crease down the middle, a silverskin like tissue paper, and a
            store of flavour waiting to be woken up.
          </p>
          <div className="meta-row">
            <span className="m">moisture <span className="v">10.8 %</span></span>
            <span className="m">density <span className="v">724 g/L</span></span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
