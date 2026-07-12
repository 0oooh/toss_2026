import { motion } from 'framer-motion'
import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { CheckCircle } from '../ui/bits'
import { useDemo } from '../demo/store'
import { dayName, rangeLabel } from '../lib/format'
import { spring } from '../motion'
import { t } from '../theme'

export function Answer({ onNext, onBack, onWiden }: { onNext: () => void; onBack: () => void; onWiden: () => void }) {
  const { winner, fair, mandatory, stuck, setRole } = useDemo()

  // Dead-end: no slot works for everyone required. If one mandatory person can't
  // make ANY time, name them — TO THE ORGANIZER ONLY — as an attendance fact, and
  // offer to drop them or widen the range. If it's a distributed conflict (no
  // single culprit), just offer to widen. Framing excuses, never blames, and the
  // blocker gets no "free up or be dropped" pressure.
  if (!winner || !fair) {
    const blocker = stuck[0] ?? null
    return (
      <Screen
        onBack={onBack}
        bottom={
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            {blocker ? (
              <>
                <CTA onClick={() => setRole(blocker.id, 'optional')}>{blocker.name}님 빼고 잡기</CTA>
                <button onClick={onWiden} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '10px 0' }}>
                  <Text typography="t6" fontWeight="medium" color={colors.grey500}>
                    기간 넓히기
                  </Text>
                </button>
              </>
            ) : (
              <CTA onClick={onWiden}>기간 넓히기</CTA>
            )}
          </div>
        }
      >
        <div style={{ height: 20 }} />
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.default, delay: 0.1 }}>
          <Text typography="t7" fontWeight="semibold" color={colors.grey500}>
            시간 찾기
          </Text>
          <div style={{ height: 8 }} />
          <Text typography="t1" fontWeight="bold" color={t.textStrong}>
            {blocker ? (
              <>
                {blocker.name}님은
                <br />이 기간엔 어려워요
              </>
            ) : (
              <>
                이 기간엔
                <br />
                모두 되는 시간이 없어요
              </>
            )}
          </Text>
          <div style={{ height: 14 }} />
          <Text typography="t5" color={colors.grey700}>
            {blocker ? `${blocker.name}님을 빼면 다른 분들끼리 잡을 수 있어요.` : '기간을 넓히거나, 직접 조율이 필요해요.'}
          </Text>
        </motion.div>
      </Screen>
    )
  }

  const c = winner.cand

  return (
    <Screen
      onBack={onBack}
      bottom={
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <CTA onClick={onNext}>{fair.everyoneHappy ? '이 시간으로 정할게요' : '한 분께 물어볼게요'}</CTA>
          <button onClick={onNext} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '10px 0' }}>
            <Text typography="t6" fontWeight="medium" color={colors.grey500}>
              다른 시간도 볼게요
            </Text>
          </button>
        </div>
      }
    >
      <div style={{ height: 20 }} />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.default, delay: 0.1 }}>
        <Text typography="t7" fontWeight="semibold" color={colors.blue500}>
          가장 좋은 시간
        </Text>
        <div style={{ height: 8 }} />
        <Text typography="t1" fontWeight="bold" color={t.textStrong}>
          {dayName(c)}
          <br />
          {rangeLabel(c)}
        </Text>
        <div style={{ height: 14 }} />
        <Text typography="t5" color={colors.grey700}>
          필수 멤버 {mandatory.length}명 모두 올 수 있어요.
        </Text>
      </motion.div>

      <div style={{ height: 28 }} />

      {fair.everyoneHappy ? (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring.default, delay: 0.3 }}
          style={{ display: 'flex', alignItems: 'center', gap: 12, background: colors.blue50, borderRadius: 16, padding: 18 }}
        >
          <CheckCircle size={28} />
          <div style={{ flex: 1 }}>
            <Text typography="t5" fontWeight="medium" color={t.textStrong}>
              모두 이 시간을 좋아해요
            </Text>
            <div style={{ height: 2 }} />
            <Text typography="t7" color={colors.grey600}>
              바로 확정해도 좋아요.
            </Text>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring.default, delay: 0.3 }}
          style={{ display: 'flex', alignItems: 'center', gap: 12, background: colors.grey50, borderRadius: 16, padding: 18 }}
        >
          <QuietPerson />
          <div style={{ flex: 1 }}>
            <Text typography="t5" fontWeight="medium" color={t.textStrong}>
              한 분이 조금 아쉬워해요
            </Text>
            <div style={{ height: 2 }} />
            <Text typography="t7" color={colors.grey600}>
              다른 후보는 안 맞아서요. 괜찮은지 한 번 물어볼까요?
            </Text>
          </div>
        </motion.div>
      )}
    </Screen>
  )
}

// The person who compromises is never named to the organizer — a neutral glyph
// stands in. The engine still knows who to route the private ask to; the
// organizer's view just doesn't point at anyone.
function QuietPerson() {
  return (
    <div style={{ width: 42, height: 42, borderRadius: '50%', background: colors.grey200, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8.6" r="3.7" fill={colors.grey500} />
        <path d="M5.4 19.2c0-3.65 2.95-6 6.6-6s6.6 2.35 6.6 6" fill={colors.grey500} />
      </svg>
    </div>
  )
}
