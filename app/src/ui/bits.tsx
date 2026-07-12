// Small shared visual bits used across the flow screens.
import { motion } from 'framer-motion'
import { spring, ease } from '../motion'

export function Avatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.round(size * 0.4),
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {name[0]}
    </div>
  )
}

export function CheckCircle({ size = 20, color = '#3182f6' }: { size?: number; color?: string }) {
  const s = size
  return (
    <svg width={s} height={s} viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="10" fill={color} />
      <path d="M6 10.5L9 13L14 7.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function BigCheck({ color = '#3182f6' }: { color?: string }) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={spring.bounce}
      style={{ width: 64, height: 64, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
        <motion.path
          d="M8 15.5L13 20.5L22 10"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.28, ease: ease.smooth, delay: 0.14 }}
        />
      </svg>
    </motion.div>
  )
}

export function CalendarIcon({ color = '#3182f6' }: { color?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="5" width="17" height="15.5" rx="4" stroke={color} strokeWidth="2" />
      <path d="M3.5 9.5H20.5" stroke={color} strokeWidth="2" />
      <path d="M8 3.5V6M16 3.5V6" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export const HERO_BG = 'linear-gradient(215deg, #e9f1ff 0%, #f6faff 40%, #ffffff 74%)'
