import { AnimatePresence, motion } from 'framer-motion'
import { pagePush, pageTransition } from '../motion'

// Animated page switcher: cross-fades + slides between flow steps, matching the
// native push feel. `stepKey` changes -> the old screen slides out while the new
// one slides in. `dir` is 1 for forward (next), -1 for back.
export function ScreenSwitch({ stepKey, dir, children }: { stepKey: string; dir: number; children: React.ReactNode }) {
  return (
    <div style={{ position: 'relative', height: '100%', overflow: 'hidden' }}>
      <AnimatePresence custom={dir} initial={false}>
        <motion.div
          key={stepKey}
          custom={dir}
          variants={pagePush}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
          style={{ position: 'absolute', inset: 0 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
