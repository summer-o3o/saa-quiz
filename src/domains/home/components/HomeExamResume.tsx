import { formatDuration } from '../../../shared/lib/format'
import { answeredCount } from '../../../shared/logic/exam'
import { sessionTitle } from '../../../shared/logic/stats'
import { useProgress, type ActiveSession } from '../../../store/progress'
import { SwipeResume } from '../../../shared/components/ui/SwipeResume'
import { ChevronRight } from '../../../shared/components/ui/icons'

/** 진행 중인 실전 이어 풀기 (왼쪽으로 밀면 지우기) */
export const HomeExamResume = ({ active }: { active: ActiveSession }) => {
  const setActiveExam = useProgress((s) => s.setActiveExam)
  const title = sessionTitle(active)
  return (
    <section aria-label="이어 풀기" className="space-y-2">
      <SwipeResume to="/exam/run" name={title} onDelete={() => setActiveExam(undefined)} className="bg-primary text-on-primary">
        <span className="min-w-0 flex-1">
          <span className="block text-sm opacity-80">이어 풀기</span>
          <span className="block text-lg font-bold">
            {title} · {answeredCount(active)}/{active.qids.length}
          </span>
          <span className="block text-sm opacity-80">남은 시간 {formatDuration(active.remainingMs)}</span>
        </span>
        <ChevronRight className="size-6" />
      </SwipeResume>
      <p className="text-center text-xs text-muted">이어 풀기 카드를 왼쪽으로 밀면 지울 수 있어요</p>
    </section>
  )
}
