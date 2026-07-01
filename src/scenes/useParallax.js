import { useScroll } from 'framer-motion'

// Run useScroll on a section ref with offsets so scrollYProgress goes
// 0 → 1 across a viewport traversal.
export function useSceneScroll(ref) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  return scrollYProgress
}
