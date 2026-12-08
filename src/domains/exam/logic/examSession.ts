import type { AnswerEvents } from '../../../shared/logic/progress.ts'
import { bestComboOf } from '../../../shared/logic/progress.ts'
import { dueWarnings } from '../../../shared/logic/pace.ts'
import type { ActiveSession, SessionRecord } from '../../../store/progress.ts'

/** 10분 안 남으면 타이머를 빨갛게 */
export const LOW_TIME_MS = 10 * 60 * 1000
/** 앱이 멈췄다 돌아와도 한 번에 이만큼까지만 뺀다 */
export const MAX_TICK_MS = 5000
export const TICK_MS = 1000
/** 남은 시간 경고 토스트가 떠 있는 시간 */
export const WARNING_TOAST_MS = 6000

export const isLowTime = (remainingMs: number): boolean => remainingMs < LOW_TIME_MS

/** 0 ~ 마지막 문제 안으로 */
export const clampIndex = (index: number, total: number): number => Math.max(0, Math.min(total - 1, index))

/** 깃발 꽂기·뽑기 */
export const toggleFlag = (flags: readonly string[], qid: string): string[] => (flags.includes(qid) ? flags.filter((f) => f !== qid) : [...flags, qid])

/** 타이머 한 번: 남은 시간·걸린 시간과 새로 넘은 경고 시점 */
export const tick = (cur: ActiveSession, deltaMs: number): { patch: Partial<ActiveSession>; due: number[] } => {
  const remainingMs = Math.max(0, cur.remainingMs - deltaMs)
  const warned = cur.warned ?? []
  const due = dueWarnings({ remainingMs, totalMs: cur.totalMs, warned })
  return { patch: { remainingMs, elapsedMs: cur.elapsedMs + deltaMs, ...(due.length ? { warned: [...warned, ...due] } : {}) }, due }
}

/** 제출 확인 창 문구 */
export const submitNoticeOf = ({ unanswered, flagged }: { unanswered: number; flagged: number }): string => {
  const done = unanswered > 0 ? `안 푼 문제가 ${unanswered}개 있어요. ` : '모든 문제를 풀었어요. '
  const flags = flagged > 0 ? `깃발 표시한 문제 ${flagged}개.` : ''
  const scoring = unanswered > 0 ? ' 안 푼 문제는 틀린 것으로 채점돼요.' : ''
  return `${done}${flags}${scoring}`
}

export type ExamOutcome = { correct: boolean; events: AnswerEvents }

/** 채점 결과로 실전 기록 만들기 */
export const examRecordOf = ({ session, outcomes, now }: { session: ActiveSession; outcomes: readonly ExamOutcome[]; now: Date }): SessionRecord => {
  const correct = outcomes.filter((o) => o.correct).length
  const total = session.qids.length
  return {
    id: `${session.kind}-${now.getTime()}`,
    kind: session.kind,
    setNo: session.setNo,
    ...(session.onlyNew ? { onlyNew: true } : {}),
    startedAt: session.startedAt,
    finishedAt: now.toISOString(),
    durationMs: session.totalMs - session.remainingMs,
    qids: session.qids,
    answers: session.answers,
    correct,
    total,
    score: Math.round((correct / Math.max(1, total)) * 1000) / 10,
    bestCombo: bestComboOf(outcomes.map((o) => o.correct)),
    xp: outcomes.reduce((n, o) => n + o.events.xp, 0),
    noteAdded: outcomes.filter((o) => o.events.addedToNote).length,
  }
}
