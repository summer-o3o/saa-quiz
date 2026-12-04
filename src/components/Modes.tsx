import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useBank } from '../data/bank'
import { formatDate } from '../lib/hooks'
import { pickDaily, sample, singleOrder } from '../logic/select'
import { pacePlan } from '../logic/pace'
import { useProgress, useScope } from '../store/progress'
import { SessionCard } from './ExamResult'
import { sessionTitle } from '../logic/stats'
import { ExamScreen } from './ExamScreen'
import { SwipeResume } from './SwipeResume'
import { newSession } from '../logic/session'
import { QuizScreen, type QuizSummary } from './QuizScreen'
import { Badge, Button, Card, ChevronRight, Empty, Modal, Page, PageHeader, ScopeToggle } from './ui'
import { cx } from '../lib/cx'

/** 시간 배분 안내 */
function PacePlanCard({ minutes }: { minutes: number }) {
  const p = pacePlan(minutes, 65)
  return (
    <Card className="prose-q mt-4">
      <p className="font-bold">시간 배분</p>
      <ul className="mt-1.5 space-y-1 text-ink-2">
        <li>문제당 약 {p.perQuestionMin}분 ({minutes}분 ÷ 65문제)</li>
        <li>목표: {p.firstPassMin}분 안에 1회독 끝</li>
        <li>남은 {p.reviewMin}분은 깃발(나중에 다시 보기) 표시한 문제 다시 보기</li>
      </ul>
      <p className="mt-2 text-sm text-muted">푸는 동안 타이머 아래에 페이스(빠른지 느린지)를 보여 드려요. 30분·10분 남았을 때 한 번씩 알려 드려요.</p>
    </Card>
  )
}

/** 실전 모드: 세트 고르기 (순서대로 고정된 65문제 세트 + 랜덤 65문제) */
export function ExamHome() {
  const nav = useNavigate()
  const bank = useBank((s) => s.bank)
  const questions = bank?.questions ?? []
  const sessions = useProgress((s) => s.sessions)
  const minutes = useProgress((s) => s.settings.examMinutes)
  const active = useProgress((s) => s.activeExam)
  const setActive = useProgress((s) => s.setActiveExam)
  const [pending, setPending] = useState<null | (() => void)>(null)
  const [scope, setScope] = useScope('exam')
  const onlyNew = scope === 'new'
  const newQs = useMemo(() => (bank?.questions ?? []).filter((q) => q.flags.new), [bank])
  const pool = onlyNew ? newQs : questions
  // 새 기출 세트: 새 문제를 순서대로 65문제씩 (65개가 안 되는 나머지는 랜덤 65문제에서 나와요)
  const sets = useMemo(() => {
    if (!onlyNew) return bank?.sets ?? []
    const out = []
    for (let i = 0; i + 65 <= newQs.length; i += 65) out.push({ no: out.length + 1, ids: newQs.slice(i, i + 65).map((q) => q.id), ready: true })
    return out
  }, [onlyNew, bank, newQs])

  const start = (fn: () => void) => (active ? setPending(() => fn) : fn())
  const startSet = (no: number) =>
    start(() => {
      const set = sets.find((s) => s.no === no)!
      setActive(newSession('set', set.ids, minutes, no, onlyNew))
      nav('/exam/run')
    })
  const startRandom = () =>
    start(() => {
      setActive(newSession('random', sample(pool.map((q) => q.id), 65), minutes, undefined, onlyNew))
      nav('/exam/run')
    })
  const mine = (r: { onlyNew?: boolean }) => !!r.onlyNew === onlyNew

  return (
    <>
      <PageHeader title="실전 모드" />
      <Page>
        <p className="prose-q text-ink-2">
          65문항 · {minutes}분 · 푸는 동안에는 정답을 보여 주지 않아요. 중간에 닫아도 답과 남은 시간이 저장돼요.
        </p>
        <ScopeToggle className="mt-4" value={scope} onChange={setScope} allCount={questions.length} newCount={newQs.length} />
        {onlyNew && <p className="mt-2 text-sm text-muted">새 기출 {newQs.length}문제를 순서대로 65문제씩 묶은 세트예요. 남는 {newQs.length % 65}문제는 랜덤 65문제에서 나와요.</p>}
        <PacePlanCard minutes={minutes} />
        {active && (
          <div className="mt-4">
            <SwipeResume to="/exam/run" name={sessionTitle(active)} onDelete={() => setActive(undefined)} className="bg-primary text-on-primary">
              <span className="flex-1 font-bold">{sessionTitle(active)} 이어 풀기</span>
              <ChevronRight className="size-6" />
            </SwipeResume>
          </div>
        )}
        <div className="auto-cards mt-4">
          {sets.map((s) => {
            const recs = sessions.filter((r) => r.kind === 'set' && r.setNo === s.no && mine(r))
            const lastRec = recs[recs.length - 1]
            const ready = s.ids.filter((id) => questions.some((q) => q.id === id)).length
            return (
              <button
                key={s.no}
                type="button"
                disabled={!s.ready}
                onClick={() => startSet(s.no)}
                className={cx('rounded-card p-card text-left transition active:scale-[0.99]', s.ready ? 'bg-surface hover:bg-surface-2' : 'bg-surface opacity-55')}
              >
                <p className="text-lg font-bold">{onlyNew ? `새 기출 ${s.no}세트` : `${s.no}세트`}</p>
                <p className="text-sm text-muted">
                  {s.ready ? `${s.ids.length}문제` : `준비 중 (${ready}/65)`}
                </p>
                {lastRec ? (
                  <p className="mt-2 text-sm">
                    <Badge tone={lastRec.score >= 72 ? 'ok' : 'bad'}>{lastRec.score}%</Badge>{' '}
                    <span className="text-ink-2">{formatDate(lastRec.finishedAt)} · {recs.length}번 풂</span>
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-muted">{s.ready ? '아직 안 풂' : ''}</p>
                )}
              </button>
            )
          })}
          <button type="button" disabled={pool.length < 65} onClick={startRandom} className="rounded-card bg-ink p-card text-left text-bg disabled:opacity-50">
            <p className="text-lg font-bold">{onlyNew ? '새 기출 랜덤 65문제' : '랜덤 65문제'}</p>
            <p className="text-sm opacity-75">{onlyNew ? `새 기출 ${pool.length}문제에서 무작위` : `준비된 ${pool.length}문제에서 무작위`}</p>
            {(() => {
              const recs = sessions.filter((r) => r.kind === 'random' && mine(r))
              const l = recs[recs.length - 1]
              return l ? <p className="mt-2 text-sm opacity-90">최근 {l.score}% · {formatDate(l.finishedAt)}</p> : null
            })()}
          </button>
        </div>
      </Page>
      <Modal
        open={!!pending}
        onClose={() => setPending(null)}
        title="진행 중인 세트가 있어요"
        actions={
          <>
            <Button tone="soft" className="flex-1" onClick={() => setPending(null)}>
              취소
            </Button>
            <Button
              tone="bad"
              className="flex-1"
              onClick={() => {
                const fn = pending
                setPending(null)
                fn?.()
              }}
            >
              버리고 새로 시작
            </Button>
          </>
        }
      >
        새로 시작하면 진행 중인 세트의 답이 사라져요.
      </Modal>
    </>
  )
}

export function ExamRun() {
  return <ExamScreen which="exam" />
}

/** 하루 30문항 시작 */
export function DailyStart() {
  const nav = useNavigate()
  const questions = useBank((s) => s.bank?.questions)
  const stats = useProgress((s) => s.stats)
  const immediate = useProgress((s) => s.settings.dailyImmediate)
  const setActive = useProgress((s) => s.setActiveDaily)
  const active = useProgress((s) => s.activeDaily)
  const [scope, setScope] = useScope('daily')
  const onlyNew = scope === 'new'
  const all = questions ?? []
  const newCount = all.filter((q) => q.flags.new).length
  const pool = onlyNew ? all.filter((q) => q.flags.new) : all
  // 들어올 때(범위를 바꿀 때) 한 번만 고른다 (안 푼 문제 중 무작위 30개, 순서도 섞음)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ids = useMemo(() => pickDaily(pool.map((q) => q.id), stats, 30), [questions, scope])
  const unseen = pool.filter((q) => !stats[q.id]).length
  return (
    <>
      <PageHeader title="하루 30문항" />
      <Page>
        {active ? (
          <p className="prose-q mb-4 text-sm text-muted">진행 중인 {sessionTitle(active)}을 먼저 끝내면 범위를 바꿀 수 있어요.</p>
        ) : (
          <ScopeToggle className="mb-4" value={scope} onChange={setScope} allCount={all.length} newCount={newCount} />
        )}
        <Card className="prose-q space-y-2">
          <p className="text-lg font-bold">{onlyNew ? '안 푼 새 기출 중 무작위 30개' : '안 푼 문제 중 무작위 30개'}</p>
          <p className="text-ink-2">
            아직 안 푼 {onlyNew ? '새 기출' : '문제'} {unseen}개. {immediate ? '문제마다 바로 정답과 해설을 보여 줘요.' : '30문제를 다 풀고 나서 정답·해설을 한꺼번에 봐요 (결과 화면은 실전 모드와 같아요).'}
          </p>
          <p className="text-sm text-muted">설정에서 "문제마다 바로 정답 보기"를 바꿀 수 있어요.</p>
        </Card>
        <div className="prose-q mt-4">
          <Button
            big
            disabled={ids.length === 0}
            onClick={() => {
              if (!active) setActive(newSession('daily', ids, 0, undefined, onlyNew))
              nav('/daily/run', { replace: true })
            }}
          >
            {active ? '이어서 풀기' : '시작하기'}
          </Button>
        </div>
      </Page>
    </>
  )
}

export function DailyRun() {
  const nav = useNavigate()
  const immediate = useProgress((s) => s.settings.dailyImmediate)
  const active = useProgress((s) => s.activeDaily)
  const patch = useProgress((s) => s.patchActiveDaily)
  const setActive = useProgress((s) => s.setActiveDaily)
  const addSession = useProgress((s) => s.addSession)
  if (!active) return <Empty title="진행 중인 하루 30문항이 없어요" to="/daily" cta="시작하기" />
  if (!immediate) return <ExamScreen which="daily" />

  const finish = (s: QuizSummary) => {
    const cur = useProgress.getState().activeDaily
    if (!cur) return
    const answers = { ...cur.answers, ...s.answers }
    const results = cur.results
    const correct = results.filter(Boolean).length
    const now = new Date()
    let best = 0
    let run = 0
    for (const r of results) {
      run = r ? run + 1 : 0
      best = Math.max(best, run)
    }
    const rec = {
      id: `daily-${now.getTime()}`,
      kind: 'daily' as const,
      ...(cur.onlyNew ? { onlyNew: true } : {}),
      startedAt: cur.startedAt,
      finishedAt: now.toISOString(),
      durationMs: cur.elapsedMs + s.durationMs,
      qids: cur.qids,
      answers,
      correct,
      total: cur.qids.length,
      score: Math.round((correct / Math.max(1, cur.qids.length)) * 1000) / 10,
      bestCombo: best,
      xp: cur.xp,
      noteAdded: cur.noteAdded,
    }
    addSession(rec)
    setActive(undefined)
    nav(`/result/${rec.id}`, { replace: true })
  }

  return (
    <QuizScreen
      mode="daily"
      ids={active.qids}
      initialIndex={active.index}
      title="하루 30문항"
      onStep={({ index, qid, picked, correct, xp, addedToNote }) => {
        const cur = useProgress.getState().activeDaily
        if (!cur) return
        patch({
          index: index + 1,
          answers: { ...cur.answers, [qid]: picked },
          checked: { ...cur.checked, [qid]: true },
          results: [...cur.results, correct],
          xp: cur.xp + xp,
          noteAdded: cur.noteAdded + (addedToNote ? 1 : 0),
        })
      }}
      onExit={(s) => {
        patch({ elapsedMs: (useProgress.getState().activeDaily?.elapsedMs ?? 0) + s.durationMs })
        nav('/')
      }}
      onFinish={finish}
    />
  )
}

/** 세션이 끝난 뒤 결과 카드 (한 문제씩·오답노트) */
function SummaryScreen({ title, s, onAgain, again }: { title: string; s: QuizSummary; onAgain?: () => void; again?: string }) {
  const nav = useNavigate()
  return (
    <>
      <PageHeader title={title} />
      <Page>
        <div className="prose-q space-y-4">
          <SessionCard correct={s.correct} total={s.answered} bestCombo={s.bestCombo} xp={s.xp} durationMs={s.durationMs} noteAdded={s.noteAdded} graduated={s.graduated} />
          <div className="flex gap-2">
            <Button tone="soft" className="flex-1" onClick={() => nav('/')}>
              홈으로
            </Button>
            {onAgain && (
              <Button className="flex-1" onClick={onAgain}>
                {again}
              </Button>
            )}
          </div>
        </div>
      </Page>
    </>
  )
}

/**
 * 한 문제씩 풀기 화면. 문제 순서는 섞어서 저장해 두고, 처음 오면 이어서(마지막 위치부터), ?q=id로 특정 문제부터.
 * onlyNew면 새 기출(NEW) 문제만, 순서·위치도 전체와 따로 저장한다.
 */
function OneByOne({ onlyNew, top }: { onlyNew: boolean; top: React.ReactNode }) {
  const questions = useBank((s) => s.bank?.questions)
  const cursor = useProgress((s) => (onlyNew ? s.newCursor : s.singleCursor))
  const order = useProgress((s) => (onlyNew ? s.newOrder : s.singleOrder))
  const setCursor = useProgress((s) => (onlyNew ? s.setNewCursor : s.setSingleCursor))
  const setOrder = useProgress((s) => (onlyNew ? s.setNewOrder : s.setSingleOrder))
  const [summary, setSummary] = useState<QuizSummary | null>(null)
  const [runKey, setRunKey] = useState(0)
  const allIds = useMemo(() => (questions ?? []).filter((q) => !onlyNew || q.flags.new).map((q) => q.id), [questions, onlyNew])
  const ready = !!order && order.length === allIds.length && allIds.every((id) => order.includes(id))
  const title = onlyNew ? '한 문제씩 (새 기출)' : '한 문제씩'

  // 섞인 순서가 없거나 문제 목록이 바뀌었으면 순서를 (다시) 만든다. 처음 만들 때는 처음부터.
  useEffect(() => {
    if (!allIds.length || ready) return
    const st = useProgress.getState()
    const prev = onlyNew ? st.newOrder : st.singleOrder
    const prevCursor = onlyNew ? st.newCursor : st.singleCursor
    setOrder(singleOrder(allIds, prev, st.stats), prev?.length ? prevCursor : 0)
  }, [allIds, ready, setOrder, onlyNew])

  const ids = ready ? order : []
  const [params] = useSearchParams()
  const startQ = params.get('q')
  const startIndex = startQ && ids.includes(startQ) ? ids.indexOf(startQ) : Math.min(cursor, Math.max(0, ids.length - 1))
  if (!ids.length) return <Empty title="문제를 불러오는 중이에요" />
  if (summary) return <SummaryScreen title={`${title} 결과`} s={summary} again="계속 풀기" onAgain={() => { setSummary(null); setRunKey((k) => k + 1) }} />
  return (
    <QuizScreen
      key={`${runKey}-${startQ ?? ''}`}
      mode="single"
      ids={ids}
      initialIndex={startIndex}
      title={title}
      endless
      top={top}
      onStep={({ index }) => setCursor((index + 1) % ids.length)}
      onExit={(s) => (s.answered > 0 ? setSummary(s) : window.history.back())}
      onFinish={(s) => setSummary(s)}
    />
  )
}

/** 한 문제씩 모드. 문제 위의 "전체 / 새 기출만"으로 범위를 바꾼다 (범위마다 순서·위치 따로 저장) */
export function SingleRun() {
  const questions = useBank((s) => s.bank?.questions)
  const byId = useBank((s) => s.byId)
  const [scope, setScope] = useScope('single')
  const [params] = useSearchParams()
  const startQ = params.get('q')
  const newCount = (questions ?? []).filter((q) => q.flags.new).length
  // ?q=로 새 기출이 아닌 문제를 열면 전체 범위로
  const effective = scope === 'new' && (newCount === 0 || (startQ && byId.get(startQ) && !byId.get(startQ)!.flags.new)) ? 'all' : scope
  useEffect(() => {
    if (effective !== scope) setScope(effective)
  }, [effective, scope, setScope])
  const top = <ScopeToggle className="mb-3" value={effective} onChange={setScope} allCount={questions?.length ?? 0} newCount={newCount} />
  return <OneByOne key={effective} onlyNew={effective === 'new'} top={top} />
}

/** 예전 주소(/new): 한 문제씩을 새 기출 범위로 연다 */
export function NewRun() {
  const nav = useNavigate()
  const [, setScope] = useScope('single')
  useEffect(() => {
    setScope('new')
    nav('/single', { replace: true })
  }, [nav, setScope])
  return null
}

/** 오답노트 다시 풀기 (한 문제씩처럼) */
export function ReviewRun() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const idsParam = params.get('ids') ?? ''
  const ids = useMemo(() => idsParam.split(',').filter(Boolean), [idsParam])
  const [summary, setSummary] = useState<QuizSummary | null>(null)
  if (!ids.length) return <Empty title="다시 풀 문제가 없어요" to="/review" cta="오답노트로" />
  if (summary) return <SummaryScreen title="오답노트 결과" s={summary} again="오답노트로" onAgain={() => nav('/review')} />
  return <QuizScreen key={idsParam} mode="review" ids={ids} title="오답노트 다시 풀기" onExit={(s) => (s.answered ? setSummary(s) : nav('/review'))} onFinish={setSummary} />
}
