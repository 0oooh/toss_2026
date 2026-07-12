import { motion } from 'framer-motion'
import { Text } from '../ui/Text'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { CTA } from '../ui/CTA'
import { spring } from '../motion'
import { t } from '../theme'

// A page before the paint grid: pull busy times from the calendar (an objective
// source you can't inflate). Anything not on the calendar is painted next by
// hand — so calendar-less conflicts (a이 픽업, 컨디션) still get expressed.
export function CalendarSync({ onImport, onNext, onBack }: { onImport: () => void; onNext: () => void; onBack: () => void }) {
  return (
    <Screen
      onBack={onBack}
      bottom={
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <CTA
            onClick={() => {
              onImport()
              onNext()
            }}
          >
            캘린더 불러오기
          </CTA>
          <button onClick={onNext} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '10px 0' }}>
            <Text typography="t6" fontWeight="medium" color={colors.grey500}>
              캘린더 없이 직접 정할래요
            </Text>
          </button>
        </div>
      }
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.bounce}>
          <BigCalendar />
        </motion.div>
        <div style={{ height: 28 }} />
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.default, delay: 0.15 }}>
          <Text typography="t2" fontWeight="bold" color={t.textStrong}>
            바쁜 시간, 캘린더에서
            <br />
            가져올까요?
          </Text>
          <div style={{ height: 12 }} />
          <Text typography="t5" color={colors.grey600}>
            이미 잡힌 일정은 자동으로 막아드려요.
            <br />
            캘린더에 없는 건 다음에서 직접 칠하면 돼요.
          </Text>
        </motion.div>
      </div>
    </Screen>
  )
}

function BigCalendar() {
  return (
    <div style={{ width: 76, height: 76, borderRadius: 22, background: colors.blue50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
        <rect x="3.5" y="5" width="17" height="15.5" rx="4" stroke={colors.blue500} strokeWidth="2" />
        <path d="M3.5 9.5H20.5" stroke={colors.blue500} strokeWidth="2" />
        <path d="M8 3.5V6M16 3.5V6" stroke={colors.blue500} strokeWidth="2" strokeLinecap="round" />
        <circle cx="8.5" cy="14" r="1.4" fill={colors.blue500} />
        <circle cx="12" cy="14" r="1.4" fill={colors.blue500} />
        <circle cx="15.5" cy="14" r="1.4" fill={colors.blue400} />
      </svg>
    </div>
  )
}
