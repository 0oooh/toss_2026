import { motion } from 'framer-motion'
import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { BigCheck, HERO_BG } from '../ui/bits'
import { useDemo } from '../demo/store'
import { dayName, rangeLabel } from '../lib/format'
import { spring } from '../motion'
import { t } from '../theme'

export function Confirmed({ onNext }: { onNext: () => void }) {
  const { winner, fair } = useDemo()
  const when = winner ? `${dayName(winner.cand)} ${rangeLabel(winner.cand)}` : '회의 시간'
  const consented = fair && !fair.everyoneHappy ? `${fair.askees.map((p) => p.name).join(', ')}님도 좋다고 했어요.` : '모두 좋아하는 시간이에요.'

  return (
    <Screen center bg={HERO_BG} bottom={<CTA onClick={onNext}>캘린더에 저장하기</CTA>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <BigCheck />
        <div style={{ height: 24 }} />
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.default, delay: 0.22 }}>
          <Text typography="t2" fontWeight="bold" color={t.textStrong}>
            {when}로
            <br />
            정해졌어요
          </Text>
          <div style={{ height: 12 }} />
          <Text typography="t5" color={colors.grey700}>
            {consented}
            <br />
            6명 모두에게 알렸어요.
          </Text>
        </motion.div>
      </div>
    </Screen>
  )
}
