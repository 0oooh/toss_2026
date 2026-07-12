import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { HERO_BG } from '../ui/bits'
import { t } from '../theme'

export function Intro({ onNext }: { onNext: () => void }) {
  return (
    <Screen center bg={HERO_BG} bottom={<CTA onClick={onNext}>시작하기</CTA>}>
      <ConvergeArt />
      <div style={{ height: 36 }} />
      <Text typography="t1" fontWeight="bold" color={t.textStrong}>
        여섯 명의 시간,
        <br />
        겹치는 곳을 찾아드려요
      </Text>
      <div style={{ height: 14 }} />
      <Text typography="t5" color={colors.grey700}>
        안 되는 시간만 알려주면 돼요.
        <br />
        모두에게 가장 좋은 때를 골라드릴게요.
      </Text>
    </Screen>
  )
}

function ConvergeArt() {
  const ys = [6, 30, 54, 78, 102]
  const barX = 4
  const barW = 212
  const bandX = 138
  const bandW = 30
  const gaps = [
    { row: 0, x: 44, w: 26 },
    { row: 1, x: 92, w: 22 },
    { row: 2, x: 182, w: 26 },
    { row: 3, x: 30, w: 20 },
    { row: 4, x: 96, w: 24 },
  ]
  return (
    <svg width="220" height="118" viewBox="0 0 220 118" fill="none">
      <rect x={bandX} y={-2} width={bandW} height={122} rx={12} fill={colors.blue50} />
      {ys.map((y, i) => (
        <g key={i}>
          <rect x={barX} y={y} width={barW} height={12} rx={6} fill={colors.grey200} />
          {gaps.filter((g) => g.row === i).map((g, gi) => (
            <rect key={gi} x={g.x} y={y} width={g.w} height={12} fill="#ffffff" />
          ))}
          <rect x={bandX} y={y} width={bandW} height={12} rx={6} fill={colors.blue500} />
        </g>
      ))}
    </svg>
  )
}
