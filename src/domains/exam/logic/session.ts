import type { ActiveSession } from '../../../store/progress'

type NewSessionInput = {
  kind: ActiveSession['kind']
  qids: string[]
  minutes: number
  /** 시작 시각 */
  now: Date
  setNo?: number
  onlyNew?: boolean
}

/** 새 실전 세션 (답·깃발 없이, 남은 시간 = 전체 시간) */
export const newSession = ({ kind, qids, minutes, now, setNo, onlyNew }: NewSessionInput): ActiveSession => {
  const totalMs = minutes * 60 * 1000
  return {
    kind,
    setNo,
    ...(onlyNew ? { onlyNew } : {}),
    qids,
    answers: {},
    checked: {},
    flags: [],
    index: 0,
    startedAt: now.toISOString(),
    remainingMs: totalMs,
    totalMs,
    elapsedMs: 0,
    results: [],
    xp: 0,
    noteAdded: 0,
  }
}
