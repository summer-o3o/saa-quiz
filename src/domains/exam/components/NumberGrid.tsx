import { cx } from '../../../shared/lib/cx'
import { answeredCount, isAnswered } from '../../../shared/logic/exam'
import type { ActiveSession } from '../../../store/progress'
import { FlagIcon } from '../../../shared/components/ui/icons'

/** 번호표 위: 푼 문제·안 푼 문제·깃발 수 */
const NumberLegend = ({ s }: { s: ActiveSession }) => {
  const answered = answeredCount(s)
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
      <span className="inline-flex items-center gap-1">
        <span className="inline-block size-3 rounded bg-primary" /> 푼 문제 {answered}
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="inline-block size-3 rounded border-2 border-line" /> 안 푼 문제 {s.qids.length - answered}
      </span>
      <span className="inline-flex items-center gap-1 text-warn-ink">
        <FlagIcon className="size-3.5" filled /> 다시 보기 {s.flags.length}
      </span>
    </div>
  )
}

/** 번호 하나 */
const NumberCell = ({ n, done, flag, current, onClick }: { n: number; done: boolean; flag: boolean; current: boolean; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={current ? 'step' : undefined}
    aria-label={`${n}번 ${done ? '푼 문제' : '안 푼 문제'}${flag ? ', 다시 보기' : ''}`}
    className={cx(
      'relative grid h-11 w-full place-items-center rounded-xl text-sm font-bold',
      done ? 'bg-primary text-on-primary' : 'border-2 border-line bg-bg text-ink-2',
      current && 'ring-[3px] ring-ink ring-offset-2 ring-offset-bg',
    )}
  >
    {n}
    {flag && <FlagIcon className="absolute -top-1 -right-1 size-4 rounded-sm bg-bg text-warn" filled />}
  </button>
)

/** 문제 번호표: 푼 것·안 푼 것·깃발·현재 문제를 구분 (색 + 모양 + 글자) */
export const NumberGrid = ({ s, onJump }: { s: ActiveSession; onJump: (i: number) => void }) => (
  <div>
    <NumberLegend s={s} />
    <ol className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5" aria-label="문제 번호표">
      {s.qids.map((id, i) => (
        <li key={id}>
          <NumberCell n={i + 1} done={isAnswered(s, id)} flag={s.flags.includes(id)} current={i === s.index} onClick={() => onJump(i)} />
        </li>
      ))}
    </ol>
  </div>
)
