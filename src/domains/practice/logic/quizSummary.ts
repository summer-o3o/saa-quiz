import type { AnswerEvents } from '../../../shared/logic/progress.ts'
import type { QuizResume, QuizSummary } from '../../../store/progress.ts'

/** 이번에 푼 문제 하나 (이전 문제 보기용) */
export type HistoryEntry = { qid: string; picked: string[] }

export const emptySummary = (): QuizSummary => ({ answered: 0, correct: 0, bestCombo: 0, xp: 0, noteAdded: 0, graduated: 0, durationMs: 0, results: [], answers: {} })

/** 이어 풀기면 지난번 결과를 복사해서 이어 센다 */
export const startSummary = (initial?: QuizSummary): QuizSummary =>
  initial ? { ...initial, results: [...initial.results], answers: { ...initial.answers } } : emptySummary()

/** 문제 하나 확인한 결과를 더한 새 결과 모음 */
export const addAnswer = ({ summary, qid, picked, correct, events, combo }: { summary: QuizSummary; qid: string; picked: string[]; correct: boolean; events: AnswerEvents; combo: number }): QuizSummary => ({
  ...summary,
  answered: summary.answered + 1,
  correct: summary.correct + (correct ? 1 : 0),
  results: [...summary.results, correct],
  answers: { ...summary.answers, [qid]: picked },
  xp: summary.xp + events.xp,
  noteAdded: summary.noteAdded + (events.addedToNote ? 1 : 0),
  graduated: summary.graduated + (events.graduated ? 1 : 0),
  bestCombo: Math.max(summary.bestCombo, combo),
})

/** 끝낼 때: 걸린 시간을 채운 결과 */
export const finishSummary = ({ summary, startedAt, now }: { summary: QuizSummary; startedAt: number; now: number }): QuizSummary => ({ ...summary, durationMs: now - startedAt })

/** 이어 풀기면 지난번에 푼 문제도 "이전"으로 볼 수 있게 */
export const initialHistory = ({ ids, initialIndex, summary }: { ids: readonly string[]; initialIndex: number; summary?: QuizSummary }): HistoryEntry[] =>
  summary ? ids.slice(0, initialIndex).filter((id) => summary.answers[id]).map((id) => ({ qid: id, picked: summary.answers[id] })) : []

/** 머리 진행 막대: 한 문제씩(끝없음)은 10문제마다 한 바퀴, 아니면 푼 수 / 전체 */
export const progressOf = ({ endless, answered, index, checked, total }: { endless: boolean; answered: number; index: number; checked: boolean; total: number }) => {
  if (!endless) return { value: index + (checked ? 1 : 0), max: total }
  const lap = answered % 10
  return { value: lap || (answered > 0 ? 10 : 0), max: 10 }
}

/** 키보드 1~8 / A~H → 보기 순번 (아니면 -1) */
export const choiceIndexOfKey = (key: string): number => {
  const k = key.toUpperCase()
  if (/^[1-8]$/.test(k)) return Number(k) - 1
  if (/^[A-H]$/.test(k)) return k.charCodeAt(0) - 'A'.charCodeAt(0)
  return -1
}

/** 입력칸에서 친 키는 무시 */
export const isTypingTarget = (target: EventTarget | null): boolean => {
  const tag = (target as HTMLElement | null)?.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA'
}

/** 문제 하나 확인한 결과 */
export type CheckResult = { correct: boolean; events: AnswerEvents; combo: number; milestone: boolean }

/** 결과 시트의 오답노트 안내 */
export const noteMessageOf = (result: CheckResult): string | undefined => {
  if (!result.correct) return '오답노트에 넣었어요'
  return result.events.graduated ? '오답노트에서 졸업했어요!' : undefined
}

/** 저장된 이어 풀기가 끝나지 않았는지 */
export const isUnfinished = (r: QuizResume | undefined): r is QuizResume => !!r && r.ids.length > 0 && r.index < r.ids.length

/** 확인했을 때 낼 소리: 콤보 / 정답 / 오답 */
export const feedbackKindOf = (result: CheckResult): 'combo' | 'correct' | 'wrong' => {
  if (!result.correct) return 'wrong'
  return result.milestone ? 'combo' : 'correct'
}

/** 결과 시트 버튼: 끝이 있는 풀이의 마지막 문제면 "결과 보기" */
export const continueLabelOf = ({ endless, isLast }: { endless: boolean; isLast: boolean }): string => (!endless && isLast ? '결과 보기' : '계속')
