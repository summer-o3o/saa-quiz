import type { SessionRecord } from '../store/progress'

export interface Accuracy {
  key: string
  correct: number
  total: number
  rate: number
}

/** 서비스별(또는 섹션별) 정답률. 약한 분야가 위로 */
export function accuracyBy(items: Array<{ keys: string[]; correct: boolean }>): Accuracy[] {
  const m = new Map<string, { c: number; t: number }>()
  for (const it of items) {
    for (const k of it.keys) {
      const v = m.get(k) ?? { c: 0, t: 0 }
      v.t += 1
      v.c += it.correct ? 1 : 0
      m.set(k, v)
    }
  }
  return [...m.entries()]
    .map(([key, v]) => ({ key, correct: v.c, total: v.t, rate: v.c / v.t }))
    .sort((a, b) => a.rate - b.rate || b.total - a.total)
}

export function sessionTitle(r: Pick<SessionRecord, 'kind' | 'setNo' | 'onlyNew'>): string {
  const n = r.onlyNew ? '새 기출 ' : ''
  return r.kind === 'set' ? `실전 ${n}${r.setNo}세트` : r.kind === 'random' ? `실전 ${n}랜덤 65문제` : `하루 30문항${r.onlyNew ? ' (새 기출)' : ''} (예전 기록)`
}
