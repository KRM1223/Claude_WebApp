import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import Barista from '../character/Barista.jsx'
import BeanBuddy from '../character/BeanBuddy.jsx'
import { useSceneScroll } from './useParallax.js'

function Flame({ x, y, scale = 1, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g style={{ transformOrigin: '0px 40px', animation: `floatY 0.6s ease-in-out ${delay}s infinite` }}>
        <path d="M0 40 Q-22 12 -6 -8 Q-4 6 8 -6 Q6 6 18 -18 Q26 14 12 40 Z" fill="#ffb04b" stroke="#3a1f13" strokeWidth="2" strokeLinejoin="round" />
        <path d="M-4 32 Q-10 14 0 4 Q4 14 10 4 Q14 14 8 32 Z" fill="#ffea8c" />
      </g>
    </g>
  )
}

function Drum() {
  return (
    <g transform="translate(1080 460)">
      {/* stand */}
      <path d="M-260 260 L-160 320 L160 320 L260 260 L200 260 L200 220 L-200 220 L-200 260 Z"
        fill="#3a1f13" stroke="#2a1a0f" strokeWidth="3" strokeLinejoin="round" />
      {/* drum body */}
      <ellipse cx="0" cy="0" rx="260" ry="180" fill="#c9552a" stroke="#3a1f13" strokeWidth="4" />
      <ellipse cx="0" cy="0" rx="220" ry="150" fill="#9e3e19" />
      {/* opening */}
      <ellipse cx="-100" cy="-10" rx="130" ry="100" fill="#3a1f13" />
      <ellipse cx="-100" cy="-10" rx="120" ry="90" fill="#ff7825" />
      <ellipse cx="-100" cy="-10" rx="110" ry="80" fill="#ffb046" opacity="0.6" />
      {/* rivets */}
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2
        const rx = Math.cos(a) * 240
        const ry = Math.sin(a) * 160
        return <circle key={i} cx={rx} cy={ry} r="4" fill="#3a1f13" />
      })}
      {/* dial */}
      <g transform="translate(180 -60)">
        <circle r="30" fill="#fffbf0" stroke="#3a1f13" strokeWidth="3" />
        <path d="M0 0 L14 -10" stroke="#3a1f13" strokeWidth="3" strokeLinecap="round"
          style={{ animation: 'spin 6s linear infinite', transformOrigin: 'center' }} />
        <circle r="4" fill="#c9552a" />
      </g>
      {/* handle */}
      <path d="M180 40 L260 60" stroke="#3a1f13" strokeWidth="6" strokeLinecap="round" />
      <circle cx="270" cy="60" r="14" fill="#3a1f13" />

      {/* Beans tumbling inside the drum opening */}
      <g clipPath="inset(0)">
        <g transform="translate(-100 -10)" style={{ transformOrigin: 'center', animation: 'spin 8s linear infinite' }}>
          {[
            { x: -60, y: 20, c: '#7c3f1e' },
            { x: 30, y: -40, c: '#5a2a12' },
            { x: 40, y: 40, c: '#a56032' },
            { x: -20, y: -30, c: '#8f4a20' },
            { x: 10, y: 20, c: '#7c3f1e' },
            { x: -40, y: -10, c: '#a56032' },
            { x: 60, y: 10, c: '#5a2a12' },
          ].map((b, i) => (
            <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${i * 40})`}>
              <ellipse rx="14" ry="9" fill={b.c} stroke="#3a1f13" strokeWidth="1.6" />
              <path d="M0 -8 Q-1 0 0 8" stroke="#2a1a0f" strokeWidth="1.4" fill="none" />
            </g>
          ))}
        </g>
      </g>
    </g>
  )
}

export default function Roaster() {
  const ref = useRef(null)
  const sy = useSceneScroll(ref)

  const smokeY = useTransform(sy, [0, 1], [0, -160])
  const drumX = useTransform(sy, [0, 1], [40, -40])
  const flamesY = useTransform(sy, [0, 1], [-10, 10])
  const chainY1 = useTransform(sy, [0, 1], [-40, 60])
  const chainY2 = useTransform(sy, [0, 1], [-20, 90])
  const chainY3 = useTransform(sy, [0, 1], [-60, 40])
  const copyY = useTransform(sy, [0, 1], [40, -60])
  const bY = useTransform(sy, [0, 1], [10, -20])

  return (
    <section ref={ref} className="scene roaster left" id="roaster">
      <div className="art" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {/* Wall glow */}
          <defs>
            <radialGradient id="roomGlow" cx="0.7" cy="0.5" r="0.7">
              <stop offset="0" stopColor="#ffb46a" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffb46a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#roomGlow)" />

          {/* Wall / floor line */}
          <path d="M0 720 L1600 720" stroke="#4a1e0f" strokeWidth="3" />

          {/* Rising smoke plumes */}
          <motion.g style={{ y: smokeY }}>
            {[300, 420, 540, 640].map((x, i) => (
              <g key={i} transform={`translate(${x + 700} 380)`}
                 style={{ animation: `floatY ${3 + i * 0.4}s ease-in-out infinite` }}>
                <ellipse cx="0" cy="-100" rx="26" ry="18" fill="#f7ecd7" opacity="0.4" />
                <ellipse cx="10" cy="-140" rx="22" ry="15" fill="#f7ecd7" opacity="0.32" />
                <ellipse cx="-6" cy="-180" rx="18" ry="13" fill="#f7ecd7" opacity="0.24" />
              </g>
            ))}
          </motion.g>

          {/* Chain of bean buddies going through: green → tan → brown */}
          <motion.g style={{ y: chainY1 }}>
            <g style={{ animation: 'floatY 3s ease-in-out infinite' }}>
              <BeanBuddy x={140} y={520} scale={0.75} color="#5b8a3c" belly="#dfeeb9" smile={false} />
            </g>
          </motion.g>
          <motion.g style={{ y: chainY2 }}>
            <g style={{ animation: 'floatY 3.6s ease-in-out infinite' }}>
              <BeanBuddy x={260} y={560} scale={0.7} color="#a56032" belly="#f2c88c" />
            </g>
          </motion.g>
          <motion.g style={{ y: chainY3 }}>
            <g style={{ animation: 'floatY 4s ease-in-out infinite' }}>
              <BeanBuddy x={380} y={520} scale={0.75} color="#5a2a12" belly="#c88a55" />
            </g>
          </motion.g>

          {/* Drum */}
          <motion.g style={{ x: drumX }}>
            <Drum />
          </motion.g>

          {/* Flames beneath drum */}
          <motion.g style={{ y: flamesY }}>
            <Flame x={880} y={680} scale={2.2} delay={0} />
            <Flame x={960} y={700} scale={2.6} delay={0.2} />
            <Flame x={1040} y={690} scale={2.4} delay={0.4} />
            <Flame x={1120} y={700} scale={2.0} delay={0.6} />
            <Flame x={1210} y={690} scale={2.2} delay={0.3} />
          </motion.g>

          {/* Barista in front operating the drum */}
          <motion.g style={{ y: bY }}>
            <Barista x={620} y={480} scale={0.95} pose="idle" apron="#3a1f13" shirt="#f7ecd7" />
            {/* clipboard in hand */}
            <g transform="translate(556 700)">
              <rect x="0" y="0" width="70" height="90" rx="6" fill="#f7ecd7" stroke="#3a1f13" strokeWidth="2.5" />
              <rect x="16" y="-6" width="38" height="12" rx="4" fill="#8b5a35" stroke="#3a1f13" strokeWidth="2" />
              <line x1="10" y1="22" x2="60" y2="22" stroke="#8b5a35" strokeWidth="1.5" />
              <line x1="10" y1="38" x2="60" y2="38" stroke="#8b5a35" strokeWidth="1.5" />
              <line x1="10" y1="54" x2="46" y2="54" stroke="#8b5a35" strokeWidth="1.5" />
            </g>
          </motion.g>
        </svg>
      </div>

      <motion.div className="copy" style={{ y: copyY }}>
        <div className="plate">
          <span className="chapter-tag"><span className="num">iv</span> Fire</span>
          <h1 className="display">
            Green softens to<br /><span className="h">caramel</span>.
          </h1>
          <p className="lede">
            Straw, then cinnamon, then the colour of old wood. Around 196°
            the beans start crackling like rain on a tin roof — and the
            whole room smells like breakfast.
          </p>
          <div className="meta-row">
            <span className="m">temp <span className="v">196 °C</span></span>
            <span className="m">drop <span className="v">11 : 42</span></span>
            <span className="m">notes <span className="v">apricot · cocoa</span></span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
