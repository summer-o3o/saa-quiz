import { EXAM_SIZE } from '../../../shared/logic/exam'
import { pacePlan } from '../../../shared/logic/pace'
import { Card } from '../../../shared/components/ui/Card'

/** 시간 배분 안내 */
export const PacePlanCard = ({ minutes }: { minutes: number }) => {
  const p = pacePlan(minutes, EXAM_SIZE)
  return (
    <Card className="prose-q mt-4">
      <p className="font-bold">시간 배분</p>
      <ul className="mt-1.5 space-y-1 text-ink-2">
        <li>
          문제당 약 {p.perQuestionMin}분 ({minutes}분 ÷ {EXAM_SIZE}문제)
        </li>
        <li>목표: {p.firstPassMin}분 안에 1회독 끝</li>
        <li>남은 {p.reviewMin}분은 깃발(나중에 다시 보기) 표시한 문제 다시 보기</li>
      </ul>
      <p className="mt-2 text-sm text-muted">푸는 동안 타이머 아래에 페이스(빠른지 느린지)를 보여 드려요. 30분·10분 남았을 때 한 번씩 알려 드려요.</p>
    </Card>
  )
}
