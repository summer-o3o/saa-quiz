import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react'
import { useState } from 'react'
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
 *   바깥(어두운 부분)을 누르거나 손잡이를 아래로 끌면 작은 바로 접혀서 문제를 볼 수 있다. 작은 바를 누르면 다시 펼쳐진다.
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
  const drag = useDragControls()
  const g = grade(q.answer, picked)
  const firstWrong = g.wrongPicks[0]

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 80 || info.velocity.y > 500) setMini(true)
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
        className={cx('fixed inset-x-0 bottom-0 z-40 rounded-t-[1.5rem] shadow-[0_-8px_30px_rgba(0,0,0,0.15)] pb-safe', correct ? 'bg-ok-soft' : 'bg-bad-soft')}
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
        drag={compact ? false : 'y'}
        dragListener={false}
        dragControls={drag}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.9 }}
        onDragEnd={onDragEnd}
        className={cx(
          'fixed inset-x-0 bottom-0 z-40 rounded-t-[1.75rem] shadow-[0_-12px_40px_rgba(0,0,0,0.18)] pb-safe',
          correct ? 'bg-ok-soft' : 'bg-bad-soft',
        )}
      >
        <div className="mx-auto w-full max-w-[min(100%,90rem)] px-gutter">
          {/* 손잡이 + 머리글: 여기를 잡고 아래로 끌면 접힌다 */}
          <div className={cx('pt-2 pb-1', !compact && 'cursor-grab touch-none select-none')} onPointerDown={(e) => !compact && drag.start(e)}>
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
            <div className={cx('mt-2 overflow-y-auto overscroll-contain rounded-2xl bg-bg/85 p-4', open ? 'max-h-[min(62dvh,40rem)]' : 'max-h-[30dvh]')}>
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
