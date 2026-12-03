import { motion } from 'motion/react'
import { useState } from 'react'
import type { Question } from '../data/schema'
import { cx } from '../lib/cx'
import { grade } from '../logic/grade'
import { ExplanationView, MismatchBox } from './Explanation'
import { CheckIcon, XIcon } from './ui'

/**
 * 확인 뒤 아래에서 올라오는 결과 시트.
 * - 맞음: 초록 + 칭찬 문구 + 정답 이유 + 오답 이유 + 계속
 * - 틀림: 빨강 + 격려 문구 + "정답은 ○예요" + 내가 고른 보기가 틀린 이유(맨 위) + 정답 이유 + 나머지 오답 + "오답노트에 넣었어요" + 계속
 * 좁은 화면: 처음엔 핵심만 보여 줘서 위쪽 보기(빨강·초록)를 같이 볼 수 있고, "해설 자세히"를 누르면 전체 해설이 펼쳐진다.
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
  const g = grade(q.answer, picked)
  const firstWrong = g.wrongPicks[0]

  return (
    <motion.section
      role="region"
      aria-label={correct ? '정답 결과' : '오답 결과'}
      aria-live="polite"
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      transition={{ duration: 0.28, ease: [0.2, 0.9, 0.3, 1] }}
      className={cx(
        'fixed inset-x-0 bottom-0 z-40 rounded-t-[1.75rem] shadow-[0_-12px_40px_rgba(0,0,0,0.18)] pb-safe',
        correct ? 'bg-ok-soft' : 'bg-bad-soft',
      )}
    >
      <div className="mx-auto w-full max-w-[min(100%,90rem)] px-gutter pt-4">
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
        </div>

        {!compact && (
          <div className={cx('mt-3 overflow-y-auto overscroll-contain rounded-2xl bg-bg/85 p-4', open ? 'max-h-[min(58dvh,36rem)]' : 'max-h-[30dvh]')}>
            {open ? (
              <ExplanationView q={q} picked={picked} showTags={false} />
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
              {open ? '해설 접기 ▲' : '해설 자세히 ▼'}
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

        <button
          type="button"
          onClick={onContinue}
          className={cx('mt-2 min-h-tap w-full rounded-2xl text-lg font-bold text-white active:scale-[0.99]', correct ? 'bg-ok' : 'bg-bad')}
        >
          {continueLabel}
        </button>
      </div>
    </motion.section>
  )
}
