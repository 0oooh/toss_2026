import type { ReactNode } from 'react'

// Local drop-in for @toss/tds-mobile's <Text>. That package is licensed for
// Apps-in-Toss development only and refuses to render off a Toss domain, so the
// deployed submission reproduces the exact TDS type scale instead. Scale + rules
// measured verbatim from rendered TDS (see theme.ts): t1 30/40 … t7 13/19.5,
// weights 400/500/600/700, letter-spacing normal, display block.
const SCALE: Record<string, [number, number]> = {
  t1: [30, 40],
  t2: [26, 35],
  t3: [22, 31],
  t4: [20, 29],
  t5: [17, 25.5],
  t6: [15, 22.5],
  t7: [13, 19.5],
}
const WEIGHT: Record<string, number> = { bold: 700, semibold: 600, medium: 500, regular: 400 }

export function Text({
  typography = 't5',
  fontWeight = 'regular',
  color,
  children,
}: {
  typography?: keyof typeof SCALE
  fontWeight?: keyof typeof WEIGHT
  color?: string
  children?: ReactNode
}) {
  const [size, lh] = SCALE[typography] ?? SCALE.t5
  return <span style={{ display: 'block', fontSize: size, lineHeight: `${lh}px`, fontWeight: WEIGHT[fontWeight] ?? 400, color }}>{children}</span>
}
