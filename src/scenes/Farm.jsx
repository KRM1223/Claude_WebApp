import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import Barista from '../character/Barista.jsx'
import { Sun, Cloud, Ridge, Cherry } from './parts.jsx'
import { useSceneScroll } from './useParallax.js'

export default function Farm() {
  const ref = useRef(null)
  const sy = useSceneScroll(ref)

  const skyY  = useTransform(sy, [0, 1], [0, -60])
  const cloudX = useTransform(sy, [0, 1], [-60, 60])
  const cloud2X = useTransform(sy, [0, 1], [60, -60])
  const backR = useTransform(sy, [0, 1], [10, -20])
  const midR  = useTransform(sy, [0, 1], [30, -40])
  const nearR = useTransform(sy, [0, 1], [60, -60])
  const rowsY = useTransform(sy, [0, 1], [80, -60])
  const basketY = useTransform(sy, [0, 1], [-30, 40])
  const copyY = useTransform(sy, [0, 1], [40, -60])

  return (
    <section ref={ref} className="scene farm left" id="farm">
      <div className="art" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {/* Sky elements */}
          <motion.g style={{ y: skyY }}>
            <Sun cx={260} cy={220} r={78} color="#ffd18a" />
          </motion.g>

          <motion.g style={{ x: cloudX }}>
            <Cloud x={520} y={140} scale={0.9} />
          </motion.g>
          <motion.g style={{ x: cloud2X }}>
            <Cloud x={1150} y={200} scale={0.75} />
          </motion.g>

          {/* Ridge layers */}
          <motion.g style={{ y: backR }}>
            <Ridge w={1600} y={320} amp={40} color="#a05330" />
          </motion.g>
          <motion.g style={{ y: midR }}>
            <Ridge w={1600} y={430} amp={70} color="#6f3620" />
          </motion.g>
          <motion.g style={{ y: nearR }}>
            <Ridge w={1600} y={560} amp={90} color="#4a2416" />
          </motion.g>

          {/* Terraced coffee rows */}
          <motion.g style={{ y: rowsY }}>
            <path
              d="M0 700 Q400 640 800 700 Q1200 760 1600 690 L1600 900 L0 900 Z"
              fill="#5b8a3c"
              stroke="#3a1f13"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* rows of bushes */}
            {Array.from({ length: 22 }).map((_, i) => {
              const x = 60 + i * 72
              const y = 720 + Math.sin(i * 0.6) * 12
              return (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <ellipse cx="0" cy="0" rx="26" ry="16" fill="#4b7530" stroke="#2f4b1c" strokeWidth="2" />
                  <ellipse cx="-8" cy="-8" rx="12" ry="10" fill="#5f9440" />
                  <ellipse cx="10" cy="-6" rx="12" ry="10" fill="#5f9440" />
                  <circle cx="-8" cy="-4" r="3" fill="#c9302a" />
                  <circle cx="8" cy="-2" r="3" fill="#c9302a" />
                </g>
              )
            })}
            {Array.from({ length: 18 }).map((_, i) => {
              const x = 40 + i * 92
              const y = 830 + Math.sin(i * 0.4) * 10
              return (
                <g key={`b-${i}`} transform={`translate(${x} ${y})`}>
                  <ellipse cx="0" cy="0" rx="34" ry="18" fill="#3b6224" stroke="#2f4b1c" strokeWidth="2" />
                </g>
              )
            })}
          </motion.g>

          {/* Character with basket picking cherries */}
          <motion.g style={{ y: basketY }}>
            <g transform="translate(1050 620)">
              <Barista x={0} y={0} scale={0.85} pose="idle" apron="#8ca576" />
              {/* basket in hand */}
              <g transform="translate(-40 200)">
                <path
                  d="M0 0 L60 0 L54 40 Q30 46 6 40 Z"
                  fill="#b76a20"
                  stroke="#3a1f13"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path d="M0 0 Q30 -16 60 0" fill="none" stroke="#3a1f13" strokeWidth="2.5" />
                {/* cherries in basket */}
                <circle cx="14" cy="12" r="5" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.6" />
                <circle cx="30" cy="10" r="5" fill="#a52218" stroke="#3a1f13" strokeWidth="1.6" />
                <circle cx="44" cy="14" r="5" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.6" />
                <circle cx="22" cy="22" r="5" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.6" />
                <circle cx="36" cy="22" r="5" fill="#a52218" stroke="#3a1f13" strokeWidth="1.6" />
              </g>
            </g>
            {/* Bush next to them with cherries */}
            <g transform="translate(1240 720)">
              <ellipse cx="0" cy="0" rx="80" ry="46" fill="#4b7530" stroke="#2f4b1c" strokeWidth="2.4" />
              <ellipse cx="-24" cy="-20" rx="26" ry="20" fill="#5f9440" />
              <ellipse cx="30" cy="-24" rx="26" ry="20" fill="#5f9440" />
              <Cherry x={-20} y={-6} scale={0.9} />
              <Cherry x={16} y={-14} scale={0.85} />
              <Cherry x={40} y={4} scale={0.75} />
              <Cherry x={-40} y={10} scale={0.75} />
            </g>
          </motion.g>
        </svg>
      </div>

      <motion.div className="copy" style={{ y: copyY }}>
        <div className="plate">
          <span className="chapter-tag"><span className="num">ii</span> Origin</span>
          <h1 className="display">
            Where <em>cherries</em> ripen<br />on their <span className="h">own clock</span>.
          </h1>
          <p className="lede">
            Twelve hundred metres up, mist runs between the rows. It’s a
            slow, patient place — eight months, sometimes nine — and no
            hurry.
          </p>
          <div className="meta-row">
            <span className="m">altitude <span className="v">1,240 m</span></span>
            <span className="m">harvest <span className="v">oct — jan</span></span>
            <span className="m">variety <span className="v">bourbon</span></span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
