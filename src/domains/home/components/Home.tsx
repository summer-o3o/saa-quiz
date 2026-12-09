import { Link } from 'react-router'
import { useNow } from '../../../shared/hooks/useNow'
import { monthDayOf } from '../../../shared/logic/statsSeries'
import { useProgress } from '../../../store/progress'
import { DataStatusCard } from './DataStatusCard'
import { HomeExamResume } from './HomeExamResume'
import { QuizResumeCard } from '../../../shared/components/ui/QuizResumeCard'
import { ModeCards } from './ModeCards'
import { TodayCard } from './TodayCard'
import { WeakTopCard } from './WeakTopCard'

const HomeHeader = () => (
  <header className="flex items-end justify-between gap-3 py-5">
    <div>
      <p className="text-sm font-semibold text-muted">{monthDayOf(useNow())} · SAA-C03</p>
      <h1 className="text-2xl font-extrabold">오늘도 한 걸음</h1>
    </div>
    <Link to="/search" className="rounded-2xl bg-surface px-4 py-2.5 text-sm font-semibold" aria-label="문제 검색">
      검색
    </Link>
  </header>
)

/** 홈: 오늘 목표 · 이어 풀기(실전·유형별·오답노트) · 모드 · 약한 분야 · 준비 현황 */
export const Home = () => {
  const activeExam = useProgress((s) => s.activeExam)
  const activeQuiz = useProgress((s) => s.activeQuiz)
  return (
    <main className="mx-auto w-full max-w-[min(100%,90rem)] flex-1 px-gutter pb-32 pt-safe">
      <HomeHeader />
      <div className="auto-cols">
        <div className="space-y-4">
          <TodayCard />
          {activeExam && <HomeExamResume active={activeExam} />}
          {activeQuiz?.topic && <QuizResumeCard kind="topic" r={activeQuiz.topic} />}
          {activeQuiz?.review && <QuizResumeCard kind="review" r={activeQuiz.review} />}
          <ModeCards />
        </div>
        <div className="space-y-4">
          <WeakTopCard />
          <DataStatusCard />
        </div>
      </div>
    </main>
  )
}
