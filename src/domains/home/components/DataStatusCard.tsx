import { useBank } from '../../../data/bank'
import { useProgress } from '../../../store/progress'
import { NewBadge } from '../../../shared/components/ui/Badge'
import { Card } from '../../../shared/components/ui/Card'

/** 새 기출 안내 (안 푼 새 기출 수) */
const NewQuestionsNote = ({ total, left }: { total: number; left: number }) => (
  <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
    <NewBadge />
    새 기출 {total}문제 (Q726~) · 모드마다 "새 기출만"을 고르면 새 문제만 풀 수 있어요 (안 푼 문제 {left}개)
  </p>
)

/** 문제 준비 현황 */
export const DataStatusCard = () => {
  const bank = useBank((s) => s.bank)
  const stats = useProgress((s) => s.stats)
  const newQs = bank?.questions.filter((q) => q.flags.new) ?? []
  const setsReady = bank?.sets.filter((s) => s.ready).length ?? 0
  return (
    <Card className="text-sm text-ink-2">
      <p className="font-bold text-ink">문제 준비 현황</p>
      <p className="mt-1">
        {bank?.questions.length ?? 0}/{bank?.uniqueTotal ?? 0}문제 (PDF Q1~Q{bank?.pdfTotal ?? 0}, 중복 {bank?.mergedCount ?? 0}개 합침) · 실전 세트 {setsReady}/{bank?.sets.length ?? 0}
      </p>
      {newQs.length > 0 && <NewQuestionsNote total={newQs.length} left={newQs.filter((q) => !stats[q.id]).length} />}
    </Card>
  )
}
