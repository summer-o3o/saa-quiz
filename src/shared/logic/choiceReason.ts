import type { Question } from '../../data/schema.ts'
import { splitCorrect, splitKeyRules, type CorrectSplit } from './correctSplit.ts'
import type { Highlights } from './keywords.ts'

/**
 * 보기 카드 아래에 붙일 해설.
 * 오답: 그 보기의 이유 한 줄 (글)
 * 정답: 제목 + 정답 이유 줄들 + (🔑 줄) + 정답 키워드 칩
 */
export type CorrectReason = {
  title: string
  lines: string[]
  key?: { line: string; marks: readonly string[] }
  /** 🔑 줄이 없는 카드에서도 해설 줄에 칠할 키워드 */
  marks?: readonly string[]
  answers?: readonly { label: string; keys: readonly string[] }[]
}
export type ChoiceReason = string | CorrectReason

type ReasonInput = Pick<Question, 'answer' | 'choices' | 'explanation' | 'keys'>

const keyRuleOf = (hl: Highlights | null): CorrectReason['key'] =>
  hl?.line ? { line: hl.line, marks: [...hl.stem, ...hl.answerKeys] } : undefined

const answerChipsOf = (labels: readonly string[], hl: Highlights | null) =>
  labels.map((label) => ({ label, keys: hl?.choices[label]?.keys ?? [] }))

/** 이 정답 보기 몫의 🔑 규칙만 (없으면 undefined) */
const ownKeyOf = ({ q, label, split, key }: { q: ReasonInput; label: string; split: CorrectSplit; key: CorrectReason['key'] }): CorrectReason['key'] => {
  if (!key) return undefined
  const mine = splitKeyRules({ q, line: key.line, split })[label]
  return mine.length ? { line: mine.join('\n'), marks: key.marks } : undefined
}

/** 정답이 여럿이고 나눌 수 있을 때: 그 정답 보기 몫의 줄과 🔑 규칙만 */
const splitReason = ({ q, label, split, hl }: { q: ReasonInput; label: string; split: CorrectSplit; hl: Highlights | null }): CorrectReason => {
  const key = keyRuleOf(hl)
  return { title: `정답 ${label} 이유`, lines: split[label], key: ownKeyOf({ q, label, split, key }), marks: key?.marks, answers: answerChipsOf([label], hl) }
}

/** 정답이 하나거나 나눌 수 없을 때: 첫 정답 보기에 한꺼번에 */
const combinedReason = ({ q, label, hl }: { q: ReasonInput; label: string; hl: Highlights | null }): CorrectReason | undefined => {
  if (label !== q.answer[0]) return undefined
  return { title: correctTitleOf(q.answer), lines: q.explanation.correct, key: keyRuleOf(hl), answers: answerChipsOf(q.answer, hl) }
}

/** 정답 이유 제목: 정답이 여럿이면 라벨을 모두 */
const correctTitleOf = (answer: readonly string[]): string => (answer.length > 1 ? `정답 ${answer.join(', ')} 이유` : '정답 이유')

/** 보기 하나의 카드 아래 해설 */
const reasonOf = ({ q, label, split, hl }: { q: ReasonInput; label: string; split: CorrectSplit | null; hl: Highlights | null }): ChoiceReason | undefined => {
  if (!q.answer.includes(label)) return q.explanation.wrong[label]
  if (split) return splitReason({ q, label, split, hl })
  return combinedReason({ q, label, hl })
}

/** 문제 하나의 보기 라벨 → 카드 아래 해설 */
export const choiceReasons = (q: ReasonInput, hl: Highlights | null): Record<string, ChoiceReason | undefined> => {
  const split = splitCorrect(q)
  return Object.fromEntries(q.choices.map(({ label }) => [label, reasonOf({ q, label, split, hl })]))
}
