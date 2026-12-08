import type { Question } from '../../data/schema.ts'
import type { GradeResult } from './grade.ts'
import type { Highlights } from './keywords.ts'

/** 보기 글 */
export const choiceTextOf = (q: Pick<Question, 'choices'>, label: string): string => q.choices.find((c) => c.label === label)?.text ?? ''

/** 오답 보기의 빨간 키워드만 (정답 보기 키워드는 오답 쪽에 보이지 않게) */
export const badKeysOf = ({ q, hl, label }: { q: Pick<Question, 'answer'>; hl: Highlights; label: string }): string[] => (q.answer.includes(label) ? [] : (hl.choices[label]?.keys ?? []))

/** 내가 안 고른 오답 보기들 */
export const restWrongLabels = (q: Pick<Question, 'choices' | 'answer'>, myWrong: readonly string[]): string[] =>
  q.choices.map((c) => c.label).filter((l) => !q.answer.includes(l) && !myWrong.includes(l))

/** "맞힌 정답 A · 놓친 정답 C" (맞힌 게 없으면 놓친 정답만) */
export const missedLineOf = (g: Pick<GradeResult, 'hits' | 'missed'>): string => {
  const hits = g.hits.length > 0 ? `맞힌 정답 ${g.hits.join(', ')} · ` : ''
  return `${hits}놓친 정답 ${g.missed.join(', ')}`
}

/**
 * 놓친 정답 줄을 따로 보여 줄지: 내가 고른 오답이 없을 때, 또는 카드 아래 해설 모드에서 일부만 맞혔을 때.
 * (내가 고른 오답 상자 안에서 이미 보여 주면 따로 안 보임)
 */
export const showsMissedLine = ({ g, reasonsInline }: { g: GradeResult; reasonsInline: boolean }): boolean =>
  g.missed.length > 0 && (g.wrongPicks.length === 0 || (reasonsInline && g.hits.length > 0))
