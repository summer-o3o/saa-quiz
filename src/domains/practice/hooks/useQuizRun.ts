import { useCallback, useEffect, useRef, useState } from 'react'
import { useBank } from '../../../data/bank'
import { grade, togglePick } from '../../../shared/logic/grade'
import { isComboMilestone, nextCombo, type Mode } from '../../../shared/logic/progress'
import { addAnswer, finishSummary, initialHistory, startSummary, type CheckResult, type HistoryEntry } from '../logic/quizSummary'
import { useProgress, type QuizSummary } from '../../../store/progress'

export type StepInfo = { index: number; qid: string; picked: string[]; correct: boolean; xp: number; addedToNote: boolean; summary: QuizSummary }
/** 확인 직후 이어 풀기 저장용: 다음에 풀 위치와 지금까지 결과. done이면 끝까지 푼 것 */
export type SaveInfo = { nextIndex: number; done: boolean; summary: QuizSummary }

type QuizRunInput = {
  mode: Exclude<Mode, 'exam'>
  ids: string[]
  initialIndex: number
  initialSummary?: QuizSummary
  /** 끝까지 가면 처음부터 다시 (한 문제씩) */
  endless: boolean
  onStep?: (info: StepInfo) => void
  /** 확인을 누른 직후 (오답노트 기록과 같은 때에 이어 풀기도 저장하려고) */
  onSave?: (info: SaveInfo) => void
  onFinish: (s: QuizSummary) => void
}

/**
 * 한 문제씩 풀기 한 판의 상태: 지금 문제·고른 보기·확인 결과·콤보·결과 모음·이번에 푼 문제.
 * check(): 채점하고 기록(store.answer)한 뒤 onSave 알림. next(): onStep 알리고 다음 문제로(끝이면 onFinish).
 */
export const useQuizRun = ({ mode, ids, initialIndex, initialSummary, endless, onStep, onSave, onFinish }: QuizRunInput) => {
  const byId = useBank((s) => s.byId)
  const answer = useProgress((s) => s.answer)
  const [index, setIndex] = useState(initialIndex)
  const [picked, setPicked] = useState<string[]>([])
  const [checked, setChecked] = useState<CheckResult | null>(null)
  const [combo, setCombo] = useState(0)
  const [summary, setSummary] = useState(() => startSummary(initialSummary))
  const [history, setHistory] = useState<HistoryEntry[]>(() => initialHistory({ ids, initialIndex, summary: initialSummary }))
  // 이어 풀기면 지난번 걸린 시간부터 이어 센다
  const priorMs = useRef(initialSummary?.durationMs ?? 0)
  const startedAt = useRef(0)
  useEffect(() => {
    startedAt.current = Date.now() - priorMs.current
  }, [])

  const q = byId.get(ids[index])
  const isLast = index + 1 >= ids.length
  const finish = useCallback(() => finishSummary({ summary, startedAt: startedAt.current, now: Date.now() }), [summary])

  const toggle = useCallback((label: string) => q && setPicked((p) => togglePick({ picked: p, label, pick: q.pick })), [q])

  const check = useCallback((): CheckResult | null => {
    if (!q || checked || picked.length !== q.pick) return null
    const { correct } = grade(q.answer, picked)
    const events = answer({ qid: q.id, picked, correct, mode, now: new Date() })
    const c = nextCombo(combo, correct)
    const result = { correct, events, combo: c, milestone: correct && isComboMilestone(c) }
    const nextSummary = addAnswer({ summary, qid: q.id, picked, correct, events, combo: c })
    setCombo(c)
    setSummary(nextSummary)
    setHistory((h) => [...h, { qid: q.id, picked }])
    setChecked(result)
    onSave?.({ nextIndex: index + 1, done: isLast, summary: finishSummary({ summary: nextSummary, startedAt: startedAt.current, now: Date.now() }) })
    return result
  }, [q, checked, picked, answer, mode, combo, summary, index, isLast, onSave])

  const next = useCallback(() => {
    if (!q || !checked) return
    onStep?.({ index, qid: q.id, picked, correct: checked.correct, xp: checked.events.xp, addedToNote: checked.events.addedToNote, summary: finish() })
    setPicked([])
    setChecked(null)
    if (!isLast) setIndex(index + 1)
    else if (endless) setIndex(0)
    else onFinish(finish())
  }, [q, checked, index, picked, isLast, endless, onStep, onFinish, finish])

  return { q, index, picked, checked, combo, summary, history, isLast, toggle, check, next, finish }
}
