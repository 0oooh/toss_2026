import { useRef } from 'react'

// Robust drag-to-paint for the grid. Captures the pointer on the container and
// hit-tests the cell under the pointer via elementFromPoint. To avoid MISSING
// cells on fast drags (pointermove is sampled, so it can jump over cells), we
// INTERPOLATE between the previous and current pointer position and hit-test
// along the line. Cells only need a `data-cell="<id>"` attribute.
export function usePaintDrag(isOn: (id: string) => boolean, setOn: (id: string, on: boolean) => void) {
  const mode = useRef<boolean | null>(null) // true = adding, false = removing
  const last = useRef<{ x: number; y: number } | null>(null)
  const seen = useRef<Set<string>>(new Set()) // cells already handled this drag

  const cellAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('[data-cell]')?.getAttribute('data-cell') ?? null

  const touch = (id: string | null) => {
    if (id == null || mode.current == null || seen.current.has(id)) return
    seen.current.add(id)
    setOn(id, mode.current)
  }

  const end = () => {
    mode.current = null
    last.current = null
    seen.current.clear()
  }

  return {
    onPointerDown: (e: React.PointerEvent) => {
      const id = cellAt(e.clientX, e.clientY)
      if (id == null) return
      mode.current = !isOn(id) // start on an empty cell = paint; on a filled one = erase
      seen.current = new Set()
      last.current = { x: e.clientX, y: e.clientY }
      touch(id)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // ignore
      }
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (mode.current == null) return
      const from = last.current ?? { x: e.clientX, y: e.clientY }
      const dx = e.clientX - from.x
      const dy = e.clientY - from.y
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8)) // sample every ~8px
      for (let i = 1; i <= steps; i++) touch(cellAt(from.x + (dx * i) / steps, from.y + (dy * i) / steps))
      last.current = { x: e.clientX, y: e.clientY }
    },
    onPointerUp: end,
    onPointerCancel: end,
    style: { touchAction: 'none' as const, userSelect: 'none' as const },
  }
}
