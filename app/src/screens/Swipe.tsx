import { useRef, useState } from 'react'
import { animate, motion, useMotionValue, useSpring, useTransform, type MotionValue, type PanInfo } from 'framer-motion'
import { Text } from '../ui/Text'
import { colors } from '@toss/tds-colors'
import { Screen } from '../ui/Screen'
import { CTA } from '../ui/CTA'
import { dayName, fullDate, rangeLabel } from '../lib/format'
import { slotKey, type Candidate, type Rating } from '../types'
import { spring, ease } from '../motion'
import { t } from '../theme'

// Variant 1 (external arrows + labels). Real drag-to-swipe on framer-motion:
// the card follows the finger with rotation; a flick or a past-threshold drag
// throws it off-screen and the next card comes up, otherwise it springs back.
// Each swipe records a rating on the candidate for the real aggregation.
const CARD_W = 248
const CARD_H = 372
const OFFSET = 150
const STAGE_H = 472
const THRESHOLD = 96
const VELOCITY = 520

type Dir = 'up' | 'right' | 'down' | 'left'
const DIR_RATING: Record<Dir, Rating> = { up: 2, right: 1, left: -1, down: -2 }

export function Swipe({ candidates, onRate, onNext, onBack }: { candidates: Candidate[]; onRate: (key: string, r: Rating) => void; onNext: () => void; onBack: () => void }) {
  const [i, setI] = useState(0)
  const [liveDir, setLiveDir] = useState<Dir | null>(null)
  const dirRef = useRef<Dir | null>(null)
  const card = candidates[i]

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-220, 220], [-13, 13])
  // the peek card grows toward full size as the top card is dragged away
  const progress = useTransform<number, number>([x, y], ([lx, ly]) => Math.min(1, Math.hypot(lx, ly) / 130))
  const peekScale = useTransform(progress, [0, 1], [0.94, 1])
  const peekLift = useTransform(progress, [0, 1], [16, 4])

  function onDrag(_e: unknown, info: PanInfo) {
    const { x: ox, y: oy } = info.offset
    const d: Dir | null = Math.max(Math.abs(ox), Math.abs(oy)) < 30 ? null : Math.abs(ox) > Math.abs(oy) ? (ox > 0 ? 'right' : 'left') : oy > 0 ? 'down' : 'up'
    if (d !== dirRef.current) {
      dirRef.current = d
      setLiveDir(d)
    }
  }

  function onDragEnd(_e: unknown, info: PanInfo) {
    const { offset, velocity } = info
    const horiz = Math.abs(offset.x) > Math.abs(offset.y)
    const pastX = Math.abs(offset.x) > THRESHOLD || Math.abs(velocity.x) > VELOCITY
    const pastY = Math.abs(offset.y) > THRESHOLD || Math.abs(velocity.y) > VELOCITY
    let dir: Dir | null = null
    if (horiz && pastX) dir = offset.x > 0 ? 'right' : 'left'
    else if (!horiz && pastY) dir = offset.y > 0 ? 'down' : 'up'

    dirRef.current = null
    setLiveDir(null)
    if (dir) {
      onRate(slotKey(card.day, card.start), DIR_RATING[dir]) // record this candidate's rating
      const fly = { right: { x: 700, y: offset.y }, left: { x: -700, y: offset.y }, up: { x: offset.x, y: -900 }, down: { x: offset.x, y: 900 } }[dir]
      // wait for BOTH fly animations to actually finish before advancing +
      // resetting position, or the reset races the fly and the next card gets
      // flung off-screen (leaving only the empty peek card visible).
      Promise.all([
        animate(x, fly.x, { duration: 0.26, ease: ease.out }),
        animate(y, fly.y, { duration: 0.26, ease: ease.out }),
      ]).then(() => {
        if (i + 1 < candidates.length) {
          setI(i + 1)
          x.set(0)
          y.set(0)
        } else {
          onNext()
        }
      })
    } else {
      animate(x, 0, spring.quick)
      animate(y, 0, spring.quick)
    }
  }

  if (!card) {
    return (
      <Screen onBack={onBack} bottom={<CTA onClick={onNext}>다음</CTA>}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Text typography="t5" color={colors.grey500}>
            맞는 시간이 없어요
          </Text>
        </div>
      </Screen>
    )
  }

  return (
    <Screen onBack={onBack} padX={12}>
      <div style={{ height: 8 }} />
      <div style={{ display: 'flex', gap: 5 }}>
        {candidates.map((_, idx) => (
          <div key={idx} style={{ flex: 1, height: 4, borderRadius: 2, background: idx <= i ? t.primary : colors.grey200 }} />
        ))}
      </div>
      <div style={{ height: 12 }} />
      <div style={{ textAlign: 'center' }}>
        <Text typography="t7" fontWeight="semibold" color={colors.grey500}>
          {candidates.length}개 중 {i + 1}번째
        </Text>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
        <div style={{ position: 'relative', width: '100%', height: STAGE_H }}>
          <Cue dir="up" label="매우 좋아요" color={colors.blue500} active={liveDir === 'up'} progress={progress} pos={{ top: 8, left: '50%' }} />
          <Cue dir="right" label="좋아요" color={colors.blue500} active={liveDir === 'right'} progress={progress} pos={{ left: `calc(50% + ${OFFSET}px)`, top: '50%' }} vertical />
          <Cue dir="left" label="별로" color={colors.grey500} active={liveDir === 'left'} progress={progress} pos={{ left: `calc(50% - ${OFFSET}px)`, top: '50%' }} vertical />
          <Cue dir="down" label="매우 별로" color={colors.grey700} active={liveDir === 'down'} progress={progress} pos={{ bottom: 8, left: '50%' }} />

          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'relative', width: CARD_W, height: CARD_H }}>
              <motion.div style={{ ...cardVisual, background: colors.blue100, boxShadow: 'none', scale: peekScale, y: peekLift }} />
              <motion.div
                drag
                dragMomentum={false}
                dragElastic={1}
                onDrag={onDrag}
                onDragEnd={onDragEnd}
                style={{
                  ...cardVisual,
                  x,
                  y,
                  rotate,
                  background: t.primary,
                  boxShadow: '0 18px 40px rgba(49,130,246,0.32)',
                  cursor: 'grab',
                  touchAction: 'none',
                }}
              >
            <Text typography="t7" fontWeight="semibold" color="rgba(255,255,255,0.78)">
              이 시간 어때요?
            </Text>
            <div style={{ height: 16 }} />
            <Text typography="t6" fontWeight="semibold" color="rgba(255,255,255,0.88)">
              {fullDate(card.day)}
            </Text>
            <div style={{ height: 6 }} />
            <Text typography="t1" fontWeight="bold" color="#ffffff">
              {dayName(card)}
            </Text>
            <div style={{ height: 8 }} />
                <Text typography="t4" fontWeight="medium" color="rgba(255,255,255,0.92)">
                  {rangeLabel(card)}
                </Text>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </Screen>
  )
}

// card visuals only; positioning/centering is handled by the wrapper so the
// draggable card is free to use x/y/rotate without a transform conflict.
const cardVisual: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  borderRadius: 30,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  padding: 24,
}

// spring for the cue fade/shrink: stiff enough to track the drag in real time,
// soft enough that letting go / the next card restores it naturally.
const CUE_SPRING = { stiffness: 520, damping: 40 }

function Cue({ dir, label, color, pos, vertical, active, progress }: { dir: Dir; label: string; color: string; pos: React.CSSProperties; vertical?: boolean; active?: boolean; progress: MotionValue<number> }) {
  const rot = { up: 0, right: 90, down: 180, left: 270 }[dir]
  // the cue in the drag direction stays up and highlights; the others fade and
  // shrink in proportion to how far the card has been dragged.
  const opacity = useSpring(useTransform(progress, [0, 1], active ? [0.9, 1] : [0.85, 0.12]), CUE_SPRING)
  const scale = useSpring(useTransform(progress, [0, 1], active ? [1, 1.12] : [1, 0.8]), CUE_SPRING)
  return (
    <motion.div
      style={{
        position: 'absolute',
        ...pos,
        // centering lives in framer transform props (x/y) so it composes with
        // the animated scale — a CSS `transform` here would be overridden.
        x: '-50%',
        y: vertical ? '-50%' : 0,
        opacity,
        scale,
        display: 'flex',
        flexDirection: vertical ? 'column' : 'row',
        alignItems: 'center',
        gap: 3,
      }}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ transform: `rotate(${rot}deg)` }}>
        <path d="M9 4V14M4.5 8.5L9 4L13.5 8.5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ fontSize: 13, fontWeight: 700, color, whiteSpace: 'nowrap' }}>{label}</span>
    </motion.div>
  )
}
