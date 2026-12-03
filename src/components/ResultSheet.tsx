import { motion } from 'motion/react'
import type { Question } from '../data/schema'
import { ExplanationView } from './Explanation'
import { CheckIcon, XIcon } from './ui'
import { cx } from '../lib/cx'

/**
 * 확인 뒤 아래에서 올라오는 결과 시트.
 * - 맞음: 초록 + 칭찬 문구 + 정답 이유 + 오답 이유 + 계속
 * - 틀림: 빨강 + 격려 문구 + "정답은 ○예요" + 내가 고른 보기가 틀린 이유(맨 위) + 정답 이유 + 나머지 오답 + "오답노트에 넣었어요" + 계속
 * compact=true(넓은 화면)면 해설은 옆 칸에 보여 주고 시트에는 머리글과 버튼만 둔다.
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
  const tone = correct ? 'ok' : 'bad'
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
          <div className="min-w-0">
            <p className={cx('text-xl font-extrabold', correct ? 'text-ok-ink' : 'text-bad-ink')}>
              <span className="sr-only">{correct ? '정답. ' : '오답. '}</span>
              {phrase}
            </p>
            {!correct && (
              <p className="font-semibold text-bad-ink">
                정답은 {q.answer.join(', ')}
                {q.answer.length > 1 ? '예요' : /[A-H]/.test(q.answer[0]) ? '예요' : '이에요'}
              </p>
            )}
          </div>
        </div>

        {!compact && (
          <div className="mt-3 max-h-[min(58dvh,36rem)] overflow-y-auto overscroll-contain rounded-2xl bg-bg/80 p-4">
            <ExplanationView q={q} picked={picked} showTags={false} />
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          {noteMsg ? (
            <p className={cx('font-semibold', tone === 'bad' ? 'text-bad-ink' : 'text-ok-ink')}>📒 {noteMsg}</p>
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
          autoFocus
          className={cx('mt-3 min-h-tap w-full rounded-2xl text-lg font-bold text-white active:scale-[0.99]', correct ? 'bg-ok' : 'bg-bad')}
        >
          {continueLabel}
        </button>
      </div>
    </motion.section>
  )
}
