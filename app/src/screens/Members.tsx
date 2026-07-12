import { motion } from 'framer-motion'
import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { Avatar } from '../ui/bits'
import { useDemo } from '../demo/store'
import { ORGANIZER_ID, people } from '../data/scenario'
import type { Role } from '../types'
import { spring } from '../motion'
import { t } from '../theme'

const PARTICIPANTS = people.filter((p) => p.id !== ORGANIZER_ID)

export function Members({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { roles, setRole } = useDemo()
  return (
    <Screen onBack={onBack} bottom={<CTA onClick={onNext}>다음</CTA>}>
      <div style={{ height: 20 }} />
      <Text typography="t2" fontWeight="bold" color={t.textStrong}>
        누가 참여하나요?
      </Text>
      <div style={{ height: 6 }} />
      <Text typography="t5" color={colors.grey700}>
        꼭 와야 하는 사람은 '필수'로 정해주세요.
      </Text>

      <div style={{ height: 24 }} />

      <div style={{ display: 'flex', alignItems: 'center', background: colors.blue50, borderRadius: 16, padding: '14px 16px' }}>
        <Avatar name="유나" color={colors.blue500} />
        <div style={{ flex: 1, marginLeft: 12 }}>
          <Text typography="t5" fontWeight="medium" color={t.textStrong}>
            유나
          </Text>
          <div style={{ marginTop: 1 }}>
            <Text typography="t7" fontWeight="medium" color={colors.blue600}>
              주최자 · 나
            </Text>
          </div>
        </div>
      </div>

      <div style={{ height: 26 }} />
      <Text typography="t7" fontWeight="semibold" color={colors.grey500}>
        함께할 사람
      </Text>
      <div style={{ height: 6 }} />

      {PARTICIPANTS.map((p) => (
        <div key={p.id} style={{ display: 'flex', alignItems: 'center', padding: '10px 0' }}>
          <Avatar name={p.name} color={p.color} />
          <div style={{ flex: 1, marginLeft: 12 }}>
            <Text typography="t5" fontWeight="medium" color={t.textStrong}>
              {p.name}
            </Text>
          </div>
          <RoleToggle id={p.id} role={roles[p.id]} onChange={(r) => setRole(p.id, r)} />
        </div>
      ))}
    </Screen>
  )
}

function RoleToggle({ id, role, onChange }: { id: string; role: Role; onChange: (r: Role) => void }) {
  const opts: { key: Role; label: string }[] = [
    { key: 'mandatory', label: '필수' },
    { key: 'optional', label: '선택' },
  ]
  return (
    <div style={{ display: 'flex', background: colors.grey100, borderRadius: 999, padding: 3 }}>
      {opts.map((o) => {
        const active = role === o.key
        return (
          <motion.button
            key={o.key}
            onClick={() => onChange(o.key)}
            whileTap={{ scale: 0.92 }}
            transition={spring.rapid}
            style={{ position: 'relative', border: 'none', outline: 'none', WebkitTapHighlightColor: 'transparent', background: 'transparent', padding: 0, cursor: 'pointer' }}
          >
            {/* the filled indicator slides between 필수/선택 via shared layout */}
            {active && <motion.div layoutId={`role-${id}`} transition={spring.quick} style={{ position: 'absolute', inset: 0, background: t.primary, borderRadius: 999 }} />}
            <div style={{ position: 'relative', minWidth: 48, padding: '6px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Text typography="t7" fontWeight="semibold" color={active ? '#fff' : colors.grey600}>
                {o.label}
              </Text>
            </div>
          </motion.button>
        )
      })}
    </div>
  )
}
