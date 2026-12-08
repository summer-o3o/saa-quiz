import type { Accuracy } from '../../../shared/logic/stats'
import { AccuracyBars } from '../../../shared/components/stats/AccuracyBars'
import { Card } from '../../../shared/components/ui/Card'

/** "○○별 정답률 (약한 분야가 위)" 카드 */
export const AccuracyCard = ({ title, rows, limit }: { title: string; rows: Accuracy[]; limit?: number }) => (
  <Card>
    <p className="mb-3 font-bold">
      {title} <span className="text-sm font-normal text-muted">(약한 분야가 위)</span>
    </p>
    {rows.length ? <AccuracyBars rows={rows} limit={limit} /> : <p className="text-sm text-muted">아직 기록이 없어요.</p>}
  </Card>
)
