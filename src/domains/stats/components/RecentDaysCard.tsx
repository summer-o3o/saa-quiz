import { useMemo } from 'react'
import { useNow } from '../../../shared/hooks/useNow'
import { percentOf } from '../../../shared/logic/stats'
import { lastDays, type DayBar } from '../../../shared/logic/statsSeries'
import { useProgress } from '../../../store/progress'
import { Card } from '../../../shared/components/ui/Card'

const DAYS_SHOWN = 14
/** 막대 높이 최소 기준 (조금 푼 날도 너무 높게 안 보이게) */
const MIN_BAR_SCALE = 10

const DayBars = ({ bars }: { bars: DayBar[] }) => {
  const max = Math.max(MIN_BAR_SCALE, ...bars.map((d) => d.answered))
  return (
    <>
      <div className="mt-4 grid h-44 grid-cols-14 items-end gap-1" role="img" aria-label={`최근 ${DAYS_SHOWN}일 푼 문제 수`}>
        {bars.map((d) => (
          <div key={d.k} className="flex h-full flex-col items-center justify-end gap-1">
            <span className="text-[0.62rem] tabular-nums text-muted">{d.answered > 0 && percentOf(d.correct, d.answered)}</span>
            <div className="w-full rounded-t-md bg-primary" style={{ height: `${(d.answered / max) * 100}%`, minHeight: d.answered ? 4 : 0 }} title={`${d.label} ${d.answered}문제`} />
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-14 gap-1 text-center text-[0.6rem] text-muted">
        {bars.map((d, i) => (
          <span key={d.k}>{i % 2 === 1 && d.label}</span>
        ))}
      </div>
    </>
  )
}

const DayTable = ({ bars }: { bars: DayBar[] }) => (
  <table className="mt-4 w-full text-sm">
    <thead className="text-left text-muted">
      <tr>
        <th className="py-1 font-semibold">날짜</th>
        <th className="font-semibold">푼 수</th>
        <th className="font-semibold">정답률</th>
        <th className="font-semibold">XP</th>
      </tr>
    </thead>
    <tbody>
      {bars
        .filter((d) => d.answered)
        .reverse()
        .map((d) => (
          <tr key={d.k} className="border-t border-line">
            <td className="py-1.5">{d.label}</td>
            <td className="tabular-nums">{d.answered}</td>
            <td className="tabular-nums">{percentOf(d.correct, d.answered)}%</td>
            <td className="tabular-nums">{d.xp}</td>
          </tr>
        ))}
    </tbody>
  </table>
)

/** 최근 14일: 막대(푼 수) + 정답률 + 표 */
export const RecentDaysCard = () => {
  const days = useProgress((s) => s.days)
  const now = useNow()
  const bars = useMemo(() => lastDays({ days, now, count: DAYS_SHOWN }), [days, now])
  return (
    <Card>
      <p className="font-bold">최근 {DAYS_SHOWN}일</p>
      <p className="text-sm text-muted">막대 = 푼 문제 수, 숫자 = 정답률</p>
      <DayBars bars={bars} />
      <DayTable bars={bars} />
    </Card>
  )
}
