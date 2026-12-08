import { Link } from 'react-router'
import { useAttemptAccuracy } from '../../../shared/hooks/useAttemptAccuracy'
import { AccuracyBars } from '../../../shared/components/stats/AccuracyBars'
import { Card } from '../../../shared/components/ui/Card'

/** 이만큼 이상 푼 서비스만 약한 분야로 */
const MIN_ATTEMPTS = 3
const WEAK_SHOWN = 3

/** 약한 분야 Top 3 */
export const WeakTopCard = () => {
  const weak = useAttemptAccuracy().byService.filter((r) => MIN_ATTEMPTS <= r.total)
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-bold">약한 분야 Top {WEAK_SHOWN}</p>
        <Link to="/stats" className="text-sm font-semibold text-primary">
          기록 보기
        </Link>
      </div>
      {weak.length ? <AccuracyBars rows={weak} limit={WEAK_SHOWN} /> : <p className="text-sm text-muted">문제를 {MIN_ATTEMPTS}번 이상 푼 서비스가 생기면 보여 드려요.</p>}
    </Card>
  )
}
