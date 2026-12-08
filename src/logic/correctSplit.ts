import type { Question } from '../data/schema.ts'

/**
 * 정답이 여러 개일 때 정답 이유 줄을 정답 보기마다 나눈다.
 * 줄마다 굵은 머리말(**용어**)·본문·키워드가 어느 정답 보기 글과 겹치는지 점수를 매기고,
 * 모든 정답 보기가 한 줄 이상 받도록 점수 합이 가장 큰 배정을 고른다.
 * 어느 보기와도 고르게 겹치는 줄(두 보기 공통 설명)은 마지막 정답 보기에 붙인다.
 * 배정이 애매하면(점수 합 동점) null → 예전처럼 첫 정답 보기에 모두.
 */
export type CorrectSplit = Record<string, string[]>

const stripParens = (s: string) => {
  let prev = ''
  while (prev !== s) {
    prev = s
    s = s.replace(/\([^()]*\)/g, ' ')
  }
  return s
}

const grams = (s: string) => {
  const t = s.replace(/[\s*'"·,.:→+\-/]/g, '').toLowerCase()
  const g = new Set<string>()
  for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2))
  return g
}

const overlap = (a: Set<string>, b: Set<string>) => {
  let n = 0
  for (const x of a) if (b.has(x)) n++
  return n
}

function lineScore(line: string, choiceText: string, keys: readonly string[]): number {
  const cg = grams(choiceText)
  const head = line.match(/^\*\*(.+?)\*\*/)?.[1] ?? ''
  const body = line.replace(/^\*\*.+?\*\*/, '')
  let s = overlap(grams(stripParens(head)), cg) * 3 + overlap(grams(stripParens(body)), cg) * 0.3
  for (const k of keys) if (k && line.includes(k)) s += 5
  return s
}

/** 이 점수 차보다 작으면 그 줄은 여러 정답 보기 공통 설명 */
const SHARED_SPREAD = 3

export function splitCorrect(q: Pick<Question, 'answer' | 'choices' | 'explanation' | 'keys'>): CorrectSplit | null {
  const answers = q.answer
  const lines = q.explanation.correct
  if (answers.length < 2) return null
  const fixed = q.explanation.correctFor
  if (fixed && fixed.length === lines.length) {
    if (fixed.every((l) => l === '*')) return null
    const out: CorrectSplit = Object.fromEntries(answers.map((l) => [l, [] as string[]]))
    lines.forEach((line, i) => out[answers.includes(fixed[i]) ? fixed[i] : answers[answers.length - 1]].push(line))
    return out
  }
  const scores = lines.map((line) =>
    answers.map((l) => {
      const c = q.choices.find((x) => x.label === l)
      return lineScore(line, `${c?.text ?? ''} ${c?.code ?? ''}`, q.keys?.choices[l] ?? [])
    }),
  )
  // 줄이 정답 수보다 많을 때만: 어느 보기와도 고르게 겹치는 줄은 공통 설명으로 빼 둔다 (빼고도 정답 수만큼 남게)
  const spread = (i: number) => Math.max(...scores[i]) - Math.min(...scores[i])
  const shared = new Set<number>()
  for (const i of lines.map((_, i) => i).sort((a, b) => spread(a) - spread(b))) {
    if (lines.length - shared.size <= answers.length || spread(i) >= SHARED_SPREAD) break
    shared.add(i)
  }
  const own = lines.map((_, i) => i).filter((i) => !shared.has(i))

  let best: number[] | null = null
  let bestSum = -Infinity
  let secondSum = -Infinity
  const cur: number[] = []
  const walk = (k: number) => {
    if (k === own.length) {
      if (!answers.every((_, j) => cur.includes(j))) return
      const sum = cur.reduce((acc, j, idx) => acc + scores[own[idx]][j], 0)
      if (sum > bestSum) {
        secondSum = bestSum
        bestSum = sum
        best = [...cur]
      } else if (sum > secondSum) secondSum = sum
      return
    }
    for (let j = 0; j < answers.length; j++) {
      cur.push(j)
      walk(k + 1)
      cur.pop()
    }
  }
  walk(0)
  if (!best || bestSum === secondSum) return null

  const out: CorrectSplit = Object.fromEntries(answers.map((l) => [l, [] as string[]]))
  const pick: number[] = best
  const last = answers[answers.length - 1]
  lines.forEach((line, i) => {
    const at = own.indexOf(i)
    out[at >= 0 ? answers[pick[at]] : last].push(line)
  })
  return out
}
