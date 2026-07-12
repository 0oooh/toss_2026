import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { Calendar } from '../ui/Calendar'
import { DEFAULT_DAYS, dateOf } from '../data/scenario'
import { useDemo } from '../demo/store'
import { spring, tween, pressable } from '../motion'
import { t } from '../theme'

const CARD = colors.grey50

// Group the picked day-offsets into consecutive runs and label them:
// [13,14,17,18,19] -> "7.13 ~ 7.14, 7.17 ~ 7.19".
function formatDays(days: number[]): string {
  if (!days.length) return '기간 선택'
  const sorted = [...days].sort((a, b) => a - b)
  const runs: [number, number][] = []
  for (const o of sorted) {
    const last = runs[runs.length - 1]
    if (last && o === last[1] + 1) last[1] = o
    else runs.push([o, o])
  }
  const label = (o: number) => {
    const { m, d } = dateOf(o)
    return `${m}.${d}`
  }
  return runs.map(([a, b]) => (a === b ? label(a) : `${label(a)} ~ ${label(b)}`)).join(', ')
}

const MIN_DUR = 30
const MAX_DUR = 180
function fmtDur(m: number) {
  const h = Math.floor(m / 60)
  const mm = m % 60
  if (h === 0) return `${mm}분`
  return mm === 0 ? `${h}시간` : `${h}시간 ${mm}분`
}

export function Create({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const demo = useDemo()
  const [name, setName] = useState('팀 회의')
  const [durMin, setDurMin] = useState(60)
  const [selected, setSelected] = useState<Set<number>>(() => new Set(DEFAULT_DAYS))
  const [sheet, setSheet] = useState(false)

  function confirmRange() {
    demo.setDays([...selected].sort((a, b) => a - b))
    setSheet(false)
  }

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <Screen onBack={onBack} bottom={<CTA onClick={onNext}>다음</CTA>}>
        <div style={{ height: 20 }} />
        <Text typography="t2" fontWeight="bold" color={t.textStrong}>
          어떤 회의인가요?
        </Text>
        <div style={{ height: 6 }} />
        <Text typography="t5" color={colors.grey700}>
          이름과 기간만 정하면 바로 시작해요.
        </Text>

        <div style={{ height: 36 }} />

        <Text typography="t7" fontWeight="semibold" color={t.textWeak}>
          회의 이름
        </Text>
        <div style={{ height: 8 }} />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: '100%', border: 'none', outline: 'none', background: CARD, borderRadius: 14, padding: '18px 18px', fontSize: 17, fontWeight: 600, color: t.textStrong }}
        />

        <div style={{ height: 14 }} />

        <div style={{ background: CARD, borderRadius: 14, padding: '4px 18px' }}>
          <StepperRow
            label="회의 길이"
            value={fmtDur(durMin)}
            onDec={() => setDurMin((v) => Math.max(MIN_DUR, v - 30))}
            onInc={() => setDurMin((v) => Math.min(MAX_DUR, v + 30))}
            canDec={durMin > MIN_DUR}
            canInc={durMin < MAX_DUR}
          />
          <div style={{ height: 1, background: colors.grey200 }} />
          <Row label="언제 안에서 정할까요" value={formatDays([...selected])} onClick={() => setSheet(true)} />
        </div>
      </Screen>

      <AnimatePresence>
        {sheet && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
            <motion.div
              onClick={() => setSheet(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={tween.fast}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.42)' }}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={spring.default}
              style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: '#fff', borderRadius: '24px 24px 0 0', padding: '10px 20px 24px', maxHeight: '86%', overflowY: 'auto' }}
            >
              <div style={{ width: 40, height: 4, borderRadius: 999, background: colors.grey200, margin: '0 auto 14px' }} />
            <Text typography="t3" fontWeight="bold" color={t.textStrong}>
              언제 안에서 정할까요?
            </Text>
            <div style={{ height: 4 }} />
            <Text typography="t6" color={colors.grey600}>
              가능한 날을 드래그해서 골라요 · 여러 구간도 돼요.
            </Text>
            <div style={{ height: 18 }} />
            <Calendar selected={selected} onChange={setSelected} />
            <div style={{ height: 18 }} />
              <CTA onClick={confirmRange}>이 날짜로 정하기</CTA>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

function StepperRow({ label, value, onDec, onInc, canDec, canInc }: { label: string; value: string; onDec: () => void; onInc: () => void; canDec: boolean; canInc: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 60 }}>
      <Text typography="t5" fontWeight="medium" color={t.textStrong}>
        {label}
      </Text>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <StepBtn sign="minus" onClick={onDec} disabled={!canDec} />
        <div style={{ minWidth: 66, textAlign: 'center' }}>
          <motion.div key={value} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={tween.fast}>
            <Text typography="t5" fontWeight="medium" color={t.textStrong}>
              {value}
            </Text>
          </motion.div>
        </div>
        <StepBtn sign="plus" onClick={onInc} disabled={!canInc} />
      </div>
    </div>
  )
}

function StepBtn({ sign, onClick, disabled }: { sign: 'minus' | 'plus'; onClick: () => void; disabled: boolean }) {
  const stroke = disabled ? colors.grey300 : colors.grey700
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.88 }}
      transition={pressable.transition}
      style={{ width: 30, height: 30, borderRadius: '50%', border: 'none', outline: 'none', WebkitTapHighlightColor: 'transparent', background: colors.grey200, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: disabled ? 'default' : 'pointer', padding: 0 }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3.5 8H12.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        {sign === 'plus' && <path d="M8 3.5V12.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />}
      </svg>
    </motion.button>
  )
}

function Row({ label, value, onClick }: { label: string; value: string; onClick?: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      transition={pressable.transition}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', minHeight: 60, background: 'transparent', border: 'none', outline: 'none', WebkitTapHighlightColor: 'transparent', padding: 0, cursor: onClick ? 'pointer' : 'default' }}
    >
      <Text typography="t5" fontWeight="medium" color={t.textStrong}>
        {label}
      </Text>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Text typography="t6" color={colors.grey600}>
          {value}
        </Text>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginLeft: 2 }}>
          <path d="M9 5L16 12L9 19" stroke={colors.grey300} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </motion.button>
  )
}
