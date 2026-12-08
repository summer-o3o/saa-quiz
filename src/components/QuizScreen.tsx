import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useBank } from '../data/bank'
import { ZoomImage } from './ZoomImage'
import type { Question } from '../data/schema'
import { feedback } from '../lib/feedback'
import { useWide } from '../lib/hooks'
import { grade, markFor, togglePick, type GradeResult } from '../logic/grade'
import { ENCOURAGE, GOAL_DONE, GRADUATE, nextPhrase, pickPhrase, PRAISE } from '../logic/phrases'
import { isComboMilestone, nextCombo, type Mode } from '../logic/progress'
import { todayStat, useProgress } from '../store/progress'
import { ChoiceCard, Marked } from './ChoiceCard'
import { findHighlights, type Highlights } from '../logic/keywords'
import { splitCorrect } from '../logic/correctSplit'
import { ExplanationView, QuestionTags } from './Explanation'
import { Celebration, ComboBadge, Confetti, XPFloat } from './Fun'
import { MemoField } from './MemoField'
import { ResultSheet } from './ResultSheet'
import { BottomBar, Button, ChevronLeft, ChevronRight, NewBadge, ProgressBar, XIcon } from './ui'
import { cx } from '../lib/cx'

import type { QuizSummary } from '../store/progress'
export type { QuizSummary }

/**
 * 보기 카드 아래에 붙일 해설. 오답은 그 보기의 이유 한 줄.
 * 정답이 여럿이면 정답 이유 줄을 정답 보기마다 나눠 붙이고(🔑 줄은 마지막 정답 보기),
 * 나누기가 애매하면 첫 정답 보기에 한꺼번에.
 */
function choiceReason(q: Question, label: string, hl: Highlights | null) {
  if (!q.answer.includes(label)) return q.explanation.wrong[label]
  const multi = q.answer.length > 1
  const key = hl?.line ? { line: hl.line, marks: [...hl.stem, ...hl.answerKeys] } : undefined
  const split = multi ? splitCorrect(q) : null
  if (split) {
    const last = label === q.answer[q.answer.length - 1]
    return { title: `정답 ${label} 이유`, lines: split[label], key: last ? key : undefined, marks: key?.marks, answers: [{ label, keys: hl?.choices[label]?.keys ?? [] }] }
  }
  if (label !== q.answer[0]) return undefined
  return { title: multi ? `정답 ${q.answer.join(', ')} 이유` : '정답 이유', lines: q.explanation.correct, key, answers: q.answer.map((l) => ({ label: l, keys: hl?.choices[l]?.keys ?? [] })) }
}

export function QuestionBody({ q, index, total, marks, stemRef }: { q: Question; index?: number; total?: number; marks?: readonly string[]; stemRef?: React.Ref<HTMLParagraphElement> }) {
  return (
    <div className="prose-q">
      <p className="text-sm font-semibold text-muted">
        {q.flags.new && <NewBadge source={q.source} className="mr-1.5 align-[1px]" />}
        {index !== undefined && total !== undefined ? `${index + 1} / ${total} · ` : ''}
        {q.numbers.map((n) => `Q${n}`).join(' = ')}
        {q.source && ` · ${q.source}`}
        {q.flags.legacy && ' · 예전 시험(SAA-C02)'}
        {q.flags.retired && ` · 지금은 없는 서비스(${q.flags.retired})`}
      </p>
      <p ref={stemRef} className="mt-2 whitespace-pre-line text-lg leading-relaxed font-medium">
        <Marked text={q.stem} marks={marks} />
      </p>
      {q.images.map((img) => (
        <ZoomImage key={img.src} src={img.src} w={img.w} h={img.h} alt="문제 그림" className="mt-3" />
      ))}
      {q.original && (
        <details className="mt-3 rounded-xl bg-surface-2 px-4 py-2 text-sm">
          <summary className="min-h-tap cursor-pointer content-center font-bold text-ink-2">영어 원문 보기</summary>
          <div lang="en" className="pb-2 leading-relaxed text-ink-2">
            <p className="whitespace-pre-line">{q.original.stem}</p>
            <ul className="mt-2 space-y-1">
              {q.original.choices.map((c) => (
                <li key={c.label}>
                  <b>{c.label}.</b> {c.text}
                </li>
              ))}
            </ul>
          </div>
        </details>
      )}
      {q.pick > 1 && (
        <p className="mt-3 inline-flex rounded-full bg-primary-soft px-3 py-1 text-sm font-bold text-primary" role="note">
          {q.pick}개를 고르세요
        </p>
      )}
    </div>
  )
}

/**
 * 문제 글이 머리 뒤로 사라지면 머리 아래에 한 줄로 따라오는 문제 글 (누르면 펼침·접기).
 * 머리(sticky header) 안에 넣는다. 머리 아래에 겹쳐 띄우므로(absolute) 나타나도 머리 높이가 그대로라
 * 본문이 밀리지 않는다 → 경계에서 보였다 숨었다를 반복하며 깜빡이지 않는다.
 */
export function StickyStem({ q, stemRef, marks }: { q: Question; stemRef: React.RefObject<HTMLParagraphElement | null>; marks?: readonly string[] }) {
  const [gone, setGone] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const el = stemRef.current
    if (!el) return
    // 머리 높이만큼 위를 잘라 본다 (실전 모드 머리는 더 높다). 이전 문제 보기 창 안이면 그 창의 머리로 잰다
    const header = el.closest('[data-peek]')?.querySelector('header') ?? document.querySelector('header')
    const head = header?.getBoundingClientRect().height ?? 64
    const io = new IntersectionObserver(([e]) => setGone(!e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: `-${Math.round(head)}px 0px 0px 0px` })
    io.observe(el)
    return () => {
      io.disconnect()
      setGone(false)
      setOpen(false)
    }
  }, [q, stemRef])
  if (!gone) return null
  return (
    <div className="absolute inset-x-0 top-full mx-auto w-full max-w-[min(100%,90rem)] px-gutter pb-2" data-sticky-stem>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? '문제 글 접기' : '문제 글 전체 보기'}
        className="prose-q flex w-full items-start gap-2 rounded-2xl bg-surface px-3.5 py-2.5 text-left shadow-md ring-1 ring-line/60"
      >
        <span className="shrink-0 text-xs font-bold text-muted leading-6">문제</span>
        <span className={cx('min-w-0 flex-1 text-[0.95rem] leading-6', open ? 'max-h-[45dvh] overflow-y-auto whitespace-pre-line' : 'line-clamp-1')}>
          <Marked text={q.stem} marks={marks} />
        </span>
        <span className="shrink-0 text-xs font-bold leading-6 text-primary">{open ? '접기' : '펼치기'}</span>
      </button>
    </div>
  )
}

/**
 * 한 문제씩 풀기 화면 (한 문제씩·유형별 풀기·오답노트 다시 풀기).
 * 고르기 → 확인 → 결과 시트(정답·해설·오답 이유) → 계속.
 */
export function QuizScreen({
  mode,
  ids,
  initialIndex = 0,
  title,
  onExit,
  onFinish,
  onStep,
  endless,
  top,
  initialSummary,
}: {
  mode: Exclude<Mode, 'exam'>
  ids: string[]
  initialIndex?: number
  title: string
  onExit: (s: QuizSummary) => void
  onFinish: (s: QuizSummary) => void
  /** 문제 하나를 확인하고 "계속"을 눌렀을 때 (이어 풀기 저장용) */
  onStep?: (info: { index: number; qid: string; picked: string[]; correct: boolean; xp: number; addedToNote: boolean; summary: QuizSummary }) => void
  /** 한 문제씩 모드: 끝까지 가면 처음부터 다시 */
  endless?: boolean
  /** 문제 위에 놓을 것 (한 문제씩의 범위 고르기) */
  top?: React.ReactNode
  /** 이어 풀기: 지난번까지의 결과 (점수·시간을 이어서 센다) */
  initialSummary?: QuizSummary
}) {
  const byId = useBank((s) => s.byId)
  const settings = useProgress((s) => s.settings)
  const note = useProgress((s) => s.note)
  const days = useProgress((s) => s.days)
  const answer = useProgress((s) => s.answer)
  const addNote = useProgress((s) => s.addNote)
  const wide = useWide()

  const [index, setIndex] = useState(initialIndex)
  const [picked, setPicked] = useState<string[]>([])
  const [checked, setChecked] = useState<GradeResult | null>(null)
  const [combo, setCombo] = useState(0)
  const [burst, setBurst] = useState(false)
  const [confetti, setConfetti] = useState(0)
  const [xpFloat, setXpFloat] = useState({ amount: 0, k: 0 })
  const [phrase, setPhrase] = useState('')
  const [answeredCount, setAnsweredCount] = useState(initialSummary?.answered ?? 0)
  const [noteMsg, setNoteMsg] = useState<string | undefined>()
  // 문제 글이 화면 위로 사라지면, 머리 아래에 한 줄로 따라오게 한다 (누르면 전체 펼침)
  const stemEl = useRef<HTMLParagraphElement>(null)
  const [celebrate, setCelebrate] = useState<null | { kind: 'goal' | 'graduate'; title: string; sub?: string }>(null)
  const summary = useRef<QuizSummary>(
    initialSummary
      ? { ...initialSummary, results: [...initialSummary.results], answers: { ...initialSummary.answers } }
      : { answered: 0, correct: 0, bestCombo: 0, xp: 0, noteAdded: 0, graduated: 0, durationMs: 0, results: [], answers: {} },
  )
  const startedAt = useRef(0)
  // 이번에 푼 문제 (순서대로). "이전" 버튼으로 내 답·정답·해설을 다시 본다. 이어 풀기면 지난번에 푼 것도 넣는다
  const [history, setHistory] = useState<{ qid: string; picked: string[] }[]>(() =>
    initialSummary ? ids.slice(0, initialIndex).filter((id) => initialSummary.answers[id]).map((id) => ({ qid: id, picked: initialSummary.answers[id] })) : [],
  )
  // 보고 있는 이전 문제 (history 안 위치). null이면 지금 문제
  const [peek, setPeek] = useState<number | null>(null)
  const lastStep = useRef<{ picked: string[]; correct: boolean; xp: number; addedToNote: boolean } | null>(null)

  useEffect(() => {
    startedAt.current = Date.now() - (summary.current.durationMs ?? 0)
  }, [])

  const q = byId.get(ids[index])
  const fx = useMemo(() => ({ sound: settings.sound, vibration: settings.vibration }), [settings.sound, settings.vibration])
  const today = todayStat(days)

  const finishSummary = useCallback((): QuizSummary => ({ ...summary.current, durationMs: Date.now() - startedAt.current }), [])

  const onCheck = useCallback(() => {
    if (!q || picked.length !== q.pick) return
    const g = grade(q.answer, picked)
    const events = answer(q.id, picked, g.correct, mode)
    const s = summary.current
    s.answered += 1
    setAnsweredCount(s.answered)
    s.correct += g.correct ? 1 : 0
    s.results.push(g.correct)
    s.answers[q.id] = picked
    setHistory((h) => [...h, { qid: q.id, picked }])
    s.xp += events.xp
    if (events.addedToNote) s.noteAdded += 1
    if (events.graduated) s.graduated += 1

    const c = nextCombo(combo, g.correct)
    s.bestCombo = Math.max(s.bestCombo, c)
    setCombo(c)
    const milestone = g.correct && isComboMilestone(c)
    setBurst(milestone)

    setPhrase(g.correct ? nextPhrase(PRAISE, 'praise') : nextPhrase(ENCOURAGE, 'encourage'))
    setNoteMsg(!g.correct ? '오답노트에 넣었어요' : events.graduated ? '오답노트에서 졸업했어요!' : undefined)
    setChecked(g)
    if (events.xp > 0) setXpFloat({ amount: events.xp, k: Date.now() })
    feedback(g.correct ? (milestone ? 'combo' : 'correct') : 'wrong', fx)
    if (milestone) setConfetti(Date.now())
    if (events.graduated) {
      setConfetti(Date.now())
      feedback('graduate', fx)
      setCelebrate({ kind: 'graduate', title: pickPhrase(GRADUATE), sub: `${q.numbers.map((n) => `Q${n}`).join(' = ')} · 2번 연속 정답 · +20 XP` })
    } else if (events.goalReached) {
      setConfetti(Date.now())
      feedback('goal', fx)
      setCelebrate({ kind: 'goal', title: pickPhrase(GOAL_DONE), sub: `오늘 ${settings.dailyGoal}문제 달성 · +50 XP` })
    }
    lastStep.current = { picked, correct: g.correct, xp: events.xp, addedToNote: events.addedToNote }
    // 좁은 화면: 결과 시트 위로 내가 고른 보기와 정답 보기가 보이게 스크롤
    requestAnimationFrame(() => {
      const el = document.querySelector('[data-mark="wrong"], [data-mark="correct"]')
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    })
  }, [q, picked, answer, mode, combo, fx, settings.dailyGoal])

  const onContinue = useCallback(() => {
    if (!q) return
    if (lastStep.current) onStep?.({ index, qid: q.id, ...lastStep.current, summary: finishSummary() })
    lastStep.current = null
    setPicked([])
    setChecked(null)
    setBurst(false)
    setNoteMsg(undefined)
    window.scrollTo({ top: 0 })
    if (index + 1 >= ids.length) {
      if (endless) setIndex(0)
      else onFinish(finishSummary())
      return
    }
    setIndex(index + 1)
  }, [q, index, ids.length, endless, onFinish, onStep, finishSummary])

  // 키보드: 1~6/A~F 고르기, Enter 확인·계속
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!q || celebrate || peek !== null) return
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return
      if (e.key === 'Enter') {
        e.preventDefault()
        if (checked) onContinue()
        else onCheck()
        return
      }
      if (checked) return
      const k = e.key.toUpperCase()
      const i = /^[1-8]$/.test(k) ? Number(k) - 1 : /^[A-H]$/.test(k) ? k.charCodeAt(0) - 65 : -1
      if (i >= 0 && i < q.choices.length) setPicked((p) => togglePick(p, q.choices[i].label, q.pick))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [q, checked, onCheck, onContinue, celebrate, peek])

  if (!q) {
    return <p className="p-gutter text-muted">문제를 불러오는 중…</p>
  }

  // 지금 문제를 확인했으면 history 마지막이 지금 문제라서 그 앞까지만 "이전"
  const prevCount = checked ? history.length - 1 : history.length
  const inNote = !!note[q.id] && !note[q.id].graduatedAt
  const multi = q.pick > 1
  // 확인한 뒤에만: 문제 글·정답 보기 키워드는 노란 형광펜, 오답 보기 키워드는 빨간 형광펜
  const hl = checked ? findHighlights(q) : null

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 bg-bg/95 backdrop-blur pt-safe">
        <div className="mx-auto flex w-full max-w-[min(100%,90rem)] items-center gap-3 px-gutter py-3">
          <button type="button" onClick={() => onExit(finishSummary())} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface" aria-label="그만 풀기">
            <XIcon className="size-6 text-muted" />
          </button>
          {prevCount > 0 && (
            <button
              type="button"
              onClick={() => setPeek(prevCount - 1)}
              className="flex min-h-11 shrink-0 items-center gap-0.5 rounded-full bg-surface pl-2 pr-3 text-sm font-bold text-ink-2 hover:bg-surface-2"
              aria-label="이전 문제와 해설 보기"
            >
              <ChevronLeft className="size-4" />
              이전
            </button>
          )}
          <div className="min-w-0 flex-1">
            <ProgressBar value={endless ? answeredCount % 10 || (answeredCount > 0 ? 10 : 0) : index + (checked ? 1 : 0)} max={endless ? 10 : ids.length} tone={checked?.correct ? 'ok' : 'primary'} />
          </div>
          {!endless && (
            <span className="shrink-0 text-sm font-bold tabular-nums text-ink-2" aria-label={`${ids.length}문제 중 ${index + (checked ? 1 : 0)}문제 풂`}>
              {index + (checked ? 1 : 0)}/{ids.length}
            </span>
          )}
          <ComboBadge combo={combo} burst={burst} />
          <span className="hidden shrink-0 text-sm font-semibold text-muted min-[24rem]:inline" title="오늘 푼 문제">
            오늘 {today.answered}
          </span>
        </div>
        <p className="sr-only">{title}</p>
        <StickyStem q={q} stemRef={stemEl} marks={hl?.stem} />
      </header>

      <main className="mx-auto w-full max-w-[min(100%,90rem)] flex-1 px-gutter pb-48 pt-2">
        <div className="auto-cols">
          <div className="min-w-0">
            {top}
            <QuestionBody q={q} index={endless ? undefined : index} total={endless ? undefined : ids.length} marks={hl?.stem} stemRef={stemEl} />
            <div className="prose-q mt-5 space-y-3" role="group" aria-label="보기">
              {q.choices.map((c) => (
                <ChoiceCard
                  key={c.label}
                  choice={c}
                  multi={multi}
                  fun
                  mark={markFor(c.label, q.answer, picked, !!checked)}
                  marks={hl?.choices[c.label]?.keys}
                  tone={hl?.choices[c.label]?.tone}
                  stemKeys={hl?.stem}
                  disabled={!!checked}
                  reason={checked ? choiceReason(q, c.label, hl) : undefined}
                  onClick={() => {
                    setPicked((p) => togglePick(p, c.label, q.pick))
                    feedback('tap', { sound: false, vibration: settings.vibration })
                  }}
                />
              ))}
            </div>
          </div>
          {wide && (
            <aside className="sticky top-20 min-w-0 space-y-4" aria-label="해설과 정보">
              {checked ? (
                <div className="rounded-card bg-surface p-card">
                  <ExplanationView q={q} picked={picked} reasonsInline />
                </div>
              ) : (
                <div className="space-y-4 rounded-card bg-surface p-card text-sm text-ink-2">
                  <p className="font-bold text-ink">{title}</p>
                  <QuestionTags q={q} />
                  <p>보기를 고르고 확인을 누르면 여기에 정답과 해설이 나와요. 키보드: 1~{q.choices.length} 고르기, Enter 확인</p>
                </div>
              )}
              <MemoField qid={q.id} />
            </aside>
          )}
        </div>
        {!wide && checked && (
          <div className="prose-q mt-6 space-y-4">
            <section className="rounded-card bg-surface p-card" aria-label="해설">
              <ExplanationView q={q} picked={picked} reasonsInline />
            </section>
            <MemoField qid={q.id} />
          </div>
        )}
      </main>

      {!checked && (
        <BottomBar>
          <Button big disabled={picked.length !== q.pick} onClick={onCheck} className={cx(picked.length === q.pick && 'shadow-lg shadow-primary/25')}>
            {picked.length !== q.pick && multi ? `${q.pick}개를 고르세요 (${picked.length}/${q.pick})` : '확인'}
          </Button>
        </BottomBar>
      )}
      {checked && (
        <ResultSheet
          q={q}
          correct={checked.correct}
          phrase={phrase}
          noteMsg={noteMsg}
          inNote={inNote}
          onAddNote={() => {
            addNote(q.id)
            setNoteMsg('오답노트에 넣었어요')
          }}
          onContinue={onContinue}
          continueLabel={!endless && index + 1 >= ids.length ? '결과 보기' : '계속'}
        />
      )}
      {peek !== null && history[peek] && (
        <PeekView entry={history[peek]} pos={peek} count={prevCount} onMove={setPeek} onClose={() => setPeek(null)} />
      )}
      <XPFloat amount={xpFloat.amount} k={xpFloat.k} />
      <Confetti fire={confetti} />
      <Celebration
        open={!!celebrate}
        kind={celebrate?.kind ?? 'goal'}
        title={celebrate?.title ?? ''}
        sub={celebrate?.sub}
        goal={{ value: today.answered, goal: settings.dailyGoal }}
        onClose={() => setCelebrate(null)}
      />
    </div>
  )
}

/**
 * 이전 문제 다시 보기: 이번에 푼 문제를 내가 고른 답·정답·해설과 함께 본다 (다시 채점하지 않음).
 * 이전/다음으로 넘기고, "지금 문제로"·Esc로 닫는다.
 */
function PeekView({ entry, pos, count, onMove, onClose }: { entry: { qid: string; picked: string[] }; pos: number; count: number; onMove: (i: number) => void; onClose: () => void }) {
  const byId = useBank((s) => s.byId)
  const q = byId.get(entry.qid)
  const box = useRef<HTMLDivElement>(null)
  const stemEl = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft' && pos > 0) onMove(pos - 1)
      else if (e.key === 'ArrowRight' && pos + 1 < count) onMove(pos + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pos, count, onMove, onClose])
  useEffect(() => {
    box.current?.scrollTo({ top: 0 })
  }, [pos])
  if (!q) return null
  const hl = findHighlights(q)
  const multi = q.pick > 1
  const right = grade(q.answer, entry.picked).correct
  return (
    <div ref={box} className="fixed inset-0 z-50 overflow-y-auto bg-bg" role="dialog" aria-modal="true" aria-label="이전 문제와 해설" data-peek>
      <header className="sticky top-0 z-10 bg-bg/95 backdrop-blur pt-safe">
        <div className="mx-auto flex w-full max-w-[min(100%,60rem)] items-center gap-2 px-gutter py-3">
          <button type="button" onClick={onClose} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface" aria-label="지금 문제로 돌아가기">
            <XIcon className="size-6 text-muted" />
          </button>
          <p className="min-w-0 flex-1 truncate font-bold">
            이전 문제 <span className="tabular-nums text-muted">{pos + 1}/{count}</span>
          </p>
          <span className={cx('shrink-0 rounded-full px-3 py-1 text-sm font-bold', right ? 'bg-ok-soft text-ok-ink' : 'bg-bad-soft text-bad-ink')}>{right ? '맞음' : '틀림'}</span>
        </div>
        <StickyStem q={q} stemRef={stemEl} marks={hl.stem} />
      </header>
      <main className="prose-q mx-auto w-full max-w-[min(100%,60rem)] px-gutter pb-40 pt-2">
        <QuestionBody q={q} marks={hl.stem} stemRef={stemEl} />
        <div className="mt-5 space-y-3" role="group" aria-label="보기">
          {q.choices.map((c) => (
            <ChoiceCard
              key={c.label}
              choice={c}
              multi={multi}
              mark={markFor(c.label, q.answer, entry.picked, true)}
              marks={hl.choices[c.label]?.keys}
              tone={hl.choices[c.label]?.tone}
              stemKeys={hl.stem}
              disabled
              reason={choiceReason(q, c.label, hl)}
              onClick={() => {}}
            />
          ))}
        </div>
        <section className="mt-6 rounded-card bg-surface p-card" aria-label="해설">
          <ExplanationView q={q} picked={entry.picked} reasonsInline />
        </section>
      </main>
      <BottomBar>
        <div className="flex w-full gap-2">
          <Button tone="soft" className="min-h-tap px-4" disabled={pos <= 0} onClick={() => onMove(pos - 1)} aria-label="그 전 문제">
            <ChevronLeft className="size-5" />
          </Button>
          <Button big className="flex-1" onClick={onClose}>
            지금 문제로
          </Button>
          <Button tone="soft" className="min-h-tap px-4" disabled={pos + 1 >= count} onClick={() => onMove(pos + 1)} aria-label="다음 문제">
            <ChevronRight className="size-5" />
          </Button>
        </div>
      </BottomBar>
    </div>
  )
}
