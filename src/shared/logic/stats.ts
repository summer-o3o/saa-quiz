import { EXAM_SIZE, PASS_PERCENT } from './exam.ts'
import type { SessionRecord } from '../../store/progress'

export interface Accuracy {
  key: string
  correct: number
  total: number
  rate: number
}

/** 서비스별(또는 섹션별) 정답률. 약한 분야가 위로 */
export const accuracyBy = (items: Array<{ keys: string[]; correct: boolean }>): Accuracy[] => {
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

export const sessionTitle = (r: Pick<SessionRecord, 'kind' | 'setNo' | 'onlyNew'>): string => {
  const n = r.onlyNew ? '새 기출 ' : ''
  if (r.kind === 'set') return `실전 ${n}${r.setNo}세트`
  if (r.kind === 'random') return `실전 ${n}랜덤 ${EXAM_SIZE}문제`
  const scope = r.onlyNew ? ' (새 기출)' : ''
  return `하루 30문항${scope} (예전 기록)`
}

/** 정답률 막대 색: 합격선 이상 초록, 절반 이상 노랑, 아래는 빨강 */
export const rateToneClass = (rate: number): string => {
  if (PASS_PERCENT / 100 <= rate) return 'bg-ok'
  if (0.5 <= rate) return 'bg-warn'
  return 'bg-bad'
}

/** 결과 목록 한 줄 요약: 맞음 / 내 답 → 정답 / 안 풂 → 정답 */
export const reviewLineOf = ({ correct, picked, answer }: { correct: boolean; picked: readonly string[]; answer: readonly string[] }): string => {
  if (correct) return '맞음'
  if (picked.length) return `내 답 ${picked.join(', ')} → 정답 ${answer.join(', ')}`
  return `안 풂 → 정답 ${answer.join(', ')}`
}

/** 정답률(%) 반올림. 푼 문제가 없으면 0 */
export const percentOf = (correct: number, total: number): number => (total ? Math.round((correct / total) * 100) : 0)
