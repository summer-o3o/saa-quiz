import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import type { Question } from '../data/schema'
import { cx } from '../lib/cx'
import { grade } from '../logic/grade'
import { ExplanationView, MismatchBox } from './Explanation'
import { CheckIcon, XIcon } from './ui'

/** 해설 위에 다시 보여 주는 문제와 보기 (정답 ✓, 내가 고른 오답 ✕) */
function QuestionRecap({ q, picked }: { q: Question; picked: string[] }) {
  return (
    <section className="prose-q rounded-2xl bg-surface p-4" aria-label="문제와 보기">
      <p className="text-sm font-bold text-muted">문제 · {q.numbers.map((n) => `Q${n}`).join(' = ')}</p>
      <p className="mt-1 whitespace-pre-line leading-relaxed">{q.stem}</p>
      <ul className="mt-3 space-y-1.5">
        {q.choices.map((c) => {
          const isAnswer = q.answer.includes(c.label)
          const isMine = picked.includes(c.label)
          return (
            <li
              key={c.label}
              className={cx(
                'rounded-xl px-3 py-2 text-[0.95rem] leading-relaxed',
                isAnswer ? 'bg-ok-soft text-ok-ink' : isMine ? 'bg-bad-soft text-bad-ink' : 'text-ink-2',
              )}
            >
              <b>
                {isAnswer ? '✓ ' : isMine ? '✕ ' : ''}
                {c.label}.
              </b>{' '}
              <span className="whitespace-pre-line">{c.text}</span>
              {isMine && <span className="ml-1 text-xs font-bold">(내가 고름)</span>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/**
 * 확인 뒤 아래에서 올라오는 결과 시트.
 * - 맞음: 초록 + 칭찬 문구 + 정답 이유 + 오답 이유 + 계속
 * - 틀림: 빨강 + 격려 문구 + "정답은 ○예요" + 내가 고른 보기가 틀린 이유(맨 위) + 정답 이유 + 나머지 오답 + "오답노트에 넣었어요" + 계속
 * 좁은 화면: 처음엔 핵심만 보여 주고, "해설 자세히"를 누르면 문제·보기 + 전체 해설이 펼쳐진다.
 *   위로 쓸면 높이가 손가락을 따라 늘어나며 문제·보기 + 전체 해설로 바뀐다. 아래로 쓸면 줄어들다가 작은 바로 접힌다.
 *   바깥(어두운 부분)을 눌러도 접힌다. 작은 바를 누르면 다시 펼쳐진다.
 * 넓은 화면(compact): 해설은 옆 칸에 보여 주고 시트에는 머리글과 버튼만 둔다.
 */
export function ResultSheet({
  q,
  picked,
  correct,
  phrase,
  noteMsg,
  onAddNote,
  inNote,
  onContinue,
  compact,
  continueLabel = '계속',
}: {
  q: Question
  picked: string[]
  correct: boolean
  phrase: string
  noteMsg?: string
  onAddNote?: () => void
  inNote: boolean
  onContinue: () => void
  compact: boolean
  continueLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const [mini, setMini] = useState(false)
  const g = grade(q.answer, picked)
  const firstWrong = g.wrongPicks[0]

  // 손가락으로 끌기: 위로 쓸면 해설이 펼쳐지며 높이가 손가락을 따라 늘어나고, 아래로 쓸면 줄어들다가 접힌다.
  const boxRef = useRef<HTMLDivElement>(null)
  const [dragH, setDragH] = useState<number | null>(null)
  const [dragY, setDragY] = useState(0)
  const gesture = useRef<{ startY: number; startH: number; wasOpen: boolean; moved: boolean } | null>(null)

  const onGestureStart = (e: RPointerEvent) => {
    if (compact || !boxRef.current) return
    gesture.current = { startY: e.clientY, startH: boxRef.current.getBoundingClientRect().height, wasOpen: open, moved: false }
    const maxH = Math.min(window.innerHeight * 0.72, 44 * 16)
    const minH = 96
    let lastDy = 0
    const move = (ev: PointerEvent) => {
      const st = gesture.current
      if (!st) return
      const dy = ev.clientY - st.startY
      lastDy = dy
      if (!st.moved && Math.abs(dy) < 8) return
      st.moved = true
      if (dy < 0) {
        // 위로: 해설로 바꾸고 높이를 늘린다
        if (!st.wasOpen) setOpen(true)
        setDragY(0)
        setDragH(Math.min(maxH, st.startH - dy))
      } else if (st.wasOpen) {
        // 펼친 상태에서 아래로: 높이를 줄이다가 더 내리면 시트를 내린다
        const h = st.startH - dy
        setDragH(Math.max(minH, h))
        setDragY(h < minH ? minH - h : 0)
      } else {
        setDragY(dy)
      }
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      const st = gesture.current
      gesture.current = null
      setDragH(null)
      setDragY(0)
      if (!st || !st.moved) return
      const dy = lastDy
      if (dy < -40) setOpen(true)
      else if (st.wasOpen) {
        if (st.startH - dy < minH * 0.8) setMini(true)
        else if (dy > st.startH * 0.35) setOpen(false)
      } else {
        setOpen(false)
        if (dy > 80) setMini(true)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  // 작은 바에서 위로 쓸면 해설까지 바로 펼친다
  const onMiniSwipe = (e: RPointerEvent) => {
    const startY = e.clientY
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (ev.clientY - startY < -30) {
        setOpen(true)
        setMini(false)
      }
    }
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  const continueBtn = (
    <button
      type="button"
      onClick={onContinue}
      className={cx('min-h-tap w-full rounded-2xl text-lg font-bold text-white active:scale-[0.99]', correct ? 'bg-ok' : 'bg-bad')}
    >
      {continueLabel}
    </button>
  )

  // 접힌 상태: 결과 한 줄 + 해설 다시 보기 + 계속
  if (!compact && mini) {
    return (
      <motion.section
        role="region"
        aria-label={correct ? '정답 결과' : '오답 결과'}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        onPointerDown={onMiniSwipe}
        className={cx('fixed inset-x-0 bottom-0 z-40 touch-none select-none rounded-t-[1.5rem] shadow-[0_-8px_30px_rgba(0,0,0,0.15)] pb-safe', correct ? 'bg-ok-soft' : 'bg-bad-soft')}
      >
        <div className="mx-auto w-full max-w-[min(100%,90rem)] px-gutter pt-2">
          <button type="button" onClick={() => setMini(false)} className="flex min-h-11 w-full items-center gap-2 text-left" aria-label="해설 다시 펼치기">
            <span className={cx('grid size-7 shrink-0 place-items-center rounded-full text-white', correct ? 'bg-ok' : 'bg-bad')} aria-hidden>
              {correct ? <CheckIcon className="size-4" /> : <XIcon className="size-4" />}
            </span>
            <span className={cx('min-w-0 flex-1 truncate font-bold', correct ? 'text-ok-ink' : 'text-bad-ink')}>
              {correct ? '정답' : `오답 · 정답은 ${q.answer.join(', ')}`}
            </span>
            <span className={cx('shrink-0 text-sm font-semibold', correct ? 'text-ok-ink' : 'text-bad-ink')}>해설 보기 ▲</span>
          </button>
          <div className="mt-1">{continueBtn}</div>
        </div>
      </motion.section>
    )
  }

  return (
    <>
      <AnimatePresence>
        {!compact && (
          <motion.div
            key="dim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/25"
            onClick={() => setMini(true)}
            aria-hidden
          />
        )}
      </AnimatePresence>
      <motion.section
        role="region"
        aria-label={correct ? '정답 결과' : '오답 결과'}
        aria-live="polite"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.28, ease: [0.2, 0.9, 0.3, 1] }}
        style={dragY ? { translate: `0 ${dragY}px` } : undefined}
        className={cx(
          'fixed inset-x-0 bottom-0 z-40 rounded-t-[1.75rem] shadow-[0_-12px_40px_rgba(0,0,0,0.18)] pb-safe',
          correct ? 'bg-ok-soft' : 'bg-bad-soft',
        )}
      >
        <div className="mx-auto w-full max-w-[min(100%,90rem)] px-gutter">
          {/* 손잡이 + 머리글: 위로 쓸면 해설이 펼쳐지고, 아래로 쓸면 줄어들다 접힌다 */}
          <div className={cx('pt-2 pb-1', !compact && 'cursor-grab touch-none select-none')} onPointerDown={onGestureStart}>
            {!compact && <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-ink/20" aria-hidden />}
            <div className="flex items-center gap-3">
              <span className={cx('grid size-11 shrink-0 place-items-center rounded-full text-white', correct ? 'bg-ok' : 'bg-bad')} aria-hidden>
                {correct ? <CheckIcon className="size-6" draw /> : <XIcon className="size-6" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cx('text-xl font-extrabold', correct ? 'text-ok-ink' : 'text-bad-ink')}>
                  <span className="sr-only">{correct ? '정답. ' : '오답. '}</span>
                  {phrase}
                </p>
                {!correct && <p className="font-semibold text-bad-ink">정답은 {q.answer.join(', ')}예요</p>}
              </div>
              {!compact && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setMini(true)}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-bg/60 text-ink-2"
                  aria-label="결과 접기"
                >
                  ▼
                </button>
              )}
            </div>
          </div>

          {!compact && (
            <div
              ref={boxRef}
              onPointerDown={open ? undefined : onGestureStart}
              style={dragH !== null ? { height: dragH, maxHeight: 'none' } : undefined}
              className={cx(
                'mt-2 overflow-y-auto overscroll-contain rounded-2xl bg-bg/85 p-4',
                open ? 'max-h-[min(72dvh,44rem)]' : 'max-h-[30dvh] touch-none select-none',
                dragH === null && 'transition-[max-height] duration-200',
              )}
            >
              {open ? (
                <div className="space-y-4">
                  <QuestionRecap q={q} picked={picked} />
                  <ExplanationView q={q} picked={picked} showTags={false} />
                </div>
              ) : (
                <div className="prose-q space-y-2">
                  {q.mismatch && <MismatchBox q={q} />}
                  {firstWrong ? (
                    <p>
                      <b className="text-bad-ink">✕ 내가 고른 {firstWrong}</b> → {q.explanation.wrong[firstWrong]}
                    </p>
                  ) : !correct && g.missed.length ? (
                    <p className="font-semibold text-bad-ink">
                      {g.hits.length ? `맞힌 정답 ${g.hits.join(', ')} · ` : ''}놓친 정답 {g.missed.join(', ')}
                    </p>
                  ) : null}
                  <p>
                    <b className="text-ok-ink">✓ 정답 {q.answer.join(', ')}</b> → {q.explanation.correct[0]}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            {!compact && (
              <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={cx('min-h-11 rounded-xl bg-bg/70 px-3 font-semibold', correct ? 'text-ok-ink' : 'text-bad-ink')}>
                {open ? '해설 접기 ▲' : '문제·해설 자세히 ▼'}
              </button>
            )}
            {noteMsg ? (
              <p className={cx('font-semibold', correct ? 'text-ok-ink' : 'text-bad-ink')}>📒 {noteMsg}</p>
            ) : onAddNote && !inNote ? (
              <button type="button" onClick={onAddNote} className="min-h-11 rounded-xl bg-bg/70 px-3 font-semibold text-ink-2">
                + 오답노트에 넣기
              </button>
            ) : inNote ? (
              <p className="font-semibold text-ink-2">📒 오답노트에 있어요</p>
            ) : null}
          </div>

          <div className="mt-2">{continueBtn}</div>
        </div>
      </motion.section>
    </>
  )
}
