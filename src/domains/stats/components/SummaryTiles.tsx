import { streakDays } from '../../../shared/logic/progress'
import { dayTotals, percentText } from '../../../shared/logic/statsSeries'
import { useProgress } from '../../../store/progress'
import { Card } from '../../../shared/components/ui/Card'

const Tile = ({ label, value }: { label: string; value: string }) => (
  <Card>
    <p className="text-sm text-muted">{label}</p>
    <p className="text-2xl font-extrabold tabular-nums">{value}</p>
  </Card>
)

/** 푼 문제 · 정답률 · 연속 공부 · 누적 XP */
export const SummaryTiles = () => {
  const days = useProgress((s) => s.days)
  const xpTotal = useProgress((s) => s.xpTotal)
  const total = dayTotals(days)
  return (
    <div className="auto-cards">
      <Tile label="푼 문제" value={`${total.answered}`} />
      <Tile label="정답률" value={percentText(total.correct, total.answered)} />
      <Tile label="연속 공부" value={`${streakDays(days)}일`} />
      <Tile label="누적 XP" value={xpTotal.toLocaleString()} />
    </div>
  )
}
