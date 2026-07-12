import { motion } from 'framer-motion'
import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { BigCheck, HERO_BG } from '../ui/bits'
import { spring } from '../motion'
import { t } from '../theme'

export function Done({ onNext }: { onNext: () => void }) {
  return (
    <Screen center bg={HERO_BG} bottom={<CTA onClick={onNext}>확인</CTA>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <BigCheck />
        <div style={{ height: 24 }} />
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.default, delay: 0.22 }}>
          <Text typography="t2" fontWeight="bold" color={t.textStrong}>
            다 알려줬어요!
          </Text>
          <div style={{ height: 12 }} />
          <Text typography="t5" color={colors.grey700}>
            시간이 정해지면
            <br />
            바로 알려드릴게요.
          </Text>
        </motion.div>
      </div>
    </Screen>
  )
}
