import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import Barista from '../character/Barista.jsx'
import { useSceneScroll } from './useParallax.js'

function Kettle({ x, y, tilt = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path
        d="M-100 0 Q-108 -60 -60 -70 L60 -70 Q108 -60 100 0 L100 24 Q60 44 -60 44 Q-100 24 -100 0 Z"
        fill="#3a1f13" stroke="#2a1a0f" strokeWidth="3" strokeLinejoin="round"
      />
      {/* handle */}
      <path d="M-40 -70 Q-40 -110 0 -110 Q40 -110 40 -70" fill="none" stroke="#3a1f13" strokeWidth="10" strokeLinecap="round" />
      {/* spout */}
      <path d="M100 -20 L170 -34 L166 -20 L100 -6 Z" fill="#3a1f13" stroke="#2a1a0f" strokeWidth="3" strokeLinejoin="round" />
      {/* highlight */}
      <path d="M-70 -50 Q-80 -20 -60 8" fill="none" stroke="#e39a44" strokeWidth="3" opacity="0.4" />
      {/* lid knob */}
      <rect x="-16" y="-84" width="32" height="10" rx="4" fill="#e39a44" stroke="#3a1f13" strokeWidth="2" />
    </g>
  )
}

function Dripper({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* base */}
      <path d="M-90 -140 L90 -140 L60 0 L-60 0 Z" fill="#c9552a" stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round" />
      {/* rim */}
      <ellipse cx="0" cy="-140" rx="90" ry="18" fill="#e26f39" stroke="#3a1f13" strokeWidth="3" />
      {/* paper filter */}
      <path d="M-70 -132 L70 -132 L48 -8 L-48 -8 Z" fill="#f7ecd7" stroke="#3a1f13" strokeWidth="2" />
      {/* grounds + bloom */}
      <ellipse cx="0" cy="-88" rx="52" ry="16" fill="#2a1a0f" />
      <ellipse cx="0" cy="-96" rx="46" ry="8" fill="#6b3b1e" />
      {/* bloom bubbles */}
      <circle cx="-16" cy="-104" r="6" fill="#8b5a35" />
      <circle cx="12" cy="-102" r="7" fill="#8b5a35" />
      <circle cx="26" cy="-108" r="4" fill="#8b5a35" />
    </g>
  )
}

function ServerCup({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-90 0 L-70 130 Q-40 148 40 148 Q70 148 90 130 L110 0 Z"
        fill="#fffbf0" stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round"
      />
      <ellipse cx="10" cy="0" rx="100" ry="14" fill="#fffbf0" stroke="#3a1f13" strokeWidth="3" />
      <ellipse cx="10" cy="0" rx="88" ry="8" fill="#3a1f13" />
      <ellipse cx="10" cy="-2" rx="80" ry="5" fill="#5a2210" />
      {/* handle */}
      <path d="M100 20 Q140 34 130 82" fill="none" stroke="#3a1f13" strokeWidth="8" strokeLinecap="round" />
    </g>
  )
}

export default function Brew() {
  const ref = useRef(null)
  const sy = useSceneScroll(ref)

  const kettleTilt = useTransform(sy, [0, 1], [-4, 22])
  const streamScale = useTransform(sy, [0, 0.5, 1], [0, 1, 1])
  const steamY = useTransform(sy, [0, 1], [0, -80])
  const dripperY = useTransform(sy, [0, 1], [40, -20])
  const copyY = useTransform(sy, [0, 1], [40, -60])

  return (
    <section ref={ref} className="scene brew right" id="brew">
      <div className="art" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {/* Countertop */}
          <rect x="0" y="700" width="1600" height="200" fill="#e6cfa4" />
          <line x1="0" y1="700" x2="1600" y2="700" stroke="#3a1f13" strokeWidth="3" />
          <rect x="0" y="720" width="1600" height="4" fill="#c8ac74" />
          <rect x="0" y="740" width="1600" height="2" fill="#c8ac74" opacity="0.6" />

          {/* Steam rising over dripper */}
          <motion.g style={{ y: steamY }}>
            {[0, 20, -12, 30, -20].map((dx, i) => (
              <ellipse
                key={i}
                cx={600 + dx} cy={200 + i * -20}
                rx={14 - i} ry={18 - i}
                fill="#fffbf0"
                opacity={0.85 - i * 0.15}
                style={{
                  animation: `steamRise 3s ease-out infinite`,
                  animationDelay: `${i * 0.4}s`,
                  transformOrigin: 'center',
                }}
              />
            ))}
          </motion.g>

          {/* Dripper + cup */}
          <motion.g style={{ y: dripperY }}>
            <Dripper x={600} y={600} />
            <ServerCup x={600} y={620} />
          </motion.g>

          {/* Water stream (grows on scroll) */}
          <motion.g style={{ scaleY: streamScale, originY: 380 }}>
            <path
              d="M600 400 Q604 470 600 500"
              fill="none" stroke="#a4c9e3" strokeWidth="8" strokeLinecap="round"
            />
            <path
              d="M600 400 Q604 470 600 500"
              fill="none" stroke="#fffbf0" strokeWidth="3" strokeLinecap="round"
            />
          </motion.g>

          {/* Barista + kettle. Barista slightly tilted toward the pour. */}
          <Barista x={220} y={340} scale={0.95} apron="#8ca576" pose="idle" />
          {/* kettle tilted forward — spout points toward the dripper */}
          <motion.g style={{ rotate: kettleTilt, transformOrigin: '420px 380px' }}>
            <g transform="translate(420 320)">
              <Kettle x={0} y={0} tilt={0} />
            </g>
          </motion.g>
          {/* short line from barista's raised hand to kettle handle */}
          <path d="M400 396 Q410 386 420 380" stroke="#3a1f13" strokeWidth="6" strokeLinecap="round" fill="none" />

          {/* Small droplets falling */}
          {[0, 40, 80].map((dy) => (
            <circle
              key={dy}
              cx="600" cy={504 + dy} r="4"
              fill="#a4c9e3" stroke="#3a1f13" strokeWidth="1.5"
              style={{ animation: `floatY 1.2s ease-in-out infinite`, animationDelay: `${dy * 0.01}s` }}
            />
          ))}
        </svg>
      </div>

      <motion.div className="copy" style={{ y: copyY }}>
        <div className="plate">
          <span className="chapter-tag"><span className="num">v</span> Water</span>
          <h1 className="display">
            Pour,<br />and <span className="h">pause</span>.
          </h1>
          <p className="lede">
            A bloom. A breath. Thirty seconds of stillness while the grounds
            exhale — then a thread of water, drawn in slow widening circles
            like signing your own name.
          </p>
          <div className="meta-row">
            <span className="m">water <span className="v">92 °C</span></span>
            <span className="m">grind <span className="v">medium fine</span></span>
            <span className="m">ratio <span className="v">1 : 15</span></span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
