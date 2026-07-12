import { motion } from 'framer-motion'
import { pressable } from '../motion'

// Tap feedback wrapper: presses down to scale 0.96 and springs back, matching
// TDS's canonical press motion. Use around any custom tappable element.
export function Pressable({
  children,
  onClick,
  disabled,
  style,
}: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  style?: React.CSSProperties
}) {
  return (
    <motion.div
      onClick={disabled ? undefined : onClick}
      whileTap={disabled ? undefined : pressable.whileTap}
      transition={pressable.transition}
      style={{ cursor: disabled ? 'default' : 'pointer', ...style }}
    >
      {children}
    </motion.div>
  )
}
