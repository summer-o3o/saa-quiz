import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useBank } from '../data/bank'
import { formatDate } from '../lib/hooks'
import { topicByKey, topicsOf, TOPICS } from '../data/topics'
import { sample, singleOrder } from '../logic/select'
import { pacePlan } from '../logic/pace'
import { useProgress, useScope, type QuizKind, type QuizResume } from '../store/progress'
import { SessionCard } from './ExamResult'
import { sessionTitle } from '../logic/stats'
import { ExamScreen } from './ExamScreen'
import { SwipeResume } from './SwipeResume'
import { newSession } from '../logic/session'
import { mixedOrder, mixedSets } from '../logic/examSets'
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
  // 새 기출 세트: 실제 시험처럼 유형을 고르게 섞어 65문제씩 (65개가 안 되는 나머지는 랜덤 65문제에서 나와요)
  const sets = useMemo(() => {
    if (!onlyNew) return bank?.sets ?? []
    return mixedSets(newQs, 65)
      .filter((c) => c.length === 65)
      .map((c, i) => ({ no: i + 1, ids: c.map((q) => q.id), ready: true }))
  }, [onlyNew, bank, newQs])

  const start = (fn: () => void) => (active ? setPending(() => fn) : fn())
  // 65문항이 안 되는 마지막 세트(전체 15세트 5문항)는 보너스: 문항 수만큼 문제당 2분
  const isBonus = (s: { ids: string[]; ready: boolean }) => !onlyNew && !s.ready && s.ids.length > 0 && s.ids.length < 65 && s.ids.every((id) => questions.some((q) => q.id === id))
  const startSet = (no: number) =>
    start(() => {
      const set = sets.find((s) => s.no === no)!
      setActive(newSession('set', set.ids, isBonus(set) ? set.ids.length * 2 : minutes, no, onlyNew))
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
        {onlyNew && <p className="mt-2 text-sm text-muted">새 기출 {newQs.length}문제를 실제 시험처럼 유형을 고르게 섞어 65문제씩 묶은 세트예요. 남는 {newQs.length % 65}문제는 랜덤 65문제에서 나와요.</p>}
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
            const bonus = isBonus(s)
            const open = s.ready || bonus
            return (
              <button
                key={s.no}
                type="button"
                disabled={!open}
                onClick={() => startSet(s.no)}
                className={cx('rounded-card p-card text-left transition active:scale-[0.99]', open ? 'bg-surface hover:bg-surface-2' : 'bg-surface opacity-55')}
              >
                <p className="text-lg font-bold">{onlyNew ? `새 기출 ${s.no}세트` : `${s.no}세트`}</p>
                <p className="text-sm text-muted">
                  {s.ready ? `${s.ids.length}문제` : bonus ? `보너스 ${s.ids.length}문항 · ${s.ids.length * 2}분` : `준비 중 (${ready}/65)`}
                </p>
                {lastRec ? (
                  <p className="mt-2 text-sm">
                    <Badge tone={lastRec.score >= 72 ? 'ok' : 'bad'}>{lastRec.score}%</Badge>{' '}
                    <span className="text-ink-2">{formatDate(lastRec.finishedAt)} · {recs.length}번 풂</span>
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-muted">{open ? '아직 안 풂' : ''}</p>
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
  return <ExamScreen />
}

/** 세션이 끝난 뒤 결과 카드 (한 문제씩·유형별·오답노트) */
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
  // 이때 바뀐 범위는 이번 화면에서만 쓴다 (저장된 기본 범위는 사용자가 버튼을 눌러야만 바뀜)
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
  const setActiveQuiz = useProgress((s) => s.setActiveQuiz)
  // ?resume=1: 저장해 둔 순서·위치·결과로 이어 풀기 (들어올 때 한 번 읽음)
  const [saved] = useState(() => {
    const r = params.get('resume') === '1' ? useProgress.getState().activeQuiz?.review : undefined
    return r && r.ids.length && r.index < r.ids.length ? r : undefined
  })
  const idsParam = saved ? saved.ids.join(',') : (params.get('ids') ?? '')
  const ids = useMemo(() => idsParam.split(',').filter(Boolean), [idsParam])
  const [summary, setSummary] = useState<QuizSummary | null>(null)
  if (!ids.length) return <Empty title="다시 풀 문제가 없어요" to="/review" cta="오답노트로" />
  if (summary) return <SummaryScreen title="오답노트 결과" s={summary} again="오답노트로" onAgain={() => nav('/review')} />
  const title = '오답노트 다시 풀기'
  return (
    <QuizScreen
      key={`${idsParam}-${!!saved}`}
      mode="review"
      ids={ids}
      initialIndex={saved?.index ?? 0}
      initialSummary={saved?.summary}
      title={title}
      onStep={({ index, summary: s }) => setActiveQuiz('review', { ids, index: index + 1, title, summary: s })}
      onExit={(s) => (s.answered ? setSummary(s) : nav('/review'))}
      onFinish={(s) => {
        setActiveQuiz('review', undefined)
        setSummary(s)
      }}
    />
  )
}

/** 유형별 풀기의 섞어 풀기 상태 (탭을 닫기 전까지 기억: 풀고 돌아와도 그대로) */
const MIX_KEY = 'saa-quiz:topic-mix'
type MixState = { on: boolean; keys: string[] }
function loadMix(): MixState {
  try {
    const v = JSON.parse(sessionStorage.getItem(MIX_KEY) ?? 'null')
    const keys = Array.isArray(v?.keys) ? (v.keys as unknown[]).filter((k): k is string => typeof k === 'string' && !!topicByKey(k)) : []
    return { on: v?.on === true, keys }
  } catch {
    return { on: false, keys: [] }
  }
}

// 한 번에 풀 문제 수 (슬라이더, 1개 단위). 0 = 전체. 껐다 켜도 남게 localStorage에 둔다
const COUNT_KEY = 'saa-quiz:topic-count'
function loadCount(): number {
  try {
    const v = Number(localStorage.getItem(COUNT_KEY))
    return Number.isInteger(v) && v > 0 ? v : 0
  } catch {
    return 0
  }
}
/** 주소의 n(문제 수)을 읽는다. 없거나 이상하면 0(전체) */
function parseCount(v: string | null): number {
  const n = Number(v)
  return Number.isInteger(n) && n > 0 ? n : 0
}

/** 유형별 풀기: 유형 고르기. 줄을 누르면 그 유형만 풀고, "섞어 풀기"를 누르면 체크박스가 나와 여러 유형을 골라 섞어 풀 수 있다. "전체 / 새 기출만"으로 범위를 바꾼다 */
export function TopicHome() {
  const nav = useNavigate()
  const questions = useBank((s) => s.bank?.questions)
  const stats = useProgress((s) => s.stats)
  const [scope, setScope] = useScope('topic')
  const [mix, setMix] = useState<MixState>(loadMix)
  const resume = useProgress((s) => s.activeQuiz?.topic)
  const [count, setCount] = useState<number>(loadCount)
  useEffect(() => {
    try {
      localStorage.setItem(COUNT_KEY, String(count))
    } catch {
      /* 저장 못 해도 동작은 그대로 */
    }
  }, [count])
  // 유형(또는 섞어 풀기 버튼)을 누르면 몇 문제 풀지 고르는 창을 띄운다
  const [picking, setPicking] = useState<null | { keys: string[]; total: number; name: string }>(null)
  const startRun = (keys: string[], n: number, total: number) => {
    setCount(n >= total ? 0 : n)
    nav(`/topic/run?t=${keys.join(',')}${n < total ? `&n=${n}` : ''}`)
  }
  useEffect(() => {
    try {
      sessionStorage.setItem(MIX_KEY, JSON.stringify(mix))
    } catch {
      /* 저장 못 해도 동작은 그대로 */
    }
  }, [mix])
  const all = questions ?? []
  const newCount = all.filter((q) => q.flags.new).length
  const onlyNew = scope === 'new' && newCount > 0
  const pool = onlyNew ? all.filter((q) => q.flags.new) : all
  const rows = TOPICS.map((t) => {
    const qs = pool.filter((q) => topicsOf(q).includes(t.key))
    const seen = qs.filter((q) => stats[q.id])
    const seenCount = seen.reduce((n, q) => n + stats[q.id].seen, 0)
    const correct = seen.reduce((n, q) => n + stats[q.id].correct, 0)
    return { t, total: qs.length, unseen: qs.length - seen.length, acc: seenCount ? Math.round((correct / seenCount) * 100) : null }
  })
  const usable = rows.filter((r) => r.total).map((r) => r.t.key)
  const chosen = mix.on ? TOPICS.map((t) => t.key).filter((k) => mix.keys.includes(k) && usable.includes(k)) : []
  // 여러 유형에 걸친 문제는 한 번만 센다
  const mixCount = chosen.length ? pool.filter((q) => topicsOf(q).some((k) => chosen.includes(k))).length : 0
  const toggle = (key: string) => setMix((m) => ({ ...m, keys: m.keys.includes(key) ? m.keys.filter((k) => k !== key) : [...m.keys, key] }))
  const allPicked = usable.length > 0 && chosen.length === usable.length
  return (
    <>
      <PageHeader title="유형별 풀기" />
      <Page className={chosen.length ? 'pb-48!' : undefined}>
        <p className="prose-q text-ink-2">
          {mix.on
            ? '섞어 풀 유형을 눌러 고르세요. 고른 유형의 문제를 섞어서 무작위 순서로 풀어요.'
            : '유형을 누르면 그 유형 문제를 무작위 순서로 풀어요. 여러 유형을 함께 풀려면 "섞어 풀기"를 눌러요.'}
        </p>
        <ScopeToggle className="mt-4" value={onlyNew ? 'new' : 'all'} onChange={setScope} allCount={all.length} newCount={newCount} />
        {resume && <QuizResumeCard kind="topic" r={resume} to={`/topic/run?t=${resume.t ?? ''}&resume=1`} className="mt-4" />}
        <div className="mt-4 flex min-h-tap items-center justify-between gap-2">
          {mix.on ? (
            <>
              <p className="min-w-0 flex-1 text-sm font-semibold text-muted">{chosen.length ? `${chosen.length}개 유형 고름` : '유형을 골라 주세요'}</p>
              <button type="button" className="min-h-tap rounded-xl px-3 text-sm font-bold text-primary" onClick={() => setMix((m) => ({ ...m, keys: allPicked ? [] : usable }))} disabled={!usable.length}>
                {allPicked ? '모두 해제' : '모두 선택'}
              </button>
              <Button tone="soft" className="min-h-tap px-4 text-sm" onClick={() => setMix({ on: false, keys: [] })}>
                취소
              </Button>
            </>
          ) : (
            <>
              <p className="min-w-0 flex-1 text-sm font-semibold text-muted">유형 {TOPICS.length}가지</p>
              <Button tone="soft" className="min-h-tap px-4 text-sm text-primary" onClick={() => setMix({ on: true, keys: [] })} disabled={!usable.length}>
                섞어 풀기
              </Button>
            </>
          )}
        </div>
        <ul className="auto-cards mt-2">
          {rows.map(({ t, total, unseen, acc }) => {
            const on = chosen.includes(t.key)
            const body = (
              <>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-lg font-bold">{t.name}</span>
                    <span className="text-sm font-semibold text-muted">{total}문제</span>
                  </span>
                  <span className="block text-sm text-muted">{t.desc}</span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                    <Badge>안 푼 문제 {unseen}</Badge>
                    {acc !== null && <Badge tone={acc >= 72 ? 'ok' : 'bad'}>정답률 {acc}%</Badge>}
                  </span>
                </span>
              </>
            )
            const base = 'flex min-h-tap items-center gap-3 rounded-card bg-surface p-card transition active:scale-[0.99]'
            return (
              <li key={t.key}>
                {mix.on ? (
                  <label className={cx(base, total ? 'cursor-pointer hover:bg-surface-2' : 'cursor-not-allowed opacity-55', on && 'ring-2 ring-primary')}>
                    <input
                      type="checkbox"
                      className="size-6 shrink-0 accent-[var(--color-primary)]"
                      checked={on}
                      disabled={!total}
                      onChange={() => toggle(t.key)}
                      aria-label={`${t.name} 섞어 풀기에 넣기`}
                    />
                    {body}
                  </label>
                ) : (
                  <button
                    type="button"
                    disabled={!total}
                    onClick={() => setPicking({ keys: [t.key], total, name: t.name })}
                    className={cx(base, 'w-full text-left', total ? 'hover:bg-surface-2' : 'opacity-55')}
                  >
                    {body}
                    <ChevronRight className="size-5 shrink-0 text-muted" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
        <p className="prose-q mt-4 text-sm text-muted">한 문제가 여러 유형에 걸치면 각 유형에 다 들어가요. 섞어 풀 때는 한 번만 나와요.</p>
      </Page>
      {chosen.length > 0 && (
        <div className="fixed inset-x-0 z-30 px-gutter pb-2" style={{ bottom: 'calc(3.25rem + max(1rem, env(safe-area-inset-bottom)))' }}>
          <div className="mx-auto w-full max-w-[min(100%,40rem)]">
            <Button big className="w-full shadow-lg" onClick={() => setPicking({ keys: chosen, total: mixCount, name: chosen.length === 1 ? (topicByKey(chosen[0])?.name ?? '') : `${chosen.length}개 유형 섞어 풀기` })}>
              {chosen.length === 1 ? `${topicByKey(chosen[0])?.name} 풀기` : `${chosen.length}개 유형 섞어 풀기`} · {mixCount}문제
            </Button>
          </div>
        </div>
      )}
      {picking && <CountPicker key={picking.keys.join(',')} {...picking} last={count} onClose={() => setPicking(null)} onStart={(n) => startRun(picking.keys, n, picking.total)} />}
    </>
  )
}

/** 몇 문제 풀지 고르는 창: 슬라이더(1개 단위)와 −/+ 버튼. 처음 값은 지난번 고른 수(없거나 넘치면 전체) */
function CountPicker({ name, total, last, onClose, onStart }: { name: string; total: number; last: number; onClose: () => void; onStart: (n: number) => void }) {
  const [n, setN] = useState(last && last < total ? last : total)
  const set = (v: number) => setN(Math.min(total, Math.max(1, v)))
  const label = n >= total ? `전체 ${total}문제` : `${n}문제`
  const step = 'grid size-tap shrink-0 place-items-center rounded-xl bg-surface-2 text-xl font-bold disabled:opacity-40'
  return (
    <Modal
      open
      onClose={onClose}
      title={name}
      actions={
        <>
          <Button tone="soft" className="flex-1" onClick={onClose}>
            취소
          </Button>
          <Button className="flex-1" onClick={() => onStart(n)}>
            {n >= total ? '전체 풀기' : `${n}문제 풀기`}
          </Button>
        </>
      }
    >
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor="topic-count" className="text-sm font-semibold text-muted">
          몇 문제 풀까요?
        </label>
        <span className="text-lg font-bold text-primary" data-topic-count>
          {label}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <button type="button" className={step} onClick={() => set(n - 1)} disabled={n <= 1} aria-label="1문제 줄이기">
          −
        </button>
        <input
          id="topic-count"
          type="range"
          min={1}
          max={total}
          step={1}
          value={n}
          onChange={(e) => set(Number(e.target.value))}
          aria-valuetext={label}
          className="h-tap min-w-0 flex-1 cursor-pointer accent-[var(--color-primary)]"
        />
        <button type="button" className={step} onClick={() => set(n + 1)} disabled={n >= total} aria-label="1문제 늘리기">
          +
        </button>
      </div>
      <p className="text-xs text-muted">무작위 순서로 {n >= total ? '모두' : `${n}문제만`} 풀어요.</p>
    </Modal>
  )
}

/** 유형별 풀기: 고른 유형(쉼표로 여러 개)의 문제를 섞어서 한 문제씩. 여러 유형에 걸친 문제는 한 번만. 다시 풀면 순서를 새로 섞는다 */
export function TopicRun() {
  const nav = useNavigate()
  const questions = useBank((s) => s.bank?.questions)
  const setActiveQuiz = useProgress((s) => s.setActiveQuiz)
  const [scope] = useScope('topic')
  const [params] = useSearchParams()
  const tParam = params.get('t') ?? ''
  const limit = parseCount(params.get('n'))
  // ?resume=1: 저장해 둔 순서·위치·결과로 이어 풀기 (들어올 때 한 번 읽음)
  const [saved] = useState(() => {
    const r = params.get('resume') === '1' ? useProgress.getState().activeQuiz?.topic : undefined
    return r && r.ids.length && r.index < r.ids.length ? r : undefined
  })
  const topics = useMemo(
    () => TOPICS.filter((t) => tParam.split(',').includes(t.key)),
    [tParam],
  )
  const keys = topics.map((t) => t.key).join(',')
  const [round, setRound] = useState(0)
  const [summary, setSummary] = useState<QuizSummary | null>(null)
  const resuming = !!saved && round === 0
  const newCount = (questions ?? []).filter((q) => q.flags.new).length
  const onlyNew = resuming ? !!saved.onlyNew : scope === 'new' && newCount > 0
  // 들어올 때와 "다시 풀기"를 누를 때마다 순서를 새로 섞는다. 여러 유형이면 실전처럼 유형이 고르게 흩어지게 (mixedOrder)
  const ids = useMemo(
    () =>
      resuming
        ? saved.ids
        : topics.length
          ? mixedOrder(
              (questions ?? []).filter((q) => (!onlyNew || q.flags.new) && topicsOf(q).some((k) => topics.some((t) => t.key === k))),
              topics.map((t) => t.key),
            )
              // 고르게 흩뿌린 순서라 앞에서 자르면 고른 유형이 비율대로 들어간다
              .slice(0, limit || undefined)
              .map((q) => q.id)
          : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, keys, onlyNew, round, limit, resuming],
  )
  if (!topics.length || !ids.length) return <Empty title="풀 문제가 없어요" to="/topic" cta="유형 고르기" />
  const name = topics.length === 1 ? topics[0].name : `${topics.length}개 유형 섞어 풀기`
  const title = `${name}${onlyNew ? ' (새 기출)' : ''}`
  if (summary)
    return (
      <SummaryScreen
        title={`${title} 결과`}
        s={summary}
        again="다시 섞어서 풀기"
        onAgain={() => {
          setSummary(null)
          setRound((r) => r + 1)
        }}
      />
    )
  return (
    <QuizScreen
      key={`${keys}-${onlyNew}-${round}-${limit}-${resuming}`}
      mode="topic"
      ids={ids}
      initialIndex={resuming ? saved.index : 0}
      initialSummary={resuming ? saved.summary : undefined}
      title={`유형별 풀기 · ${title}`}
      top={
        <p className="prose-q mb-3 flex flex-wrap items-center gap-1.5 text-sm font-bold text-primary">
          {topics.map((t) => (
            <span key={t.key} className="rounded-full bg-primary-soft px-3 py-1">
              {t.name}
            </span>
          ))}
          {onlyNew && <span className="rounded-full bg-primary-soft px-3 py-1">새 기출만</span>}
        </p>
      }
      // 문제를 확인하고 넘어갈 때마다 이어 풀기 저장. 끝까지 풀면 지운다
      onStep={({ index, summary: s }) => setActiveQuiz('topic', { ids, index: index + 1, title, summary: s, t: keys, ...(onlyNew ? { onlyNew } : {}) })}
      onExit={(s) => (s.answered ? setSummary(s) : nav('/topic'))}
      onFinish={(s) => {
        setActiveQuiz('topic', undefined)
        setSummary(s)
      }}
    />
  )
}

/** 유형별 풀기·오답노트 이어 풀기 카드. 실전 이어 풀기처럼 왼쪽으로 밀면 지우기 */
export function QuizResumeCard({ kind, r, to, className }: { kind: QuizKind; r: QuizResume; to: string; className?: string }) {
  const setActiveQuiz = useProgress((s) => s.setActiveQuiz)
  return (
    <div className={className}>
      <SwipeResume to={to} name={r.title} onDelete={() => setActiveQuiz(kind, undefined)} className="bg-primary text-on-primary">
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
