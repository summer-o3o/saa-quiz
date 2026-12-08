import type { ReactNode } from 'react'
import { streakDays } from '../../../shared/logic/progress'
import { percentOf } from '../../../shared/logic/stats'
import { goalTextOf } from '../../../shared/logic/statsSeries'
import { todayStat, useProgress } from '../../../store/progress'
import { Card } from '../../../shared/components/ui/Card'
import { GoalRing } from '../../../shared/components/ui/GoalRing'
import { BoltIcon, FlameIcon } from '../../../shared/components/ui/icons'

const MiniStat = ({ label, className, children }: { label: string; className?: string; children: ReactNode }) => (
  <div className="rounded-2xl bg-bg p-3">
    <p className="text-xs text-muted">{label}</p>
    <p className={className}>{children}</p>
  </div>
)

/** 오늘 목표 고리 + 연속 공부·오늘 XP·누적 XP */
export const TodayCard = () => {
  const days = useProgress((s) => s.days)
  const xpTotal = useProgress((s) => s.xpTotal)
  const goal = useProgress((s) => s.settings.dailyGoal)
  const today = todayStat(days)
  return (
    <Card>
      <div className="flex items-center gap-card">
        <GoalRing value={today.answered} goal={goal} size="clamp(6rem, 4.8rem + 5vw, 8.5rem)">
          <span className="block text-2xl font-extrabold tabular-nums">{today.answered}</span>
          <span className="text-xs text-muted">/ {goal}문제</span>
        </GoalRing>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-muted">오늘 목표</p>
          <p className="text-xl font-extrabold">{goalTextOf({ answered: today.answered, goal })}</p>
          <p className="mt-1 text-sm text-ink-2">정답률 {percentOf(today.correct, today.answered)}%</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <MiniStat label="연속 공부" className="inline-flex items-center gap-1 text-lg font-extrabold text-flame">
          <FlameIcon className="size-5" />
          {streakDays(days)}일
        </MiniStat>
        <MiniStat label="오늘 XP" className="inline-flex items-center gap-1 text-lg font-extrabold text-primary">
          <BoltIcon className="size-5" />
          {today.xp}
        </MiniStat>
        <MiniStat label="누적 XP" className="text-lg font-extrabold tabular-nums">
          {xpTotal.toLocaleString()}
        </MiniStat>
      </div>
    </Card>
  )
}
