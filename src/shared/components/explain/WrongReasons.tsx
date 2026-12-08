import type { Question } from '../../../data/schema'
import { badKeysOf, choiceTextOf, missedLineOf } from '../../logic/explanation'
import type { GradeResult } from '../../logic/grade'
import type { Highlights } from '../../logic/keywords'
import { BadChips } from '../question/KeyChips'
import { Marked } from '../question/Marked'

type Props = { q: Question; hl: Highlights }

/** 오답 이유 한 줄: 빨간 칩 + → 이유 */
const WrongLine = ({ q, hl, label }: Props & { label: string }) => {
  const bad = badKeysOf({ q, hl, label })
  const why = q.explanation.wrong[label]
  return (
    <>
      <BadChips keys={bad} text={why} />→ <Marked text={why} marks={hl.stem} bad={bad} />
    </>
  )
}

/** 내가 고른 오답이 틀린 이유 (빨간 상자, 맨 위) */
export const MyWrongReasons = ({ q, hl, g }: Props & { g: GradeResult }) => (
  <section className="rounded-2xl bg-bad-soft p-4" aria-label="내가 고른 보기가 틀린 이유">
    {g.wrongPicks.map((l) => (
      <div key={l} className="not-first:mt-3">
        <p className="font-bold text-bad-ink">✕ 내가 고른 {l}가 틀린 이유</p>
        {choiceTextOf(q, l) && (
          <p className="mt-0.5 text-sm text-ink-2 line-clamp-2">
            <Marked text={choiceTextOf(q, l)} bad={badKeysOf({ q, hl, label: l })} />
          </p>
        )}
        <p className="mt-1">
          <WrongLine q={q} hl={hl} label={l} />
        </p>
      </div>
    ))}
    {g.missed.length > 0 && g.hits.length > 0 && <p className="mt-3 text-sm font-semibold text-bad-ink">{missedLineOf(g)}</p>}
  </section>
)

/** 나머지 오답 이유 */
export const OtherWrongReasons = ({ q, hl, labels, title }: Props & { labels: readonly string[]; title: string }) => (
  <section aria-label="오답 이유">
    <p className="font-bold text-ink-2">{title}</p>
    <ul className="mt-1.5 space-y-2">
      {labels.map((l) => (
        <li key={l} className="leading-relaxed">
          <span className="font-semibold text-bad-ink">✕ {l}</span>{' '}
          <span className="text-ink-2">
            <WrongLine q={q} hl={hl} label={l} />
          </span>
        </li>
      ))}
    </ul>
  </section>
)
