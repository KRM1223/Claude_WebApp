import { motion } from 'framer-motion'

export default function Loader() {
  return (
    <motion.div
      className="loader"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <svg className="cup" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#3a1f13" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M18 40 L18 68 Q18 82 32 82 L52 82 Q66 82 66 68 L66 40 Z" fill="#e39a44" />
          <path d="M66 46 Q80 46 80 58 Q80 70 66 70" fill="#e39a44" />
          <ellipse cx="42" cy="40" rx="24" ry="6" fill="#fbf3e4" />
          <path d="M30 28 Q28 22 34 18" fill="none" />
          <path d="M42 28 Q40 22 46 18" fill="none" />
          <path d="M54 28 Q52 22 58 18" fill="none" />
        </g>
      </svg>
      <div className="word">brewing a small world</div>
      <div className="label">slow bloom · vol. i</div>
    </motion.div>
  )
}
