import { useState } from 'react'
import type { Question } from '../../../data/schema'
import { cx } from '../../../shared/lib/cx'
import { grade, markFor } from '../../../shared/logic/grade'
import { questionNumbers } from '../../../shared/logic/questionLabel'
import { reviewLineOf } from '../../../shared/logic/stats'
import { ChoiceCard } from '../../../shared/components/question/ChoiceCard'
import { ExplanationView } from '../../../shared/components/explain/ExplanationView'
import { MemoField } from '../../../shared/components/question/MemoField'
import { QuestionBody } from '../../../shared/components/question/QuestionBody'
import { Badge } from '../../../shared/components/ui/Badge'
import { CheckIcon, XIcon } from '../../../shared/components/ui/icons'
import { NoteAction } from './NoteAction'

const MAX_SERVICE_BADGES = 3

/** 접힌 줄: 맞음/틀림 · 번호 · 요약 · 문제 앞부분 · 태그 */
const ReviewSummary = ({ q, picked, n, correct }: { q: Question; picked: string[]; n: number; correct: boolean }) => (
  <>
    <span className={cx('grid size-8 shrink-0 place-items-center rounded-full text-white', correct ? 'bg-ok' : 'bg-bad')} aria-label={correct ? '맞음' : '틀림'}>
      {correct ? <CheckIcon className="size-5" /> : <XIcon className="size-5" />}
    </span>
    <span className="min-w-0 flex-1">
      <span className="text-sm font-semibold text-muted">
        {n}번 · {questionNumbers(q)} · {reviewLineOf({ correct, picked, answer: q.answer })}
      </span>
      <span className="mt-1 line-clamp-2 block">{q.stem}</span>
      <span className="mt-1.5 flex flex-wrap gap-1">
        {q.mismatch && <Badge tone="warn">PDF 정답과 다름</Badge>}
        {q.services.slice(0, MAX_SERVICE_BADGES).map((s) => (
          <Badge key={s}>{s}</Badge>
        ))}
      </span>
    </span>
  </>
)

/** 펼친 내용: 문제·보기(정답 표시)·해설·오답노트·메모 */
const ReviewDetail = ({ q, picked }: { q: Question; picked: string[] }) => (
  <div className="space-y-4 px-card pb-card">
    <QuestionBody q={q} />
    <div className="prose-q space-y-2.5">
      {q.choices.map((c) => (
        <ChoiceCard key={c.label} choice={c} multi={q.pick > 1} mark={markFor({ label: c.label, answer: q.answer, picked, checked: true })} disabled />
      ))}
    </div>
    <div className="rounded-2xl bg-bg p-4">
      <ExplanationView q={q} picked={picked} />
    </div>
    <div className="prose-q flex flex-wrap items-center gap-2">
      <NoteAction qid={q.id} />
    </div>
    <div className="prose-q">
      <MemoField qid={q.id} />
    </div>
  </div>
)

/** 결과 화면의 문제 하나 (펼치면 정답·해설·오답 이유) */
export const ReviewItem = ({ q, picked, n }: { q: Question; picked: string[]; n: number }) => {
  const [open, setOpen] = useState(false)
  const { correct } = grade(q.answer, picked)
  return (
    <li className="rounded-card bg-surface">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-start gap-3 p-card text-left">
        <ReviewSummary q={q} picked={picked} n={n} correct={correct} />
        <span className="shrink-0 text-sm text-muted">{open ? '접기' : '해설'}</span>
      </button>
      {open && <ReviewDetail q={q} picked={picked} />}
    </li>
  )
}
