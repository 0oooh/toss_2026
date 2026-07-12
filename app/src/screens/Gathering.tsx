import { AnimatePresence, motion } from 'framer-motion'
import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { Avatar, CheckCircle } from '../ui/bits'
import { spring, tween } from '../motion'
import { t } from '../theme'

// minjiDone reflects the participant phone's progress (the "server" flag).
export function Gathering({ onNext, onBack, minjiDone = false }: { onNext: () => void; onBack: () => void; minjiDone?: boolean }) {
  const people = [
    { name: '유나', color: colors.blue500, done: true },
    { name: '민지', color: colors.red400, done: minjiDone },
    { name: '준호', color: colors.green500, done: true },
    { name: '서연', color: colors.purple500, done: true },
    { name: '태경', color: colors.orange500, done: true },
    { name: '도윤', color: colors.teal500, done: true },
  ]
  const doneCount = people.filter((p) => p.done).length
  const allDone = doneCount === people.length

  return (
    <Screen
      onBack={onBack}
      bottom={
        <AnimatePresence mode="wait" initial={false}>
          {allDone ? (
            <motion.div key="cta" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring.default}>
              <CTA onClick={onNext}>결과 보기</CTA>
            </motion.div>
          ) : (
            <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={tween.fast} style={{ width: '100%', borderRadius: 14, padding: '15px 0', background: colors.grey100, textAlign: 'center' }}>
              <Text typography="t5" fontWeight="bold" color={colors.grey400}>
                민지님을 기다리고 있어요
              </Text>
            </motion.div>
          )}
        </AnimatePresence>
      }
    >
      <div style={{ height: 20 }} />
      <Text typography="t2" fontWeight="bold" color={t.textStrong}>
        답을 모으고 있어요
      </Text>
      <div style={{ height: 6 }} />
      <div style={{ display: 'flex', alignItems: 'baseline' }}>
        <Text typography="t5" color={colors.grey700}>
          6명 중&nbsp;
        </Text>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={doneCount}
            initial={{ opacity: 0, y: -9 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 9 }}
            transition={spring.default}
            style={{ display: 'inline-block', color: colors.blue500, fontWeight: 700, fontSize: 17, whiteSpace: 'nowrap' }}
          >
            {doneCount}명
          </motion.span>
        </AnimatePresence>
        <Text typography="t5" color={colors.grey700}>
          이 답했어요.
        </Text>
      </div>

      <div style={{ height: 24 }} />

      {people.map((p, idx) => (
        <motion.div
          key={p.name}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: p.done ? 1 : 0.45, y: 0 }}
          transition={{ ...spring.default, delay: 0.04 * idx }}
          style={{ display: 'flex', alignItems: 'center', padding: '10px 0' }}
        >
          <Avatar name={p.name} color={p.color} />
          <div style={{ flex: 1, marginLeft: 12 }}>
            <Text typography="t5" fontWeight="medium" color={t.textStrong}>
              {p.name}
            </Text>
          </div>
          <AnimatePresence mode="popLayout" initial={false}>
            {p.done ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={spring.bounce}
                style={{ display: 'flex', alignItems: 'center', gap: 5 }}
              >
                <CheckCircle />
                <Text typography="t7" fontWeight="semibold" color={colors.blue500}>
                  답했어요
                </Text>
              </motion.div>
            ) : (
              <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={tween.fast}>
                <Text typography="t7" color={colors.grey500}>
                  기다리는 중
                </Text>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </Screen>
  )
}
