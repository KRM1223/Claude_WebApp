import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import Barista from '../character/Barista.jsx'
import BeanBuddy from '../character/BeanBuddy.jsx'
import { Sun, Cloud } from './parts.jsx'
import { useSceneScroll } from './useParallax.js'

function FinalCup({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* saucer */}
      <ellipse cx="0" cy="100" rx="120" ry="16" fill="#fffbf0" stroke="#3a1f13" strokeWidth="3" />
      {/* cup body */}
      <path d="M-80 0 L-70 90 Q-40 108 40 108 Q70 108 80 90 L90 0 Z"
            fill="#fffbf0" stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="5" cy="0" rx="86" ry="10" fill="#fffbf0" stroke="#3a1f13" strokeWidth="3" />
      <ellipse cx="5" cy="0" rx="76" ry="6" fill="#3a1f13" />
      <ellipse cx="5" cy="-3" rx="70" ry="4" fill="#5a2210" />
      {/* handle */}
      <path d="M84 24 Q124 40 116 76" fill="none" stroke="#3a1f13" strokeWidth="8" strokeLinecap="round" />
    </g>
  )
}

export default function Farewell() {
  const ref = useRef(null)
  const sy = useSceneScroll(ref)

  const sunY = useTransform(sy, [0, 1], [20, -20])
  const cloudX = useTransform(sy, [0, 1], [-40, 60])
  const steamY = useTransform(sy, [0, 1], [0, -80])
  const bY = useTransform(sy, [0, 1], [10, -20])
  const budY = useTransform(sy, [0, 1], [30, -60])
  const copyY = useTransform(sy, [0, 1], [40, -40])

  return (
    <section ref={ref} className="scene close center" id="close">
      <div className="art" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <motion.g style={{ y: sunY }}>
            <Sun cx={280} cy={210} r={70} color="#f9c66c" />
          </motion.g>
          <motion.g style={{ x: cloudX }}>
            <Cloud x={1200} y={160} scale={0.85} />
          </motion.g>

          {/* horizon line + soft hill */}
          <path d="M0 720 L1600 720" stroke="#3a1f13" strokeWidth="3" />
          <path d="M0 720 Q400 660 800 700 Q1200 740 1600 690 L1600 900 L0 900 Z" fill="#e39a44" stroke="#3a1f13" strokeWidth="2.5" />

          {/* Little bean buddies waving goodbye — moved to the outer edges */}
          <motion.g style={{ y: budY }}>
            <g style={{ animation: 'floatY 4s ease-in-out infinite' }}>
              <BeanBuddy x={120} y={520} scale={0.9} color="#6b3b1e" />
            </g>
            <g style={{ animation: 'floatY 4.6s ease-in-out infinite' }}>
              <BeanBuddy x={1400} y={520} scale={0.9} color="#a56032" />
            </g>
          </motion.g>

          {/* Cup + steam — moved to the right so the centered plate doesn't cover it */}
          <motion.g style={{ y: steamY }}>
            {[0, 20, -12, 24].map((dx, i) => (
              <path
                key={i}
                d={`M${1220 + dx} 540 Q${1210 + dx} 480 ${1230 + dx} 440 Q${1216 + dx} 400 ${1230 + dx} 360`}
                fill="none" stroke="#fffbf0" strokeWidth="3" strokeLinecap="round"
                opacity={0.9 - i * 0.15}
                style={{ animation: `steamRise 3.6s ease-out ${i * 0.4}s infinite` }}
              />
            ))}
          </motion.g>
          <FinalCup x={1220} y={580} />

          {/* Barista waving goodbye — to the left */}
          <motion.g style={{ y: bY }}>
            <Barista x={240} y={420} scale={0.85} pose="wave" apron="#c9552a" />
          </motion.g>
        </svg>
      </div>

      <motion.div className="copy" style={{ y: copyY }}>
        <div className="plate">
          <span className="chapter-tag"><span className="num">viii</span> Stillness</span>
          <blockquote className="quote">
            <span className="mark">“</span>Coffee is not a drink.<br />
            It’s a <em>moment</em>.<span className="mark">”</span>
          </blockquote>
          <div className="signature">fin — slow bloom, vol. i</div>
        </div>
      </motion.div>
    </section>
  )
}
