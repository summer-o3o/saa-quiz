import { useBank } from '../../../data/bank'
import { STORAGE_VERSION } from '../../../store/progress'
import { Button } from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'

/** 정보: 지금 주소 · 데이터 버전 · 모든 기록 지우기 */
export const InfoCard = ({ onReset }: { onReset: () => void }) => {
  const bank = useBank((s) => s.bank)
  return (
    <Card className="text-sm text-ink-2">
      <p className="mb-1 font-bold text-ink">정보</p>
      <p>
        지금 주소: <span className="break-all font-mono">{window.location.origin}</span>
      </p>
      <p className="mt-1">기록은 주소마다 따로 저장돼요. 폰에서는 늘 같은 https://….ts.net 주소로 여세요.</p>
      <p className="mt-2">
        문제 데이터 {bank?.version ?? '-'} · {bank?.questions.length ?? 0}/{bank?.uniqueTotal ?? 0}문제 · 저장 형식 v{STORAGE_VERSION}
      </p>
      <Button tone="ghost" className="mt-3 !px-0 text-bad-ink" onClick={onReset}>
        모든 기록 지우기
      </Button>
    </Card>
  )
}
