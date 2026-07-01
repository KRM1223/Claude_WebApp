import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import Barista from '../character/Barista.jsx'
import { useSceneScroll } from './useParallax.js'

const NOTES = [
  { label: 'cocoa', color: '#8b5a35' },
  { label: 'bergamot', color: '#e39a44' },
  { label: 'dark honey', color: '#c78940' },
  { label: 'apricot', color: '#e26f39' },
  { label: 'toasted almond', color: '#a56b3f' },
  { label: 'brown sugar', color: '#b76a20' },
]

function Note({ x, y, note, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y})`} style={{ animation: `floatY 4s ease-in-out ${delay}s infinite` }}>
      <rect x="-56" y="-14" width="112" height="28" rx="14" fill="#fffbf0" stroke="#3a1f13" strokeWidth="2" />
      <circle cx="-40" cy="0" r="6" fill={note.color} stroke="#3a1f13" strokeWidth="1.6" />
      <text x="-28" y="4" fontFamily="Cormorant Garamond, serif" fontSize="15" fontStyle="italic" fill="#3a1f13">
        {note.label}
      </text>
    </g>
  )
}

function BigCup({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-140 0 L-120 190 Q-80 220 0 220 Q80 220 120 190 L140 0 Z"
        fill="#c9552a" stroke="#3a1f13" strokeWidth="3.5" strokeLinejoin="round"
      />
      <ellipse cx="0" cy="0" rx="150" ry="22" fill="#c9552a" stroke="#3a1f13" strokeWidth="3.5" />
      <ellipse cx="0" cy="0" rx="130" ry="12" fill="#3a1f13" />
      <ellipse cx="0" cy="-4" rx="120" ry="7" fill="#5a2210" />
      <ellipse cx="0" cy="-8" rx="80" ry="4" fill="#8b5a35" opacity="0.6" />
      {/* handle */}
      <path d="M140 30 Q210 60 190 130" fill="none" stroke="#3a1f13" strokeWidth="10" strokeLinecap="round" />
    </g>
  )
}

export default function Aroma() {
  const ref = useRef(null)
  const sy = useSceneScroll(ref)

  const wave1 = useTransform(sy, [0, 1], [1, 1.6])
  const wave2 = useTransform(sy, [0, 1], [1, 1.9])
  const wave3 = useTransform(sy, [0, 1], [1, 2.3])
  const noteY = useTransform(sy, [0, 1], [40, -160])
  const noteY2 = useTransform(sy, [0, 1], [80, -120])
  const bY = useTransform(sy, [0, 1], [20, -20])
  const copyY = useTransform(sy, [0, 1], [40, -60])

  return (
    <section ref={ref} className="scene aroma center" id="aroma">
      <div className="art" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {/* Radiating waves from cup */}
          <motion.g style={{ scale: wave1, originX: 1180, originY: 500 }}>
            <ellipse cx="1180" cy="500" rx="220" ry="80" fill="none" stroke="#c9552a" strokeWidth="2.5" opacity="0.35" />
          </motion.g>
          <motion.g style={{ scale: wave2, originX: 1180, originY: 500 }}>
            <ellipse cx="1180" cy="500" rx="220" ry="80" fill="none" stroke="#c9552a" strokeWidth="2" opacity="0.24" />
          </motion.g>
          <motion.g style={{ scale: wave3, originX: 1180, originY: 500 }}>
            <ellipse cx="1180" cy="500" rx="220" ry="80" fill="none" stroke="#c9552a" strokeWidth="1.5" opacity="0.15" />
          </motion.g>

          {/* Floating notes — clustered on the right around the cup */}
          <motion.g style={{ y: noteY }}>
            <Note x={880}  y={220} note={NOTES[0]} delay={0} />
            <Note x={1420} y={280} note={NOTES[1]} delay={0.5} />
            <Note x={1480} y={520} note={NOTES[2]} delay={1.0} />
          </motion.g>
          <motion.g style={{ y: noteY2 }}>
            <Note x={860}  y={380} note={NOTES[3]} delay={0.2} />
            <Note x={1410} y={720} note={NOTES[4]} delay={0.7} />
            <Note x={860}  y={720} note={NOTES[5]} delay={1.2} />
          </motion.g>

          {/* Big cup — pushed right so it isn't hidden behind centered plate */}
          <BigCup x={1180} y={500} />

          {/* Steam swirls */}
          <g transform="translate(1180 480)">
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M${-40 + i * 20} -20 Q${-60 + i * 20} -60 ${-30 + i * 20} -100 Q${0 + i * 20} -140 ${-20 + i * 20} -180`}
                fill="none" stroke="#fffbf0" strokeWidth="3" strokeLinecap="round"
                opacity={0.9 - i * 0.15}
                style={{ animation: `steamRise 3.6s ease-out ${i * 0.4}s infinite` }}
              />
            ))}
          </g>

          {/* Barista sniffing */}
          <motion.g style={{ y: bY }}>
            <Barista x={200} y={380} scale={0.9} pose="idle" apron="#e39a44" />
          </motion.g>
        </svg>
      </div>

      <motion.div className="copy" style={{ y: copyY }}>
        <div className="plate">
          <span className="chapter-tag"><span className="num">vi</span> Aroma</span>
          <h1 className="display">
            What you taste,<br />you <span className="h">smelled first</span>.
          </h1>
          <p className="lede">
            About eight hundred volatile compounds swirl out of a fresh cup
            — cocoa here, bergamot there, a whisper of apricot on the
            second sniff.
          </p>
          <div className="meta-row">
            <span className="m">volatiles <span className="v">~800</span></span>
            <span className="m">peak <span className="v">first minute</span></span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
