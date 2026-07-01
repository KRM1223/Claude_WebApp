import { useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import Barista from '../character/Barista.jsx'
import BeanBuddy from '../character/BeanBuddy.jsx'
import { Sun, Cloud, Hill, Mug } from './parts.jsx'
import { useSceneScroll } from './useParallax.js'

export default function Hero() {
  const ref = useRef(null)
  const sy = useSceneScroll(ref)

  const sunY = useTransform(sy, [0, 1], [0, 120])
  const cloudX = useTransform(sy, [0, 1], [-60, 40])
  const cloud2X = useTransform(sy, [0, 1], [50, -80])
  const backHillsY = useTransform(sy, [0, 1], [0, -30])
  const midHillsY = useTransform(sy, [0, 1], [30, -20])
  const foreY = useTransform(sy, [0, 1], [40, -10])
  const buddyY1 = useTransform(sy, [0, 1], [0, -140])
  const buddyY2 = useTransform(sy, [0, 1], [-20, 100])
  const buddyY3 = useTransform(sy, [0, 1], [40, -80])
  const baristaX = useTransform(sy, [0, 1], [0, -60])
  const copyY = useTransform(sy, [0, 1], [40, -60])

  return (
    <section ref={ref} className="scene hero center" id="hero">
      <div className="art" aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          {/* Sun */}
          <motion.g style={{ y: sunY }}>
            <Sun cx={1220} cy={220} r={110} color="#f9c66c" />
          </motion.g>

          {/* Clouds */}
          <motion.g style={{ x: cloudX }}>
            <Cloud x={340} y={180} scale={1.1} />
          </motion.g>
          <motion.g style={{ x: cloud2X }}>
            <Cloud x={900} y={100} scale={0.85} />
          </motion.g>
          <motion.g style={{ x: cloudX }}>
            <Cloud x={1400} y={280} scale={0.7} />
          </motion.g>

          {/* Distant back hills */}
          <motion.g style={{ y: backHillsY }}>
            <path
              d="M0 560 Q260 400 520 500 Q820 400 1100 520 Q1360 460 1600 540 L1600 900 L0 900 Z"
              fill="#e07b3a"
              stroke="#3a1f13"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Mid hills */}
          <motion.g style={{ y: midHillsY }}>
            <Hill w={1600} h={260} y={560} color="#c9552a" />
          </motion.g>

          {/* Floating bean buddies (drift with scroll) */}
          <motion.g style={{ y: buddyY1 }}>
            <g style={{ animation: 'floatY 4s ease-in-out infinite' }}>
              <BeanBuddy x={220} y={280} scale={0.9} />
            </g>
          </motion.g>
          <motion.g style={{ y: buddyY2 }}>
            <g style={{ animation: 'floatY 5s ease-in-out infinite' }}>
              <BeanBuddy x={780} y={200} scale={0.7} color="#b76a20" belly="#f7dcb0" />
            </g>
          </motion.g>
          <motion.g style={{ y: buddyY3 }}>
            <g style={{ animation: 'floatY 6s ease-in-out infinite' }}>
              <BeanBuddy x={1330} y={430} scale={0.8} color="#4a2618" />
            </g>
          </motion.g>

          {/* Foreground hill with the barista standing on it */}
          <motion.g style={{ y: foreY }}>
            <Hill w={1600} h={340} y={620} color="#8ca576" />
            {/* barista */}
            <motion.g style={{ x: baristaX }}>
              <Barista x={220} y={420} scale={0.95} pose="wave" />
              {/* mug they hold in their left (down) hand */}
              <g transform="translate(256 606)">
                <Mug x={-20} y={0} scale={0.65} steam />
              </g>
            </motion.g>

            {/* little coffee plants */}
            <g transform="translate(1080 780)"><g style={{ transformOrigin: 'center bottom' }}>
              <path d="M0 0 L0 -80" stroke="#3a1f13" strokeWidth="3" strokeLinecap="round" />
              <path d="M0 -20 Q-24 -30 -32 -18 Q-20 -12 0 -20" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2" />
              <path d="M0 -20 Q24 -30 32 -18 Q20 -12 0 -20" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2" />
              <path d="M0 -50 Q-22 -60 -30 -48 Q-18 -42 0 -50" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2" />
              <circle cx="-14" cy="-72" r="4" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.5" />
              <circle cx="6" cy="-76" r="4" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.5" />
            </g></g>
            <g transform="translate(360 800)">
              <path d="M0 0 L0 -70" stroke="#3a1f13" strokeWidth="3" strokeLinecap="round" />
              <path d="M0 -18 Q-22 -28 -30 -16 Q-18 -10 0 -18" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2" />
              <path d="M0 -18 Q22 -28 30 -16 Q18 -10 0 -18" fill="#5b8a3c" stroke="#2f4b1c" strokeWidth="2" />
              <circle cx="-8" cy="-42" r="4" fill="#c9302a" stroke="#3a1f13" strokeWidth="1.5" />
            </g>
          </motion.g>
        </svg>
      </div>

      <motion.div className="copy" style={{ y: copyY }}>
        <div className="plate">
          <span className="chapter-tag"><span className="num">i</span> Overture</span>
          <h1 className="display">
            A love letter <br />to <span className="h">coffee</span>.
          </h1>
          <p className="lede">
            Eight little scenes about the bean that gets us out of bed. Made
            with a whole lot of care — and one very warm mug.
          </p>
          <div className="meta-row">
            <span className="m">chapters <span className="v">viii</span></span>
            <span className="m">read <span className="v">3 minutes</span></span>
            <span className="m">brewed by <span className="v">you & i</span></span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
