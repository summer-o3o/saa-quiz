import { cx } from '../../../shared/lib/cx'
import { formatKoreanDuration } from '../../../shared/lib/format'
import { examMessage } from '../../../shared/logic/phrases'
import type { SessionRecord } from '../../../store/progress'
import { Card } from '../../../shared/components/ui/Card'
import { CheckIcon, XIcon } from '../../../shared/components/ui/icons'

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-2xl bg-bg p-3">
    <dt className="text-muted">{label}</dt>
    <dd className="text-lg font-bold">{value}</dd>
  </div>
)

/** 점수 · 합격 여부 · 한마디 · 맞힌 수/시간/오답노트 */
export const ScoreCard = ({ rec, pass }: { rec: SessionRecord; pass: number }) => {
  const passed = pass <= rec.score
  return (
    <Card className="text-center">
      <p className="text-sm font-semibold text-muted">점수</p>
      <p className="text-4xl font-extrabold tabular-nums">{rec.score}%</p>
      <p className={cx('mt-2 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-bold', passed ? 'bg-ok-soft text-ok-ink' : 'bg-bad-soft text-bad-ink')}>
        {passed ? <CheckIcon className="size-4" /> : <XIcon className="size-4" />}
        합격 기준 {pass}% {passed ? '넘음' : '못 미침'}
      </p>
      <p className="mt-3 text-ink-2">{examMessage(rec.score, pass)}</p>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
        <Fact label="맞힌 수" value={`${rec.correct}/${rec.total}`} />
        <Fact label="걸린 시간" value={formatKoreanDuration(rec.durationMs)} />
        <Fact label="오답노트" value={`+${rec.noteAdded}`} />
      </dl>
    </Card>
  )
}
