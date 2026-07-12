import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { Avatar, CalendarIcon, HERO_BG } from '../ui/bits'
import { t } from '../theme'

export function Invite({ onNext }: { onNext: () => void }) {
  return (
    <Screen center bg={HERO_BG} bottom={<CTA onClick={onNext}>시작하기</CTA>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <Avatar name="유나" color={colors.blue500} size={64} />
        <div style={{ height: 22 }} />
        <Text typography="t2" fontWeight="bold" color={t.textStrong}>
          유나님이 회의 시간을
          <br />
          정하고 있어요
        </Text>
        <div style={{ height: 12 }} />
        <Text typography="t5" color={colors.grey700}>
          안 되는 시간만 알려주면 돼요.
        </Text>

        <div style={{ height: 28 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 18, boxShadow: '0 6px 22px rgba(0, 0, 0, 0.07)', padding: '16px 20px' }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: colors.blue50, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CalendarIcon />
          </div>
          <div style={{ textAlign: 'left' }}>
            <Text typography="t5" fontWeight="semibold" color={t.textStrong}>
              팀 회의
            </Text>
            <div style={{ height: 2 }} />
            <Text typography="t7" color={colors.grey600}>
              1시간 · 이번 주
            </Text>
          </div>
        </div>
      </div>
    </Screen>
  )
}
