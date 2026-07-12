import { motion } from 'framer-motion'
import { colors } from '@toss/tds-colors'
import { spring } from '../motion'

// Primary bottom action. Local replacement for TDS `<Button display="block"
// size="xlarge">` (that package is Apps-in-Toss only): full-width, 56px tall,
// radius 16, blue500, 17px/600 white, press-springs to 0.97 — all measured from
// the original rendered TDS button.
export function CTA({ onClick, children, disabled }: { onClick?: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <motion.div whileTap={disabled ? undefined : { scale: 0.97 }} transition={spring.rapid} style={{ width: '100%' }}>
      <button
        onClick={onClick}
        disabled={disabled}
        style={{
          width: '100%',
          height: 56,
          border: 'none',
          outline: 'none',
          borderRadius: 16,
          background: disabled ? colors.grey300 : colors.blue500,
          color: '#fff',
          fontSize: 17,
          fontWeight: 600,
          fontFamily: 'inherit',
          cursor: disabled ? 'default' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        {children}
      </button>
    </motion.div>
  )
}
