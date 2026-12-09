import type { Question } from '../../data/schema.ts'

/**
 * 정답이 여러 개일 때 정답 이유 줄을 정답 보기마다 나눈다.
 * 1. authored correctFor가 있으면 그대로 따른다 (fromCorrectFor)
 * 2. 없으면 줄마다 정답 보기 글과 겹치는 정도로 점수를 매기고 (scoreMatrix)
 *    줄이 정답 수보다 많으면 어느 보기와도 고르게 겹치는 줄을 공통 설명으로 빼고 (findSharedLines)
 *    모든 정답 보기가 한 줄 이상 받는 배정 중 점수 합이 가장 큰 것을 고른다 (bestAssignment)
 * 공통 줄은 마지막 정답 보기에 붙인다. 배정이 애매하면(점수 합 동점·모두 '*') null → 첫 정답 보기에 한꺼번에.
 * 🔑 규칙도 같은 방식으로 정답 보기마다 나눈다 (splitKeyRules).
 */
export type CorrectSplit = Record<string, string[]>
type SplitInput = Pick<Question, 'answer' | 'choices' | 'explanation' | 'keys'>

/** 이 점수 차보다 작으면 그 줄은 여러 정답 보기 공통 설명 */
const SHARED_SPREAD = 3
const HEAD_WEIGHT = 3
const BODY_WEIGHT = 0.3
const KEY_WEIGHT = 5

// ── 글 비교 ──────────────────────────────────────────

const stripParens = (s: string): string => {
  const next = s.replace(/\([^()]*\)/g, ' ')
  return next === s ? s : stripParens(next)
}

const bigrams = (s: string): Set<string> => {
  const t = s.replace(/[\s*'"·,.:→+\-/]/g, '').toLowerCase()
  return new Set(Array.from({ length: Math.max(t.length - 1, 0) }, (_, i) => t.slice(i, i + 2)))
}

const overlap = (a: Set<string>, b: Set<string>): number => [...a].filter((x) => b.has(x)).length

// ── 점수 ─────────────────────────────────────────────

/** 굵은 머리말(**용어**)이 보기 글과 겹치면 크게, 본문은 작게, 보기 키워드가 줄에 그대로 있으면 크게 */
const scoreLine = ({ line, choiceText, keys }: { line: string; choiceText: string; keys: readonly string[] }): number => {
  const choice = bigrams(choiceText)
  const head = line.match(/^\*\*(.+?)\*\*/)?.[1] ?? ''
  const body = line.replace(/^\*\*.+?\*\*/, '')
  const keyHits = keys.filter((k) => k && line.includes(k)).length
  return (
    overlap(bigrams(stripParens(head)), choice) * HEAD_WEIGHT +
    overlap(bigrams(stripParens(body)), choice) * BODY_WEIGHT +
    keyHits * KEY_WEIGHT
  )
}

const choiceTextOf = (q: SplitInput, label: string): string => {
  const c = q.choices.find((x) => x.label === label)
  return `${c?.text ?? ''} ${c?.code ?? ''}`
}

/** scores[줄][정답 순번] */
const scoreMatrix = (q: SplitInput): number[][] =>
  q.explanation.correct.map((line) => q.answer.map((l) => scoreLine({ line, choiceText: choiceTextOf(q, l), keys: q.keys?.choices[l] ?? [] })))

// ── 배정 ─────────────────────────────────────────────

const spreadOf = (row: number[]): number => Math.max(...row) - Math.min(...row)

/** 줄이 정답 수보다 많을 때만: 점수 차가 작은 줄부터 공통으로 뺀다 (빼고도 정답 수만큼 남게) */
const findSharedLines = (scores: number[][], answerCount: number): Set<number> => {
  const byFlatness = scores.map((_, i) => i).sort((a, b) => spreadOf(scores[a]) - spreadOf(scores[b]))
  const shared = new Set<number>()
  for (const i of byFlatness) {
    if (scores.length - shared.size <= answerCount || spreadOf(scores[i]) >= SHARED_SPREAD) break
    shared.add(i)
  }
  return shared
}

/** 줄 n개를 정답 k개에 배정하는 모든 경우 (정답마다 한 줄 이상) */
const assignments = (n: number, k: number): number[][] => {
  const all = Array.from({ length: n }).reduce<number[][]>(
    (acc) => acc.flatMap((cur) => Array.from({ length: k }, (_, j) => [...cur, j])),
    [[]],
  )
  return all.filter((a) => Array.from({ length: k }, (_, j) => j).every((j) => a.includes(j)))
}

const sumOf = (xs: readonly number[]): number => xs.reduce((acc, x) => acc + x, 0)

/** 점수 합이 가장 큰 배정. 1등이 동점이면 null */
const bestAssignment = ({ scores, rows, answerCount }: { scores: number[][]; rows: number[]; answerCount: number }): number[] | null => {
  const ranked = assignments(rows.length, answerCount)
    .map((a) => ({ a, sum: sumOf(a.map((j, idx) => scores[rows[idx]][j])) }))
    .sort((x, y) => y.sum - x.sum)
  if (!ranked.length || (ranked[1] && ranked[1].sum === ranked[0].sum)) return null
  return ranked[0].a
}

// ── 결과 만들기 ───────────────────────────────────────

const emptySplit = (answers: readonly string[]): CorrectSplit => Object.fromEntries(answers.map((l) => [l, [] as string[]]))

/** 줄마다 붙일 정답 라벨(없으면 마지막 정답)로 나눈다 */
const groupLines = ({ lines, answers, labelOf }: { lines: readonly string[]; answers: readonly string[]; labelOf: (i: number) => string | undefined }): CorrectSplit => {
  const out = emptySplit(answers)
  const last = answers[answers.length - 1]
  lines.forEach((line, i) => {
    const l = labelOf(i)
    out[l && answers.includes(l) ? l : last].push(line)
  })
  return out
}

const fromCorrectFor = (q: SplitInput, fixed: readonly string[]): CorrectSplit | null =>
  fixed.every((l) => l === '*') ? null : groupLines({ lines: q.explanation.correct, answers: q.answer, labelOf: (i) => fixed[i] })

const fromScores = (q: SplitInput): CorrectSplit | null => {
  const scores = scoreMatrix(q)
  const shared = findSharedLines(scores, q.answer.length)
  const own = scores.map((_, i) => i).filter((i) => !shared.has(i))
  const best = bestAssignment({ scores, rows: own, answerCount: q.answer.length })
  if (!best) return null
  return groupLines({
    lines: q.explanation.correct,
    answers: q.answer,
    labelOf: (i) => {
      const at = own.indexOf(i)
      return at >= 0 ? q.answer[best[at]] : undefined
    },
  })
}

// ── 🔑 줄 나누기 ─────────────────────────────────────

/** 🔑 줄을 규칙 하나씩: 줄바꿈과 괄호 밖의 " / "로 자른다 */
export const keyRulesOf = (line: string): string[] =>
  line
    .split('\n')
    .flatMap((l) => {
      const parts: string[] = []
      let depth = 0
      let start = 0
      for (let i = 0; i < l.length; i++) {
        if (l[i] === '(') depth++
        if (l[i] === ')') depth--
        if (depth === 0 && l.startsWith(' / ', i)) {
          parts.push(l.slice(start, i))
          start = i + 3
        }
      }
      return [...parts, l.slice(start)]
    })
    .map((s) => s.trim())
    .filter(Boolean)

/** scores[규칙][정답 순번]: 보기 글 + 그 보기 몫 해설 줄과 겹치는 정도 */
const keyScoreMatrix = ({ q, rules, split }: { q: SplitInput; rules: readonly string[]; split: CorrectSplit }): number[][] =>
  rules.map((rule) =>
    q.answer.map((l) => scoreLine({ line: rule, choiceText: `${choiceTextOf(q, l)} ${split[l].map(stripParens).join(' ')}`, keys: q.keys?.choices[l] ?? [] })),
  )

/** 한 줄에서 점수가 가장 큰 정답 순번. 동점이거나 0이면 undefined */
const argmaxOf = (row: readonly number[]): number | undefined => {
  const top = Math.max(...row)
  return 0 < top && row.filter((s) => s === top).length === 1 ? row.indexOf(top) : undefined
}

/**
 * 정답이 여럿일 때 🔑 규칙을 정답 보기마다 나눈다.
 * authored lineFor(규칙마다 라벨, '*'=공통)가 있으면 그대로 따른다.
 * 없으면 규칙이 정답 수 이상일 때 모든 정답 보기가 하나 이상 받는 배정 중 점수 합이 가장 큰 것,
 * 아니면(또는 배정이 애매하면) 규칙마다 가장 많이 겹치는 정답 보기에. 그래도 애매하면 마지막 정답 보기에.
 */
export const splitKeyRules = ({ q, line, split }: { q: SplitInput; line: string; split: CorrectSplit }): CorrectSplit => {
  const rules = keyRulesOf(line)
  const fixed = q.keys?.lineFor
  if (fixed && fixed.length === rules.length) return groupLines({ lines: rules, answers: q.answer, labelOf: (i) => fixed[i] })
  const scores = keyScoreMatrix({ q, rules, split })
  const all = rules.map((_, i) => i)
  const best = rules.length >= q.answer.length ? bestAssignment({ scores, rows: all, answerCount: q.answer.length }) : null
  const indexOf = (i: number): number | undefined => (best ? best[i] : argmaxOf(scores[i]))
  return groupLines({
    lines: rules,
    answers: q.answer,
    labelOf: (i) => {
      const j = indexOf(i)
      return j === undefined ? undefined : q.answer[j]
    },
  })
}

export const splitCorrect = (q: SplitInput): CorrectSplit | null => {
  if (q.answer.length < 2) return null
  const fixed = q.explanation.correctFor
  return fixed && fixed.length === q.explanation.correct.length ? fromCorrectFor(q, fixed) : fromScores(q)
}
