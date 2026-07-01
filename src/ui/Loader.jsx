import { motion } from 'framer-motion'

export default function Loader() {
  return (
    <motion.div
      className="loader"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="word">a slow bloom</div>
      <div className="l-track">
        <div className="l-fill" />
      </div>
      <div className="label">warming the room</div>
    </motion.div>
  )
}
