import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import Barista from '../character/Barista.jsx'
import { Mug } from './parts.jsx'
import { useSceneScroll } from './useParallax.js'

function Window({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* frame */}
      <rect x="-220" y="-160" width="440" height="340" rx="10" fill="#3a1f13" />
      <rect x="-206" y="-146" width="412" height="312" rx="6" fill="#a4c9e3" />
      {/* mullions */}
      <line x1="0" y1="-146" x2="0" y2="166" stroke="#3a1f13" strokeWidth="6" />
      <line x1="-206" y1="10" x2="206" y2="10" stroke="#3a1f13" strokeWidth="6" />
      {/* distant hills through the window */}
      <path d="M-200 40 Q-100 -30 0 30 Q100 -20 200 40 L200 166 L-200 166 Z" fill="#7f9a63" />
      <path d="M-200 90 Q-80 40 0 80 Q100 40 200 90 L200 166 L-200 166 Z" fill="#5b7a45" />
      {/* rain streaks */}
      {Array.from({ length: 26 }).map((_, i) => {
        const rx = -200 + i * 16 + (i % 3) * 4
        return (
          <line
            key={i}
            x1={rx} y1={-146}
            x2={rx - 6} y2={166}
            stroke="#c7dff0" strokeWidth="2" opacity="0.55"
            style={{
              animation: 'floatY 1.4s linear infinite',
              animationDelay: `${(i % 5) * 0.15}s`,
            }}
          />
        )
      })}
      {/* droplets clinging */}
      {[
        [-140, -80, 4], [-100, -20, 5], [-60, 60, 3], [30, -60, 4],
        [80, 20, 5], [140, 80, 3], [180, -100, 4], [-180, 100, 3],
      ].map(([dx, dy, r], i) => (
        <circle key={i} cx={dx} cy={dy} r={r} fill="#fffbf0" opacity="0.75" />
      ))}
      {/* sill */}
      <rect x="-244" y="166" width="488" height="16" rx="4" fill="#8b5a35" stroke="#3a1f13" strokeWidth="3" />
    </g>
  )
}

function ChairBack({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* back cushion — drawn first so it sits behind the barista */}
      <path d="M-140 -180 Q-160 -220 -100 -220 L100 -220 Q160 -220 140 -180 L140 -20 L-140 -20 Z"
            fill="#c9552a" stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round" />
      {[[-70, -140], [0, -160], [70, -140], [-70, -80], [0, -100], [70, -80]].map(([dx, dy], i) => (
        <circle key={i} cx={dx} cy={dy} r="4" fill="#7b2c1c" />
      ))}
    </g>
  )
}

function ChairFront({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* seat + arms + legs — drawn last so they hide the barista's legs */}
      <rect x="-160" y="-20" width="320" height="70" rx="14" fill="#a24019" stroke="#3a1f13" strokeWidth="3" />
      <rect x="-150" y="50" width="16" height="60" rx="4" fill="#3a1f13" />
      <rect x="134" y="50" width="16" height="60" rx="4" fill="#3a1f13" />
      <rect x="-180" y="-80" width="30" height="130" rx="10" fill="#a24019" stroke="#3a1f13" strokeWidth="3" />
      <rect x="150"  y="-80" width="30" height="130" rx="10" fill="#a24019" stroke="#3a1f13" strokeWidth="3" />
    </g>
  )
}

function Lamp({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* light glow */}
      <ellipse cx="0" cy="120" rx="180" ry="60" fill="#ffd18a" opacity="0.5" />
      {/* shade */}
      <path d="M-40 0 L40 0 L60 60 L-60 60 Z" fill="#e39a44" stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round" />
      {/* pole */}
      <line x1="0" y1="60" x2="0" y2="180" stroke="#3a1f13" strokeWidth="5" />
      {/* base */}
      <ellipse cx="0" cy="182" rx="30" ry="6" fill="#3a1f13" />
      {/* highlight on shade */}
      <path d="M-24 12 L-12 48" stroke="#fffbf0" strokeWidth="2" opacity="0.5" strokeLinecap="round" />
    </g>
  )
}

function Book({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-40 0 L40 0 L44 60 L-44 60 Z" fill="#c9552a" stroke="#3a1f13" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M0 0 L0 60" stroke="#3a1f13" strokeWidth="2" />
      <line x1="-30" y1="16" x2="-10" y2="16" stroke="#fffbf0" strokeWidth="1.5" />
      <line x1="-30" y1="24" x2="-10" y2="24" stroke="#fffbf0" strokeWidth="1.5" />
      <line x1="10"  y1="16" x2="30" y2="16" stroke="#fffbf0" strokeWidth="1.5" />
      <line x1="10"  y1="24" x2="30" y2="24" stroke="#fffbf0" strokeWidth="1.5" />
    </g>
  )
}

function Cat({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* body curled */}
      <ellipse cx="0" cy="0" rx="60" ry="26" fill="#3a1f13" stroke="#2a1a0f" strokeWidth="2.5" />
      {/* head */}
      <circle cx="-46" cy="-6" r="18" fill="#3a1f13" stroke="#2a1a0f" strokeWidth="2.5" />
      {/* ears */}
      <path d="M-56 -20 L-52 -8 L-46 -20 Z" fill="#3a1f13" stroke="#2a1a0f" strokeWidth="2" />
      <path d="M-38 -20 L-42 -8 L-32 -20 Z" fill="#3a1f13" stroke="#2a1a0f" strokeWidth="2" />
      {/* eyes closed */}
      <path d="M-52 -6 Q-48 -3 -44 -6" stroke="#e39a44" strokeWidth="1.6" fill="none" />
      {/* tail */}
      <path d="M56 -6 Q90 -20 76 -40" fill="none" stroke="#3a1f13" strokeWidth="8" strokeLinecap="round" />
    </g>
  )
}

export default function Cozy() {
  const ref = useRef(null)
  const sy = useSceneScroll(ref)

  const rainY  = useTransform(sy, [0, 1], [-40, 60])
  const glowScale = useTransform(sy, [0, 1], [1.02, 0.94])
  const bY = useTransform(sy, [0, 1], [10, -30])
  const copyY = useTransform(sy, [0, 1], [40, -60])

  return (
    <section ref={ref} className="scene cozy right" id="cozy">
      <div className="art" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {/* wall */}
          <rect x="0" y="0" width="1600" height="700" fill="#c9976a" />
          {/* wallpaper stripes */}
          {Array.from({ length: 20 }).map((_, i) => (
            <line key={i} x1={i * 84} y1="0" x2={i * 84} y2="700" stroke="#b78453" strokeWidth="2" opacity="0.4" />
          ))}
          {/* floor */}
          <rect x="0" y="700" width="1600" height="200" fill="#7d4a20" />
          <line x1="0" y1="700" x2="1600" y2="700" stroke="#3a1f13" strokeWidth="3" />
          {/* floor planks */}
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={i * 200} y1="700" x2={i * 200} y2="900" stroke="#5a3418" strokeWidth="2" />
          ))}

          {/* Window with rain — parallax up-down */}
          <motion.g style={{ y: rainY }}>
            <Window x={310} y={280} />
          </motion.g>

          {/* Lamp warm glow */}
          <motion.g style={{ scale: glowScale, originX: 1200, originY: 400 }}>
            <Lamp x={1200} y={280} />
          </motion.g>

          {/* Small side table */}
          <g transform="translate(1180 640)">
            <ellipse cx="0" cy="0" rx="100" ry="14" fill="#8b5a35" stroke="#3a1f13" strokeWidth="3" />
            <rect x="-8" y="0" width="16" height="60" fill="#8b5a35" stroke="#3a1f13" strokeWidth="2" />
            <ellipse cx="0" cy="60" rx="30" ry="6" fill="#3a1f13" />
            <g transform="translate(-40 -46)"><Book x={0} y={0} /></g>
          </g>

          {/* Chair with barista + mug. Draw the chair back first, then the
              barista's upper body, then the seat + arms on top so the legs
              disappear behind the seat cushion. */}
          <motion.g style={{ y: bY }}>
            <ChairBack x={780} y={730} />
            <g transform="translate(780 520)">
              <Barista x={-100} y={-50} scale={0.6} pose="idle" apron="#4d5b30" />
              {/* mug held in hand */}
              <g transform="translate(-180 160)">
                <Mug x={0} y={0} scale={0.5} steam />
              </g>
            </g>
            <ChairFront x={780} y={730} />
          </motion.g>

          {/* Sleeping cat on floor */}
          <Cat x={1080} y={780} />

          {/* Plant in corner */}
          <g transform="translate(120 780)">
            <path d="M0 0 L0 -140" stroke="#3a1f13" strokeWidth="4" strokeLinecap="round" />
            <path d="M0 -40 Q-30 -50 -40 -30 Q-24 -20 0 -40" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2.5" />
            <path d="M0 -40 Q30 -50 40 -30 Q24 -20 0 -40" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2.5" />
            <path d="M0 -80 Q-30 -90 -40 -70 Q-24 -60 0 -80" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2.5" />
            <path d="M0 -110 Q26 -120 34 -100 Q22 -92 0 -110" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2.5" />
            {/* pot */}
            <path d="M-32 0 L-38 60 L38 60 L32 0 Z" fill="#c9552a" stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round" />
          </g>
        </svg>
      </div>

      <motion.div className="copy" style={{ y: copyY }}>
        <div className="plate">
          <span className="chapter-tag"><span className="num">vii</span> Ritual</span>
          <h1 className="display">
            The same small<br /><span className="h">ceremony</span>.
          </h1>
          <p className="lede">
            A quiet chair, a fresh page, rain against the glass. The mug
            warms a circle into the wood — and, for a little while, the day
            has not yet begun.
          </p>
          <div className="meta-row">
            <span className="m">hour <span className="v">06 : 40</span></span>
            <span className="m">tempo <span className="v">lento</span></span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
