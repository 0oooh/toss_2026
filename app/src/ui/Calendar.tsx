import { useRef, useState } from 'react'
import { colors } from '@toss/tds-colors'
import { offsetOfDate } from '../data/scenario'

// Toss-style month calendar. Selection is a set of day OFFSETS and can be
// disjoint. Each drag selects a CONTIGUOUS range from the pressed cell (anchor)
// to the cell under the pointer — computed by offset, so it flows across week
// rows correctly. Release, then drag elsewhere = a separate range. < > page
// months.
const WEEK = ['일', '월', '화', '수', '목', '금', '토']

function buildGrid(year: number, month: number) {
  const first = new Date(year, month, 1)
  const start = new Date(year, month, 1 - first.getDay())
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

export function Calendar({ selected, onChange }: { selected: Set<number>; onChange: (s: Set<number>) => void }) {
  const [view, setView] = useState({ y: 2026, m: 6 }) // July 2026
  const cells = buildGrid(view.y, view.m)

  const base = useRef<Set<number>>(new Set()) // selection snapshot at press
  const anchor = useRef<number | null>(null)
  const mode = useRef<'add' | 'erase' | null>(null)

  const offsetAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest('[data-cell]')
    return el ? Number(el.getAttribute('data-cell')) : null
  }
  const previewTo = (cur: number) => {
    const a = anchor.current
    if (a == null) return
    const lo = Math.min(a, cur)
    const hi = Math.max(a, cur)
    const next = new Set(base.current)
    for (let o = lo; o <= hi; o++) {
      if (mode.current === 'add') next.add(o)
      else next.delete(o)
    }
    onChange(next)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    const o = offsetAt(e.clientX, e.clientY)
    if (o == null) return
    base.current = new Set(selected)
    anchor.current = o
    mode.current = selected.has(o) ? 'erase' : 'add'
    previewTo(o)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // ignore
    }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (mode.current == null) return
    const o = offsetAt(e.clientX, e.clientY)
    if (o != null) previewTo(o)
  }
  const end = () => {
    mode.current = null
    anchor.current = null
  }

  const prev = () => setView((v) => (v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 }))
  const nextMonth = () => setView((v) => (v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 }))

  return (
    <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={end} onPointerCancel={end} style={{ userSelect: 'none', touchAction: 'none' }}>
      {/* month pager */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <MonthArrow dir="prev" onClick={prev} />
        <span style={{ fontSize: 17, fontWeight: 700, color: colors.grey900 }}>
          {view.y}.{String(view.m + 1).padStart(2, '0')}
        </span>
        <MonthArrow dir="next" onClick={nextMonth} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: `1px solid ${colors.grey100}`, paddingBottom: 4 }}>
        {WEEK.map((w) => (
          <div key={w} style={{ textAlign: 'center', fontSize: 13, fontWeight: 500, color: colors.grey400, padding: '6px 0' }}>
            {w}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginTop: 6 }}>
        {cells.map((d, i) => {
          const off = offsetOfDate(d)
          const col = i % 7
          const inMonth = d.getMonth() === view.m
          const sel = selected.has(off)
          const prevSel = col > 0 && selected.has(off - 1)
          const nextSel = col < 6 && selected.has(off + 1)
          const isStart = sel && !prevSel
          const isEnd = sel && !nextSel
          const single = isStart && isEnd
          const endpoint = isStart || isEnd
          const bandLeft = isStart ? '50%' : 0
          const bandRight = isEnd ? '50%' : 0
          return (
            <div key={i} style={{ position: 'relative', height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {sel && !single && <div style={{ position: 'absolute', top: 5, bottom: 5, left: bandLeft, right: bandRight, background: colors.blue50 }} />}
              <button
                data-cell={off}
                style={{
                  position: 'relative',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: 'none',
                  outline: 'none',
                  WebkitTapHighlightColor: 'transparent',
                  cursor: 'pointer',
                  background: endpoint ? colors.blue500 : 'transparent',
                  color: endpoint ? '#fff' : sel ? colors.blue600 : inMonth ? colors.grey900 : colors.grey300,
                  fontSize: 16,
                  fontWeight: sel ? 700 : 500,
                }}
              >
                {d.getDate()}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MonthArrow({ dir, onClick }: { dir: 'prev' | 'next'; onClick: () => void }) {
  const d = dir === 'prev' ? 'M15 5L8 12L15 19' : 'M9 5L16 12L9 19'
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ width: 32, height: 32, borderRadius: '50%', border: 'none', outline: 'none', background: colors.grey100, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, WebkitTapHighlightColor: 'transparent' }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d={d} stroke={colors.grey700} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
