import type { ActiveSession } from '../store/progress'

export function newSession(kind: ActiveSession['kind'], qids: string[], minutes: number, setNo?: number, onlyNew?: boolean): ActiveSession {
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
    startedAt: new Date().toISOString(),
    remainingMs: totalMs,
    totalMs,
    elapsedMs: 0,
    results: [],
    xp: 0,
    noteAdded: 0,
  }
}
