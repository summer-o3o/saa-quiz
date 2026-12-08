import { sessionTitle } from '../../../shared/logic/stats'
import type { ActiveSession } from '../../../store/progress'
import { SwipeResume } from '../../../shared/components/ui/SwipeResume'
import { ChevronRight } from '../../../shared/components/ui/icons'

/** 진행 중인 실전 이어 풀기 (왼쪽으로 밀면 지우기) */
export const ActiveExamCard = ({ active, onDelete }: { active: ActiveSession; onDelete: () => void }) => (
  <div className="mt-4">
    <SwipeResume to="/exam/run" name={sessionTitle(active)} onDelete={onDelete} className="bg-primary text-on-primary">
      <span className="flex-1 font-bold">{sessionTitle(active)} 이어 풀기</span>
      <ChevronRight className="size-6" />
    </SwipeResume>
  </div>
)
