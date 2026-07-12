import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Text } from '../ui/Text'
import { CTA } from '../ui/CTA'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { usePaintDrag } from '../ui/usePaintDrag'
import { CANDIDATE_HOURS, dateOf, GRID_HOURS, WEEKDAYS, weekdayOf } from '../data/scenario'
import { slotKey } from '../types'
import { pressable, spring, tween } from '../motion'
import { t } from '../theme'

// Home meeting timezone is Seoul (GMT+9). When "해외" is on we relabel the hour
// column to the person's local time (London, 9h behind) — but the painted cells
// stay Seoul-time, so a slot they block ("런던 5시") is exactly the right Seoul
// slot. The tool does the conversion; they never do the math.
const TZ_DIFF = 9
const localHour = (seoul: number) => (seoul - TZ_DIFF + 24) % 24

const PAGE = 5 // 월~금처럼 5일 기준; 더 길면 5일씩 건너뛰며 페이징
const GUTTER = 26 // hour-label column width
const EMPTY: Set<string> = new Set()

// `days` are the meeting range's day-offsets. `imported` are calendar events
// (locked, shown grey); `initial`/`onChange` carry the manually painted hard-no
// (dark). Both feed the real candidate math via the store.
export function Block({ onNext, onBack, days, initial, imported, onChange }: { onNext: () => void; onBack: () => void; days: number[]; initial?: Set<string>; imported?: Set<string>; onChange?: (blocked: Set<string>) => void }) {
  const cal = imported ?? EMPTY
  const [blocked, setBlocked] = useState<Set<string>>(() => new Set(initial ?? []))
  const [abroad, setAbroad] = useState(false)
  const [page, setPage] = useState(0)
  const [confirm, setConfirm] = useState(false)

  // If every candidate hour on every day is blocked, this person can't attend any
  // meeting time — warn before letting them proceed (guards a fat-fingered
  // full-grid drag from silently making them un-schedulable).
  const fullyBlocked = days.length > 0 && days.every((off) => CANDIDATE_HOURS.every((h) => blocked.has(slotKey(off, h)) || cal.has(slotKey(off, h))))
  const handleNext = () => (fullyBlocked ? setConfirm(true) : onNext())

  const pages = Math.max(1, Math.ceil(days.length / PAGE))
  const p = Math.min(page, pages - 1)
  const visible = days.slice(p * PAGE, p * PAGE + PAGE)

  const paint = usePaintDrag(
    (k) => blocked.has(k),
    (k, on) =>
      setBlocked((prev) => {
        const next = new Set(prev)
        if (on) next.add(k)
        else next.delete(k)
        return next
      }),
  )
  // report changes after commit (not inside the setState updater)
  useEffect(() => {
    onChange?.(blocked)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocked])

  const cols = `${GUTTER}px repeat(${visible.length}, 1fr)`

  return (
    <div style={{ position: 'relative', height: '100%' }}>
    <Screen onBack={onBack} padX={20} bottom={<CTA onClick={handleNext}>다음</CTA>}>
      <div style={{ height: 16 }} />
      <Text typography="t2" fontWeight="bold" color={t.textStrong}>
        언제가 안 되나요?
      </Text>
      <div style={{ height: 6 }} />
      <Text typography="t5" color={colors.grey700}>
        회의가 아예 안 되는 시간만 칠해 주세요.
      </Text>
      <div style={{ height: 24 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: colors.grey100, borderRadius: 999, padding: '7px 12px' }}>
          <Lock />
          <Text typography="t7" fontWeight="semibold" color={colors.grey600}>
            나만 볼 수 있어요
          </Text>
        </div>
        <button
          onClick={() => setAbroad((v) => !v)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: abroad ? colors.blue50 : colors.grey100, border: 'none', outline: 'none', borderRadius: 999, padding: '6px 10px 6px 12px', cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}
        >
          <Text typography="t7" fontWeight="bold" color={abroad ? colors.blue600 : colors.grey500}>
            해외
          </Text>
          <Switch on={abroad} />
        </button>
        {/* week pager as two round buttons, only when the range is over 5 days */}
        {pages > 1 && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <Arrow dir="prev" disabled={p === 0} onClick={() => setPage(p - 1)} />
            <Arrow dir="next" disabled={p >= pages - 1} onClick={() => setPage(p + 1)} />
          </div>
        )}
      </div>

      {/* timezone caption — always present (content swaps) so toggling never
          shifts the grid, but the reassurance is never lost */}
      <div style={{ height: 14 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 20 }}>
        <Globe />
        {abroad ? (
          <Text typography="t7" color={colors.grey600}>
            <b style={{ color: colors.blue600 }}>런던</b> 기준으로 칠해요 · 서울 시간엔 자동으로 맞춰드려요
          </Text>
        ) : (
          <Text typography="t7" color={colors.grey600}>
            <b style={{ color: colors.grey800 }}>서울</b> 시간 기준으로 칠해요
          </Text>
        )}
      </div>

      {cal.size > 0 && (
        <>
          <div style={{ height: 10 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <LegendSwatch color={colors.grey300} label="캘린더 일정" />
            <LegendSwatch color={colors.grey700} label="직접 칠한 시간" />
          </div>
        </>
      )}

      <div style={{ height: 22 }} />

      <div {...paint}>
        <div style={{ display: 'grid', gridTemplateColumns: cols, columnGap: 6, marginBottom: 8 }}>
          <div />
          {visible.map((off) => {
            const { m, d } = dateOf(off)
            return (
              <div key={off} style={{ textAlign: 'center' }}>
                <Text typography="t7" fontWeight="bold" color={t.textStrong}>
                  {WEEKDAYS[weekdayOf(off)]}
                </Text>
                <div style={{ marginTop: 1 }}>
                  <Text typography="t7" color={colors.grey400}>
                    {m}.{d}
                  </Text>
                </div>
              </div>
            )
          })}
        </div>

        {GRID_HOURS.map((h) => (
          <div key={h} style={{ display: 'grid', gridTemplateColumns: cols, columnGap: 6, marginBottom: 5, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: colors.grey400, textAlign: 'left' }}>{abroad ? localHour(h) : h}</span>
            {visible.map((off) => {
              const k = slotKey(off, h)
              // calendar events are locked (grey, not paintable); manual hard-no is dark
              if (cal.has(k)) {
                return <div key={k} style={{ height: 26, borderRadius: 7, background: colors.grey300 }} />
              }
              const on = blocked.has(k)
              return (
                <button
                  key={k}
                  data-cell={k}
                  style={{ position: 'relative', height: 26, borderRadius: 7, border: 'none', outline: 'none', cursor: 'pointer', background: colors.grey100, padding: 0, overflow: 'hidden', WebkitTapHighlightColor: 'transparent' }}
                >
                  {on && (
                    <motion.div
                      initial={{ scale: 0.7, opacity: 0.5 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={spring.quick}
                      style={{ position: 'absolute', inset: 0, background: colors.grey700, borderRadius: 7 }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </Screen>

      <AnimatePresence>
        {confirm && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 28 }}>
            <motion.div onClick={() => setConfirm(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={tween.fast} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.42)' }} />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={spring.default}
              style={{ position: 'relative', width: '100%', maxWidth: 320, background: '#fff', borderRadius: 20, padding: '26px 22px 18px', textAlign: 'center' }}
            >
              <Text typography="t4" fontWeight="bold" color={t.textStrong}>
                모든 시간을 막았어요
              </Text>
              <div style={{ height: 8 }} />
              <Text typography="t6" color={colors.grey600}>
                이대로면 이 회의에 참여할 수 없어요.
                <br />
                정말 계속할까요?
              </Text>
              <div style={{ height: 22 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <CTA onClick={onNext}>이대로 계속하기</CTA>
                <button onClick={() => setConfirm(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '10px 0', WebkitTapHighlightColor: 'transparent' }}>
                  <Text typography="t6" fontWeight="semibold" color={colors.grey500}>
                    다시 볼게요
                  </Text>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Arrow({ dir, disabled, onClick }: { dir: 'prev' | 'next'; disabled: boolean; onClick: () => void }) {
  const d = dir === 'prev' ? 'M15 5L8 12L15 19' : 'M9 5L16 12L9 19'
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.9 }}
      transition={pressable.transition}
      style={{ width: 32, height: 32, borderRadius: '50%', border: 'none', outline: 'none', background: colors.grey100, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.4 : 1, padding: 0, WebkitTapHighlightColor: 'transparent' }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d={d} stroke={colors.grey700} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.button>
  )
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <span style={{ width: 12, height: 12, borderRadius: 4, background: color }} />
      <Text typography="t7" color={colors.grey600}>
        {label}
      </Text>
    </div>
  )
}

function Switch({ on }: { on: boolean }) {
  return (
    <div style={{ width: 34, height: 20, borderRadius: 999, background: on ? colors.blue500 : colors.grey300, position: 'relative', transition: 'background 0.15s' }}>
      <div style={{ position: 'absolute', top: 2, left: on ? 16 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left 0.15s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </div>
  )
}

function Globe() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6.2" stroke={colors.grey500} strokeWidth="1.3" />
      <path d="M2 8h12M8 1.8c1.8 2 1.8 10.4 0 12.4M8 1.8c-1.8 2-1.8 10.4 0 12.4" stroke={colors.grey500} strokeWidth="1.1" />
    </svg>
  )
}

function Lock() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
      <rect x="2.5" y="6" width="9" height="6.5" rx="1.6" fill={colors.grey500} />
      <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" stroke={colors.grey500} strokeWidth="1.4" fill="none" />
    </svg>
  )
}
