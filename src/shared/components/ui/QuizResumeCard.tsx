import { quizResumePathOf } from '../../logic/progress'
import { useProgress, type QuizKind, type QuizResume } from '../../../store/progress'
import { SwipeResume } from './SwipeResume'
import { ChevronRight } from './icons'

/** 유형별 풀기·오답노트 이어 풀기 카드 (홈·유형별 풀기·오답노트). 실전 이어 풀기처럼 왼쪽으로 밀면 지우기 */
export const QuizResumeCard = ({ kind, r, className }: { kind: QuizKind; r: QuizResume; className?: string }) => {
  const setActiveQuiz = useProgress((s) => s.setActiveQuiz)
  return (
    <div className={className}>
      <SwipeResume to={quizResumePathOf({ kind, r })} name={r.title} onDelete={() => setActiveQuiz(kind, undefined)} className="bg-primary text-on-primary">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{r.title} 이어 풀기</span>
          <span className="block text-sm opacity-80">
            {r.index}/{r.ids.length}문제 · 정답 {r.summary.correct}개
          </span>
        </span>
        <ChevronRight className="size-6" />
      </SwipeResume>
    </div>
  )
}
