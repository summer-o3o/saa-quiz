import { sessionTitle } from '../../../shared/logic/stats'
import { chartX, chartY, CHART_VIEWBOX, CHART_WIDTH } from '../../../shared/logic/statsSeries'
import { useProgress, type SessionRecord } from '../../../store/progress'
import { Card } from '../../../shared/components/ui/Card'

/** 점수 꺾은선 + 합격선(점선) */
const ScoreChart = ({ recs, pass }: { recs: SessionRecord[]; pass: number }) => {
  const points = recs.map((r, i) => ({ id: r.id, x: chartX(i, recs.length), y: chartY(r.score) }))
  return (
    <svg viewBox={CHART_VIEWBOX} className="mt-3 w-full" role="img" aria-label="실전 점수 추이">
      <line x1="0" x2={CHART_WIDTH} y1={chartY(pass)} y2={chartY(pass)} className="stroke-ok" strokeDasharray="4 4" strokeWidth="1.5" />
      <polyline fill="none" className="stroke-primary" strokeWidth="3" strokeLinejoin="round" points={points.map((p) => `${p.x},${p.y}`).join(' ')} />
      {points.map((p) => (
        <circle key={p.id} cx={p.x} cy={p.y} r="4" className="fill-primary" />
      ))}
    </svg>
  )
}

const ScoreList = ({ recs, pass }: { recs: SessionRecord[]; pass: number }) => (
  <ul className="mt-3 space-y-1.5 text-sm">
    {[...recs].reverse().map((r) => (
      <li key={r.id} className="flex justify-between gap-2 border-t border-line pt-1.5">
        <span>{sessionTitle(r)}</span>
        <span className="tabular-nums">
          <b className={pass <= r.score ? 'text-ok-ink' : 'text-bad-ink'}>{r.score}%</b> <span className="text-muted">{new Date(r.finishedAt).toLocaleDateString('ko-KR')}</span>
        </span>
      </li>
    ))}
  </ul>
)

/** 세트별 점수 추이 (예전 하루 30문항 기록은 뺌) */
export const ScoreTrendCard = () => {
  const sessions = useProgress((s) => s.sessions)
  const pass = useProgress((s) => s.settings.passPercent)
  const recs = sessions.filter((s) => s.kind !== 'daily')
  return (
    <Card>
      <p className="font-bold">세트별 점수 추이</p>
      {recs.length === 0 && <p className="mt-2 text-sm text-muted">실전 세트를 풀면 여기에 점수가 쌓여요.</p>}
      {recs.length > 0 && (
        <>
          <ScoreChart recs={recs} pass={pass} />
          <p className="text-xs text-muted">점선 = 합격 기준 {pass}%</p>
          <ScoreList recs={recs} pass={pass} />
        </>
      )}
    </Card>
  )
}
