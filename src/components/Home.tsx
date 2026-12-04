import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router'
import { useBank } from '../data/bank'
import { formatDuration, useNow } from '../lib/hooks'
import { activeNoteIds, streakDays } from '../logic/progress'
import { todayStat, useProgress } from '../store/progress'
import { AccuracyBars } from './ExamResult'
import { SwipeResume } from './SwipeResume'
import { accuracyBy, sessionTitle } from '../logic/stats'
import { BoltIcon, Card, ChevronRight, FlameIcon, GoalRing, NewBadge } from './ui'
import { cx } from '../lib/cx'

function ModeCard({ to, title, desc, tone, onClick, children }: { to?: string; title: string; desc: string; tone: string; onClick?: () => void; children?: React.ReactNode }) {
  const body = (
    <>
      <span className={cx('grid size-12 shrink-0 place-items-center rounded-2xl text-xl font-black', tone)} aria-hidden>
        {children}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold">{title}</span>
        <span className="block text-sm text-muted">{desc}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted" />
    </>
  )
  const cls = 'flex min-h-tap w-full items-center gap-3 rounded-card bg-surface p-card text-left transition active:scale-[0.99] hover:bg-surface-2'
  return to ? (
    <Link to={to} className={cls}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  )
}

export function Home() {
  const nav = useNavigate()
  const bank = useBank((s) => s.bank)
  const byId = useBank((s) => s.byId)
  const days = useProgress((s) => s.days)
  const xpTotal = useProgress((s) => s.xpTotal)
  const settings = useProgress((s) => s.settings)
  const note = useProgress((s) => s.note)
  const stats = useProgress((s) => s.stats)
  const activeExam = useProgress((s) => s.activeExam)
  const activeDaily = useProgress((s) => s.activeDaily)
  const setActiveExam = useProgress((s) => s.setActiveExam)
  const setActiveDaily = useProgress((s) => s.setActiveDaily)
  const today = todayStat(days)
  const streak = streakDays(days)
  const noteCount = activeNoteIds(note).length

  const weak = useMemo(() => {
    const items = Object.entries(stats).flatMap(([id, st]) => {
      const q = byId.get(id)
      if (!q) return []
      return Array.from({ length: st.seen }, (_, i) => ({ keys: q.services, correct: i < st.correct }))
    })
    return accuracyBy(items).filter((r) => r.total >= 3)
  }, [stats, byId])

  const ready = bank?.questions.length ?? 0
  const setsReady = bank?.sets.filter((s) => s.ready).length ?? 0
  const newQs = bank?.questions.filter((q) => q.flags.new) ?? []
  const newLeft = newQs.filter((q) => !stats[q.id]).length
  const d = new Date(useNow())

  return (
    <main className="mx-auto w-full max-w-[min(100%,90rem)] flex-1 px-gutter pb-32 pt-safe">
      <header className="flex items-end justify-between gap-3 py-5">
        <div>
          <p className="text-sm font-semibold text-muted">
            {d.getMonth() + 1}월 {d.getDate()}일 · SAA-C03
          </p>
          <h1 className="text-2xl font-extrabold">오늘도 한 걸음</h1>
        </div>
        <Link to="/search" className="rounded-2xl bg-surface px-4 py-2.5 text-sm font-semibold" aria-label="문제 검색">
          검색
        </Link>
      </header>

      <div className="auto-cols">
        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-card">
              <GoalRing value={today.answered} goal={settings.dailyGoal} size="clamp(6rem, 4.8rem + 5vw, 8.5rem)">
                <span className="block text-2xl font-extrabold tabular-nums">{today.answered}</span>
                <span className="text-xs text-muted">/ {settings.dailyGoal}문제</span>
              </GoalRing>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-muted">오늘 목표</p>
                <p className="text-xl font-extrabold">{today.answered >= settings.dailyGoal ? '달성했어요! 🎉' : `${settings.dailyGoal - today.answered}문제 남았어요`}</p>
                <p className="mt-1 text-sm text-ink-2">정답률 {today.answered ? Math.round((today.correct / today.answered) * 100) : 0}%</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-bg p-3">
                <p className="text-xs text-muted">연속 공부</p>
                <p className="inline-flex items-center gap-1 text-lg font-extrabold text-flame">
                  <FlameIcon className="size-5" />
                  {streak}일
                </p>
              </div>
              <div className="rounded-2xl bg-bg p-3">
                <p className="text-xs text-muted">오늘 XP</p>
                <p className="inline-flex items-center gap-1 text-lg font-extrabold text-primary">
                  <BoltIcon className="size-5" />
                  {today.xp}
                </p>
              </div>
              <div className="rounded-2xl bg-bg p-3">
                <p className="text-xs text-muted">누적 XP</p>
                <p className="text-lg font-extrabold tabular-nums">{xpTotal.toLocaleString()}</p>
              </div>
            </div>
          </Card>

          {(activeExam || activeDaily) && (
            <section aria-label="이어 풀기" className="space-y-2">
              {activeExam && (
                <SwipeResume to="/exam/run" name={sessionTitle(activeExam)} onDelete={() => setActiveExam(undefined)} className="bg-primary text-on-primary">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm opacity-80">이어 풀기</span>
                    <span className="block text-lg font-bold">
                      {sessionTitle(activeExam)} · {Object.values(activeExam.answers).filter((a) => a.length).length}/{activeExam.qids.length}
                    </span>
                    <span className="block text-sm opacity-80">남은 시간 {formatDuration(activeExam.remainingMs)}</span>
                  </span>
                  <ChevronRight className="size-6" />
                </SwipeResume>
              )}
              {activeDaily && (
                <SwipeResume to="/daily/run" name={sessionTitle(activeDaily)} onDelete={() => setActiveDaily(undefined)} className="bg-primary-soft text-primary">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm opacity-80">이어 풀기</span>
                    <span className="block text-lg font-bold">
                      하루 30문항 · {settings.dailyImmediate ? activeDaily.index : Object.values(activeDaily.answers).filter((a) => a.length).length}/{activeDaily.qids.length}
                    </span>
                  </span>
                  <ChevronRight className="size-6" />
                </SwipeResume>
              )}
              <p className="text-center text-xs text-muted">이어 풀기 카드를 왼쪽으로 밀면 지울 수 있어요</p>
            </section>
          )}

          <section aria-label="모드" className="auto-cards">
            <ModeCard to="/exam" title="실전 모드" desc={`65문항 · ${settings.examMinutes}분 · 세트 ${setsReady}개`} tone="bg-ink text-bg">
              65
            </ModeCard>
            <ModeCard
              title="하루 30문항"
              desc={activeDaily ? '이어서 풀기' : '안 푼 문제 중 무작위 30개'}
              tone="bg-primary text-on-primary"
              onClick={() => nav(activeDaily ? '/daily/run' : '/daily')}
            >
              30
            </ModeCard>
            <ModeCard to="/single" title="한 문제씩" desc="고르고 바로 정답·해설" tone="bg-ok text-white">
              1
            </ModeCard>
            <ModeCard to="/review" title="오답노트" desc={noteCount ? `${noteCount}문제 · 2번 연속 맞히면 졸업` : '틀린 문제가 모여요'} tone="bg-bad text-white">
              {noteCount}
            </ModeCard>
          </section>
        </div>

        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <p className="font-bold">약한 분야 Top 3</p>
              <Link to="/stats" className="text-sm font-semibold text-primary">
                기록 보기
              </Link>
            </div>
            {weak.length ? <AccuracyBars rows={weak} limit={3} /> : <p className="text-sm text-muted">문제를 3번 이상 푼 서비스가 생기면 보여 드려요.</p>}
          </Card>
          <Card className="text-sm text-ink-2">
            <p className="font-bold text-ink">문제 준비 현황</p>
            <p className="mt-1">
              {ready}/{bank?.uniqueTotal ?? 715}문제 (PDF Q1~Q{bank?.pdfTotal ?? 725}, 중복 {bank?.mergedCount ?? 10}개 합침) · 실전 세트 {setsReady}/{bank?.sets.length ?? 11}
            </p>
            {newQs.length > 0 && (
              <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <NewBadge />
                새 기출 {newQs.length}문제 (Q726~) · 모드마다 "새 기출만"을 고르면 새 문제만 풀 수 있어요 (안 푼 문제 {newLeft}개)
              </p>
            )}
          </Card>
        </div>
      </div>
    </main>
  )
}
