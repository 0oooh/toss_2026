import { Text } from '../ui/Text'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { t } from '../theme'
import { HERO_BG } from '../ui/bits'

// A calm waiting screen for the participant between hand-offs.
export function Waiting({ title, sub }: { title: string; sub: string }) {
  return (
    <Screen center bg={HERO_BG}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <Dots />
        <div style={{ height: 24 }} />
        <Text typography="t3" fontWeight="bold" color={t.textStrong}>
          {title}
        </Text>
        <div style={{ height: 10 }} />
        <Text typography="t5" color={colors.grey600}>
          {sub}
        </Text>
      </div>
    </Screen>
  )
}

function Dots() {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: colors.blue500,
            opacity: 0.35,
            animation: `dot 1.2s ${i * 0.15}s infinite ease-in-out`,
          }}
        />
      ))}
      <style>{`@keyframes dot { 0%,100%{opacity:.25;transform:translateY(0)} 40%{opacity:1;transform:translateY(-4px)} }`}</style>
    </div>
  )
}
