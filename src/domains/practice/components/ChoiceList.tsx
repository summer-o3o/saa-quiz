import type { Question } from '../../../data/schema'
import type { ChoiceReason } from '../../../shared/logic/choiceReason'
import { markFor } from '../../../shared/logic/grade'
import type { Highlights } from '../../../shared/logic/keywords'
import { cx } from '../../../shared/lib/cx'
import { ChoiceCard } from '../../../shared/components/question/ChoiceCard'

type ChoiceListProps = {
  q: Question
  picked: readonly string[]
  checked: boolean
  hl: Highlights | null
  reasons: Record<string, ChoiceReason | undefined>
  /** 맞음·틀림 움직임 */
  fun?: boolean
  /** 없으면 고를 수 없음 (다시 보기) */
  onPick?: (label: string) => void
  className?: string
}

/** 보기 카드 목록. 확인 뒤에는 형광펜·카드 아래 해설이 붙는다 */
export const ChoiceList = ({ q, picked, checked, hl, reasons, fun, onPick, className }: ChoiceListProps) => (
  <div className={cx('mt-5 space-y-3', className)} role="group" aria-label="보기">
    {q.choices.map((c) => (
      <ChoiceCard
        key={c.label}
        choice={c}
        multi={q.pick > 1}
        fun={fun}
        mark={markFor({ label: c.label, answer: q.answer, picked, checked })}
        marks={hl?.choices[c.label]?.keys}
        tone={hl?.choices[c.label]?.tone}
        stemKeys={hl?.stem}
        disabled={checked || !onPick}
        reason={reasons[c.label]}
        onClick={() => onPick?.(c.label)}
      />
    ))}
  </div>
)
