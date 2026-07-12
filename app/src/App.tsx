import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Reorder, useDragControls } from 'framer-motion'
import { colors } from '@toss/tds-colors'
import { PhoneFrame } from './ui/PhoneFrame'
import { DemoProvider } from './demo/store'
import { OrganizerFlow } from './demo/OrganizerFlow'
import { ParticipantFlow } from './demo/ParticipantFlow'

const FW = 374
const FH = Math.round((FW * 900) / 420) // 801
const FONT = '"Toss Product Sans", -apple-system, BlinkMacSystemFont, "SF Pro KR", "Apple SD Gothic Neo", "Noto Sans KR", Roboto, "Helvetica Neue", Arial, sans-serif'
const TEXT_COL = 720

// ── Landing writeup is a small BLOCK editor (google-docs feel). The article is a
// list of typed blocks (소제목 h2 / 부제목 h3 / 내용 p / 이미지). A floating bar
// inserts blocks; drag the handle to reorder; images resize by corner handles.
// Everything autosaves to localStorage; 내보내기 copies JSON to bake into deploy.
type Block =
  | { id: string; kind: 'h2' | 'h3' | 'p'; html: string }
  | { id: string; kind: 'img'; src: string; width: number | null }

let _n = 0
const uid = () => `b${Date.now().toString(36)}${_n++}`

const DEFAULT_TITLE = '여섯 명의 시간을,<br>눈치 없이'
const DEFAULT_DECK =
  '여러 명이 회의 시간을 정할 때 진짜 어려운 건 시간표를 맞추는 일이 아니다. 서로 눈치를 보느라 솔직하게 답하지 못하는 것이다. 이 프로토타입은 그 지점을 다르게 풀었다.'
const DEFAULT_BLOCKS: Block[] = [
  { id: uid(), kind: 'h2', html: '왜 겹치는 시간은 정직하지 않을까' },
  { id: uid(), kind: 'p', html: "대부분의 도구는 각자의 가능 시간을 한 화면에 모아 공개한다. 편해 보이지만 문제가 두 겹이다. 첫째, 답이 '되냐 안 되냐' 한 칸뿐이라 '그냥 가기 싫은 시간'과 '진짜 안 되는 시간'이 뭉개진다. 둘째, 그 답이 서로에게 공개돼 눈치가 낀다. 그래서 곤란한 시간도 '나 하나 참으면 되지'로 '가능'에 표시되고, 그 양보는 아무에게도 안 보인 채 매번 가장 협조적인 사람이 손해를 본다. 화면 위 '겹치는 시간'은 정직한 신호가 아니라, 눈치와 순서가 만든 합의다." },
  { id: uid(), kind: 'h2', html: '그래서 고민을 두 번에 나눠 받았다' },
  { id: uid(), kind: 'p', html: "한 번에 다 묻지 않는다. 먼저 '절대 안 되는 시간'만 비공개로 받는다. 대부분은 캘린더에서 자동으로 채워지고, 없는 것만 손으로 칠한다. 남이 볼 수 없으니 눈치가 낄 자리도 없다. 그다음 도구가 겹치는 시간을 계산해 후보 세 개만 남기고, 각자 카드를 넘기며 선호만 표시한다. 격자를 훑을 필요가 없다. 시간을 고를 때는 다수결이 아니라 '가장 아쉬운 사람'을 기준으로 삼는다. 완벽한 시간이 없으면, 그 한 사람에게만 이름 없이 조용히 물어본다." },
  { id: uid(), kind: 'h2', html: '왜 이렇게 설계했나' },
  { id: uid(), kind: 'p', html: '핵심은 둘이다. 입력을 비공개로 받은 것, 그리고 다수가 아니라 가장 아쉬운 사람을 지킨 것. 공개는 서로에 대한 책임을 만들지만, 그 대가로 정직을 잃는다. 압력 아래서 사람은 진짜 선호를 숨기기 때문이다. 그래서 정직을 택했고, 가장 손해 보는 사람을 최대한 덜 아프게 하는 쪽으로 시간을 골랐다. 협조가 벌 받지 않는 자리를 만드는 것, 그게 이 도구가 하려는 일이다.' },
]

const CSS = `
.doc-h2{font-size:clamp(24px,4vw,30px);font-weight:700;line-height:1.35;color:#191F28;margin:0}
.doc-h3{font-size:20px;font-weight:700;line-height:1.4;color:#333D4B;margin:0}
.doc-p{font-size:17px;font-weight:400;line-height:1.6;color:#4E5968;margin:0}
.doc [contenteditable]:focus{outline:none}
.doc.editing [contenteditable]{outline:1.5px dashed #cfe0fb;outline-offset:4px;border-radius:5px}
.doc.editing [contenteditable]:hover,.doc.editing [contenteditable]:focus{outline-color:#8fbcff}
.doc.editing [contenteditable]:empty:before{content:attr(data-ph);color:#adb5bd}
.doc-img{max-width:100%;border-radius:12px;display:block;margin:0 auto}
.doc.editing .doc-img{cursor:pointer}
`
const marginFor: Record<Block['kind'], number> = { h2: 40, h3: 28, p: 14, img: 24 }
const phFor: Record<Block['kind'], string> = { h2: '소제목', h3: '부제목', p: '내용을 입력하세요', img: '' }

export default function App() {
  const [runId, setRunId] = useState(0)
  const [edit, setEdit] = useState(false)
  const [blocks, setBlocks] = useState<Block[]>(() => {
    try {
      const s = localStorage.getItem('land:blocks')
      return s ? (JSON.parse(s) as Block[]) : DEFAULT_BLOCKS
    } catch {
      return DEFAULT_BLOCKS
    }
  })

  const titleRef = useRef<HTMLHeadingElement>(null)
  const deckRef = useRef<HTMLParagraphElement>(null)
  const htmlMap = useRef<Record<string, string>>({}) // live text edits by block id
  const blocksRef = useRef(blocks)
  blocksRef.current = blocks
  const focusId = useRef<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (titleRef.current) titleRef.current.innerHTML = localStorage.getItem('land:title') ?? DEFAULT_TITLE
    if (deckRef.current) deckRef.current.innerHTML = localStorage.getItem('land:deck') ?? DEFAULT_DECK
  }, [])

  const flush = (bs: Block[]) => bs.map((b) => (b.kind !== 'img' && htmlMap.current[b.id] != null ? { ...b, html: htmlMap.current[b.id] } : b))
  const commit = (next: Block[]) => {
    blocksRef.current = next
    setBlocks(next)
    localStorage.setItem('land:blocks', JSON.stringify(next))
  }
  const saveText = () => {
    if (titleRef.current) localStorage.setItem('land:title', titleRef.current.innerHTML)
    if (deckRef.current) localStorage.setItem('land:deck', deckRef.current.innerHTML)
    localStorage.setItem('land:blocks', JSON.stringify(flush(blocksRef.current)))
  }

  const addBlock = (b: Block) => {
    const bs = flush(blocksRef.current)
    const at = focusId.current ? bs.findIndex((x) => x.id === focusId.current) : -1
    const next = [...bs]
    next.splice(at >= 0 ? at + 1 : next.length, 0, b)
    commit(next)
    focusId.current = b.id
  }
  const delBlock = (id: string) => commit(flush(blocksRef.current).filter((b) => b.id !== id))
  // live drag-reorder (framer keeps object identities, so text edits ride along)
  const onReorder = (next: Block[]) => {
    blocksRef.current = next
    setBlocks(next)
    localStorage.setItem('land:blocks', JSON.stringify(flush(next)))
  }

  const pickImage = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => addBlock({ id: uid(), kind: 'img', src: String(reader.result), width: null })
    reader.readAsDataURL(file)
  }

  const exportCopy = () => {
    const data = { title: titleRef.current?.innerHTML ?? '', deck: deckRef.current?.innerHTML ?? '', blocks: flush(blocksRef.current) }
    const json = JSON.stringify(data, null, 2)
    navigator.clipboard.writeText(json).then(
      () => alert('현재 글이 JSON으로 복사됐어요. 붙여주면 배포본에 반영할게요.'),
      () => alert('복사 실패 — 콘솔에 출력했어요.'),
    )
    // eslint-disable-next-line no-console
    console.log(json)
  }
  const reset = () => {
    if (!confirm('편집한 내용을 지우고 처음 글로 되돌릴까요?')) return
    localStorage.removeItem('land:title')
    localStorage.removeItem('land:deck')
    localStorage.removeItem('land:blocks')
    htmlMap.current = {}
    if (titleRef.current) titleRef.current.innerHTML = DEFAULT_TITLE
    if (deckRef.current) deckRef.current.innerHTML = DEFAULT_DECK
    commit(DEFAULT_BLOCKS.map((b) => ({ ...b, id: uid() })))
  }

  // ── image resize (corner handles, symmetric about the centered image) ──
  const [sel, setSel] = useState<HTMLImageElement | null>(null)
  const [rect, setRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const measure = (el: HTMLImageElement | null) => {
    if (!el) return setRect(null)
    const r = el.getBoundingClientRect()
    setRect({ left: r.left, top: r.top, width: r.width, height: r.height })
  }
  useEffect(() => {
    measure(sel)
    if (!sel) return
    const on = () => measure(sel)
    window.addEventListener('scroll', on, true)
    window.addEventListener('resize', on)
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement
      if (t === sel || t.closest('[data-resize]')) return
      setSel(null)
    }
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('scroll', on, true)
      window.removeEventListener('resize', on)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [sel])
  useEffect(() => {
    if (!edit) setSel(null)
  }, [edit])

  const onHandleDown = (e: React.PointerEvent) => {
    if (!sel) return
    e.preventDefault()
    e.stopPropagation()
    const r = sel.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const maxW = sel.parentElement?.clientWidth ?? 720
    const move = (ev: PointerEvent) => {
      const w = Math.max(80, Math.min(maxW, Math.round(2 * Math.abs(ev.clientX - cx))))
      sel.style.width = `${w}px`
      measure(sel)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      const id = sel.dataset.id
      const w = parseInt(sel.style.width, 10)
      if (id && w) commit(flush(blocksRef.current).map((b) => (b.id === id && b.kind === 'img' ? { ...b, width: w } : b)))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <>
      <style>{CSS}</style>
      <input ref={fileInput} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) pickImage(f); e.target.value = '' }} />
      <div className={`doc${edit ? ' editing' : ''}`} style={{ minHeight: '100dvh', background: '#fff', fontFamily: FONT, color: colors.grey800, WebkitFontSmoothing: 'antialiased' }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 20, background: 'rgba(255,255,255,0.8)', backdropFilter: 'saturate(180%) blur(10px)', borderBottom: `1px solid ${colors.grey100}` }}>
          <div style={{ maxWidth: 980, margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <BrandMark />
              <span style={{ fontSize: 18, fontWeight: 700, color: colors.grey900, letterSpacing: '-0.01em' }}>같이 정하기</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {!edit && <PillBtn onClick={() => setRunId((r) => r + 1)}>처음부터</PillBtn>}
              {/* editing is a local drafting tool — hidden in the deployed submission */}
              {import.meta.env.DEV && (
                <PillBtn onClick={() => setEdit((v) => !v)} accent={edit}>{edit ? '완료' : '편집'}</PillBtn>
              )}
            </div>
          </div>
        </header>

        <main style={{ maxWidth: 980, margin: '0 auto', padding: '64px 20px 160px' }}>
          <div style={{ maxWidth: TEXT_COL }}>
            <h1 ref={titleRef} contentEditable={edit} suppressContentEditableWarning onInput={saveText} style={{ fontSize: 'clamp(32px, 6vw, 48px)', fontWeight: 700, lineHeight: 1.25, letterSpacing: 'normal', color: colors.grey900, margin: 0 }} />
            <p ref={deckRef} contentEditable={edit} suppressContentEditableWarning onInput={saveText} style={{ fontSize: 19, fontWeight: 400, lineHeight: 1.6, color: colors.grey600, margin: '20px 0 0' }} />
          </div>

          <div style={{ marginTop: 40, background: colors.grey50, border: `1px solid ${colors.grey100}`, borderRadius: 28, padding: '40px 24px' }}>
            <p style={{ maxWidth: TEXT_COL, margin: '0 auto 30px', fontSize: 14, lineHeight: 1.6, color: colors.grey500, textAlign: 'center' }}>
              왼쪽은 회의를 여는 주최자, 오른쪽은 초대받은 참여자. 한쪽이 답하면 다른 쪽이 실시간으로 반응한다. 직접 만져보자.
            </p>
            <DemoProvider key={runId}>
              <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Column label="주최자 · 유나" color={colors.blue500}>
                  <PhoneFrame bare width={FW} height={FH}><OrganizerFlow /></PhoneFrame>
                </Column>
                <Column label="참여자 · 민지" color={colors.red400}>
                  <PhoneFrame bare width={FW} height={FH}><ParticipantFlow /></PhoneFrame>
                </Column>
              </div>
            </DemoProvider>
          </div>

          {/* block list — drag the grip to reorder (live displacement) */}
          <Reorder.Group as="div" axis="y" values={blocks} onReorder={onReorder} style={{ maxWidth: TEXT_COL, marginTop: 48 }}>
            {blocks.map((b) => (
              <BlockRow
                key={b.id}
                b={b}
                edit={edit}
                htmlMap={htmlMap}
                onSave={saveText}
                setFocus={(id) => (focusId.current = id)}
                onDelete={() => delBlock(b.id)}
                onSelImg={setSel}
              />
            ))}
          </Reorder.Group>

          {/* footer — repo link + context */}
          <footer style={{ maxWidth: TEXT_COL, marginTop: 72, paddingTop: 28, borderTop: `1px solid ${colors.grey100}`, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ fontSize: 14, color: colors.grey500 }}>Toss Product Designer Challenge 2026 · 여섯 명의 회의 시간 잡기</span>
            <a href="https://github.com/0oooh/toss_2026" target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 700, color: colors.grey700, textDecoration: 'none', background: colors.grey100, borderRadius: 999, padding: '9px 15px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.22-3.37-1.22-.46-1.18-1.11-1.5-1.11-1.5-.91-.63.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.79-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
              </svg>
              GitHub
            </a>
          </footer>
        </main>

        {/* image resize overlay */}
        {edit && rect && (
          <div style={{ position: 'fixed', left: rect.left, top: rect.top, width: rect.width, height: rect.height, border: `1.5px solid ${colors.blue500}`, boxSizing: 'border-box', pointerEvents: 'none', zIndex: 30 }}>
            {(['nw', 'ne', 'sw', 'se'] as const).map((c) => (
              <span
                key={c}
                data-resize
                onPointerDown={onHandleDown}
                style={{
                  position: 'absolute',
                  width: 12,
                  height: 12,
                  background: '#fff',
                  border: `1.5px solid ${colors.blue500}`,
                  borderRadius: 3,
                  pointerEvents: 'auto',
                  cursor: c === 'nw' || c === 'se' ? 'nwse-resize' : 'nesw-resize',
                  left: c[1] === 'w' ? -7 : undefined,
                  right: c[1] === 'e' ? -7 : undefined,
                  top: c[0] === 'n' ? -7 : undefined,
                  bottom: c[0] === 's' ? -7 : undefined,
                }}
              />
            ))}
          </div>
        )}

        {/* floating editor bar */}
        {edit && (
          <div style={{ position: 'fixed', left: '50%', bottom: 24, transform: 'translateX(-50%)', zIndex: 40, display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: `1px solid ${colors.grey200}`, borderRadius: 999, padding: 8, boxShadow: '0 8px 30px rgba(15,23,42,0.14)' }}>
            <BarBtn onClick={() => addBlock({ id: uid(), kind: 'h2', html: '' })}>소제목</BarBtn>
            <BarBtn onClick={() => addBlock({ id: uid(), kind: 'h3', html: '' })}>부제목</BarBtn>
            <BarBtn onClick={() => addBlock({ id: uid(), kind: 'p', html: '' })}>내용</BarBtn>
            <BarBtn onClick={() => fileInput.current?.click()}>이미지</BarBtn>
            <span style={{ width: 1, height: 20, background: colors.grey200, margin: '0 2px' }} />
            <BarBtn onClick={exportCopy}>내보내기</BarBtn>
            <BarBtn onClick={reset}>초기화</BarBtn>
          </div>
        )}
      </div>
    </>
  )
}

function BlockRow({ b, edit, htmlMap, onSave, setFocus, onDelete, onSelImg }: { b: Block; edit: boolean; htmlMap: React.MutableRefObject<Record<string, string>>; onSave: () => void; setFocus: (id: string) => void; onDelete: () => void; onSelImg: (el: HTMLImageElement) => void }) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={b}
      as="div"
      dragListener={false}
      dragControls={controls}
      style={{ position: 'relative', marginTop: marginFor[b.kind] }}
      whileDrag={{ scale: 1.015, boxShadow: '0 12px 32px rgba(15,23,42,0.16)', borderRadius: 10, cursor: 'grabbing', zIndex: 5 }}
    >
      {edit && (
        <span
          onPointerDown={(e) => controls.start(e)}
          title="끌어서 순서 바꾸기"
          style={{ position: 'absolute', left: -42, top: 0, display: 'flex', alignItems: 'center', padding: '4px 6px', cursor: 'grab', color: colors.grey300, touchAction: 'none' }}
        >
          <Grip />
        </span>
      )}
      {edit && (
        <button onClick={onDelete} title="삭제" style={{ position: 'absolute', right: -34, top: 0, border: 'none', background: 'transparent', cursor: 'pointer', color: colors.grey300, padding: 4 }}>
          <XMark />
        </button>
      )}
      {b.kind === 'img' ? (
        <img data-id={b.id} className="doc-img" src={b.src} alt="" onClick={edit ? (e) => onSelImg(e.currentTarget) : undefined} style={{ width: b.width ? `${b.width}px` : undefined }} />
      ) : (
        <BlockText b={b} edit={edit} htmlMap={htmlMap} onSave={onSave} onFocus={() => setFocus(b.id)} />
      )}
    </Reorder.Item>
  )
}

function BlockText({ b, edit, htmlMap, onSave, onFocus }: { b: Extract<Block, { kind: 'h2' | 'h3' | 'p' }>; edit: boolean; htmlMap: React.MutableRefObject<Record<string, string>>; onSave: () => void; onFocus: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (el && el.dataset.filled !== '1') {
      el.innerHTML = htmlMap.current[b.id] ?? b.html
      el.dataset.filled = '1'
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div
      ref={ref}
      className={`doc-${b.kind}`}
      data-ph={phFor[b.kind]}
      contentEditable={edit}
      suppressContentEditableWarning
      onFocus={onFocus}
      onInput={(e) => {
        htmlMap.current[b.id] = (e.currentTarget as HTMLElement).innerHTML
        onSave()
      }}
    />
  )
}

function PillBtn({ onClick, children, accent = false }: { onClick: () => void; children: ReactNode; accent?: boolean }) {
  return (
    <button onClick={onClick} style={{ border: 'none', background: accent ? colors.blue500 : colors.grey100, color: accent ? '#fff' : colors.grey700, borderRadius: 999, padding: '9px 16px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
      {children}
    </button>
  )
}

function BarBtn({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} style={{ border: 'none', background: 'transparent', color: colors.grey700, borderRadius: 999, padding: '8px 12px', fontSize: 14, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
      {children}
    </button>
  )
}

function Grip() {
  return (
    <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor">
      {[3, 8, 13].map((y) => [2, 8].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" />))}
    </svg>
  )
}
function XMark() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
  )
}

function BrandMark() {
  return (
    <span style={{ width: 24, height: 24, borderRadius: 7, background: colors.blue500, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <rect x="4" y="5.5" width="16" height="14.5" rx="3.5" stroke="#fff" strokeWidth="2" />
        <path d="M4 10H20" stroke="#fff" strokeWidth="2" />
        <path d="M8 3.5V6M16 3.5V6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  )
}

function Column({ label, color, children }: { label: string; color: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
        <span style={{ fontSize: 14, fontWeight: 700, color: colors.grey700 }}>{label}</span>
      </div>
      <div style={{ filter: 'drop-shadow(0 12px 32px rgba(15,23,42,0.10))' }}>{children}</div>
    </div>
  )
}
