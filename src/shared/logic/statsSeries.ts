import type { Question } from '../../data/schema.ts'
import type { DayStat, QStat } from './progress.ts'
import { dayKey } from './progress.ts'
import { percentOf } from './stats.ts'

const EMPTY_DAY: DayStat = { answered: 0, correct: 0, xp: 0, goalBonus: false }

export type DayBar = DayStat & { k: string; label: string }

/** 오늘까지 count일 (옛날 → 오늘) */
export const lastDays = ({ days, now, count }: { days: Record<string, DayStat>; now: number; count: number }): DayBar[] => {
  const d = new Date(now)
  return Array.from({ length: count }, (_, idx) => {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (count - 1 - idx))
    const k = dayKey(x)
    return { k, label: `${x.getMonth() + 1}/${x.getDate()}`, ...(days[k] ?? EMPTY_DAY) }
  })
}

/** 푼 기록을 시도 하나씩 펼친 것 (정답률 계산용): 문제마다 seen번, 앞의 correct번은 맞음 */
export const attemptsOf = ({ stats, byId }: { stats: Record<string, QStat>; byId: ReadonlyMap<string, Question> }): { q: Question; correct: boolean }[] =>
  Object.entries(stats).flatMap(([id, st]) => {
    const q = byId.get(id)
    if (!q) return []
    return Array.from({ length: st.seen }, (_, i) => ({ q, correct: i < st.correct }))
  })

/** 모든 날 합계 */
export const dayTotals = (days: Record<string, DayStat>): { answered: number; correct: number } => {
  const list = Object.values(days)
  return { answered: list.reduce((a, d) => a + d.answered, 0), correct: list.reduce((a, d) => a + d.correct, 0) }
}

/** 정답률 글자 (푼 게 없으면 "-") */
export const percentText = (correct: number, total: number): string => (total ? `${percentOf(correct, total)}%` : '-')

// 점수 추이 그림 (viewBox 300×120)
const CHART_W = 300
const CHART_H = 120
const CHART_PAD = 5
const CHART_TOP = 110

export const chartX = (i: number, count: number): number => (count === 1 ? CHART_W / 2 : (i / (count - 1)) * (CHART_W - 2 * CHART_PAD) + CHART_PAD)
export const chartY = (percent: number): number => CHART_H - (percent / 100) * CHART_TOP
export const CHART_VIEWBOX = `0 0 ${CHART_W} ${CHART_H}`
export const CHART_WIDTH = CHART_W

/** 오늘 목표 문구 */
export const goalTextOf = ({ answered, goal }: { answered: number; goal: number }): string => (goal <= answered ? '달성했어요! 🎉' : `${goal - answered}문제 남았어요`)

/** "12월 8일" */
export const monthDayOf = (now: number): string => {
  const d = new Date(now)
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}
