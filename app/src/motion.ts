// TDS motion tokens — mirrored verbatim from @toss/tds-mobile's bundled
// framer-motion configs (extracted from dist), so our hand-rolled animations
// (page transitions, press feedback, sheets, cards) match the real Toss feel.
import type { Transition, Variants } from 'framer-motion'

// Spring presets (stiffness/damping/mass) exactly as TDS uses them. `as const`
// keeps `type: 'spring'` a literal so these also satisfy animate()'s per-value
// transition overload, not just the component `transition` prop.
export const spring = {
  rapid: { type: 'spring', stiffness: 1000, damping: 55, mass: 1 },
  quick: { type: 'spring', stiffness: 800, damping: 55, mass: 1 },
  default: { type: 'spring', stiffness: 200, damping: 40, mass: 1 },
  bounce: { type: 'spring', stiffness: 300, damping: 15, mass: 1 },
  slow: { type: 'spring', stiffness: 70, damping: 20, mass: 1 },
} as const

// Tween easings (cubic-bezier control points) TDS uses for duration-based moves.
export const ease = {
  smooth: [0.4, 0, 0.1, 1] as [number, number, number, number], // primary
  out: [0, 0, 0.58, 1] as [number, number, number, number],
  overshoot: [0.4, 1.32, 0.62, 1.06] as [number, number, number, number],
}

export const tween = {
  smooth: { duration: 0.45, ease: ease.smooth } as Transition,
  fast: { duration: 0.2, ease: ease.smooth } as Transition,
}

// Native push transition curve for page changes.
export const pageTransition: Transition = { duration: 0.4, ease: ease.smooth }

// Canonical tap feedback: press down to 0.96, spring back.
export const pressable = {
  whileTap: { scale: 0.96 },
  transition: spring.rapid,
}

// Native push with parallax (the real Toss feel): the incoming screen slides
// full-width from the edge and stays OPAQUE on top (zIndex 2), covering the
// outgoing one. The outgoing screen doesn't sit still — it parallax-slides a
// shorter distance the same way, underneath (zIndex 1). No opacity dissolve, so
// the two pinned bottom CTAs never overlap translucently. `custom` = direction
// (1 = forward, -1 = back).
export const pagePush: Variants = {
  initial: (dir: number) => ({ x: dir > 0 ? '100%' : '-100%', zIndex: 2 }),
  animate: { x: '0%', zIndex: 2 },
  exit: (dir: number) => ({ x: dir > 0 ? '-28%' : '28%', zIndex: 1 }),
}

// Terminal / hero screens (Intro, Done, Confirmed): calm fade + rise.
export const heroRise: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

// Staggered list entrance (gathering rows, etc.).
export const listContainer: Variants = {
  animate: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
}
export const listItem: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
}
