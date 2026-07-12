import { colors } from '@toss/tds-colors'

// TDS Mobile type scale (measured from rendered @toss/tds-mobile). Use the Text
// component's `typography` prop — do NOT hardcode font sizes. For non-Text
// elements (inputs), match a token exactly.
//   t1 30/40  t2 26/35  t3 22/31  t4 20/29  t5 17/25.5  t6 15/22.5  t7 13/19.5
//   weights: regular 400 / medium 500 / semibold 600 / bold 700
// Icons: 24–40px (per the Apps-in-Toss guide).

// Semantic tokens for the scheduler, mapped onto the Toss palette.
export const t = {
  // reaction colors
  good: colors.blue500, // 좋아요
  soft: colors.yellow500, // 돼요, 근데 별로
  hard: colors.grey300, // 안 돼요 (unavailable)
  hardMandatory: colors.red500, // a mandatory person can't make it

  // surfaces / text
  bg: colors.grey50,
  card: '#ffffff',
  line: colors.grey200,
  textStrong: colors.grey900,
  text: colors.grey700,
  textWeak: colors.grey500,
  primary: colors.blue500,
} as const

export const levelColor = (level: 'good' | 'soft' | 'hard') =>
  level === 'good' ? t.good : level === 'soft' ? t.soft : t.hard
