import { describe, expect, it } from 'vitest'
import { keyRulesOf, splitCorrect, splitKeyRules } from './correctSplit'
import type { Question } from '../../data/schema'
import raw from '../../../public/data/questions.json?raw'

const base = {
  choices: [
    { label: 'A', text: '역할' },
    { label: 'B', text: 'Amazon Simple Email Service(Amazon SES)를 사용하여 보고서를 이메일로 보냅니다.' },
    { label: 'C', text: '기타' },
    { label: 'D', text: 'AWS Lambda 함수를 호출하는 Amazon EventBridge 예약 이벤트를 생성합니다.' },
  ],
  keys: { line: 'x', stem: [], choices: { B: ['Amazon SES'], D: ['AWS Lambda 함수'] } },
} as unknown as Pick<Question, 'choices' | 'keys'>

const ex = (correct: string[], correctFor?: string[]) => ({ correct, wrong: {}, notes: [], ...(correctFor ? { correctFor } : {}) })

describe('정답 이유 나누기', () => {
  it('줄 순서가 정답 순서와 달라도 맞는 보기에 붙음', () => {
    const lines = ['**EventBridge 예약 규칙**(일정 따라): 매일 Lambda를 불러요.', '**Amazon SES**(이메일 발송): 보고서를 보내요.']
    const s = splitCorrect({ ...base, answer: ['B', 'D'], explanation: ex(lines) })
    expect(s).toEqual({ B: [lines[1]], D: [lines[0]] })
  })
  it('정답이 하나면 나누지 않음', () => {
    expect(splitCorrect({ ...base, answer: ['B'], explanation: ex(['**Amazon SES**: 보내요.']) })).toBeNull()
  })
  it('correctFor가 있으면 그대로, 모두 *면 한꺼번에', () => {
    const lines = ['첫 줄 설명이에요.', '둘째 줄 설명이에요.']
    expect(splitCorrect({ ...base, answer: ['B', 'D'], explanation: ex(lines, ['D', 'B']) })).toEqual({ B: [lines[1]], D: [lines[0]] })
    expect(splitCorrect({ ...base, answer: ['B', 'D'], explanation: ex(lines, ['*', '*']) })).toBeNull()
  })
})

describe('정답 이유 나누기: 실제 문제', () => {
  const bank = JSON.parse(raw) as { questions: Question[] }
  const byNum = (n: number) => bank.questions.find((q) => q.numbers.includes(n))!

  it('Q767: C·E 카드에 각자 줄 하나씩', () => {
    const q = byNum(767)
    expect(splitCorrect(q)).toEqual({ C: [q.explanation.correct[0]], E: [q.explanation.correct[1]] })
  })
  it('Q51: 해설 줄 순서(D 먼저)가 정답 순서와 달라도 맞는 보기에', () => {
    const q = byNum(51)
    expect(splitCorrect(q)).toEqual({ B: [q.explanation.correct[1]], D: [q.explanation.correct[0]] })
  })
  it('Q292: 두 보기 공통 줄(Athena)은 마지막 정답 보기에', () => {
    const q = byNum(292)
    const s = splitCorrect(q)!
    expect(s.A).toEqual([q.explanation.correct[0]])
    expect(s.B).toEqual(q.explanation.correct.slice(1))
  })
  it('correctFor 모두 * → 첫 정답 보기에 한꺼번에(null)', () => {
    const q = { ...byNum(423), explanation: { ...byNum(423).explanation, correctFor: ['*', '*'] } }
    expect(splitCorrect(q)).toBeNull()
  })
  it('정답 여럿인 문제는 모든 정답 보기가 한 줄 이상 받거나 한꺼번에(null)', () => {
    for (const q of bank.questions.filter((x) => x.answer.length > 1)) {
      const s = splitCorrect(q)
      if (!s) continue
      for (const l of q.answer) expect(s[l].length, `${q.id} ${l}`).toBeGreaterThan(0)
      expect(Object.values(s).flat().sort(), q.id).toEqual([...q.explanation.correct].sort())
    }
  })
})

describe('🔑 규칙 나누기', () => {
  const bank = JSON.parse(raw) as { questions: Question[] }
  const byNum = (n: number) => bank.questions.find((q) => q.numbers.includes(n))!
  const keySplit = (q: Question) => splitKeyRules({ q, line: q.keys!.line, split: splitCorrect(q)! })

  it('줄바꿈과 괄호 밖 " / "로 자름', () => {
    expect(keyRulesOf("'a' 나오면 → X(b / c) / 'd' 나오면 → Y\n'e' 나오면 → Z")).toEqual(["'a' 나오면 → X(b / c)", "'d' 나오면 → Y", "'e' 나오면 → Z"])
  })
  it('Q779: 다중 AZ 규칙은 B, 예약된 조정 규칙은 E', () => {
    const s = keySplit(byNum(779))
    expect(s.B).toEqual(["'한 리전 안 고가용성' 나오면 → 다중 AZ"])
    expect(s.E).toEqual(["'매일 같은 시각 급증' 나오면 → 예약된 조정"])
  })
  it('Q125: keyFor가 있으면 그대로', () => {
    const q = byNum(125)
    const s = keySplit(q)
    expect(s.A).toHaveLength(1)
    expect(s.E[0]).toContain('ALB')
  })
  it('정답이 여럿이면 정답 보기마다 🔑 규칙이 하나 이상 붙음', () => {
    const missing = bank.questions
      .filter((x) => x.answer.length > 1 && x.keys)
      .flatMap((q) => {
        const split = splitCorrect(q)
        if (!split) return [`${q.id} 정답 이유를 못 나눔`]
        const s = splitKeyRules({ q, line: q.keys!.line, split })
        return q.answer.filter((l) => !s[l]?.length).map((l) => `${q.id} ${l}`)
      })
    expect(missing).toEqual([])
  })
  it('나눠도 규칙이 빠지거나 겹치지 않음', () => {
    for (const q of bank.questions.filter((x) => x.answer.length > 1 && x.keys)) {
      const split = splitCorrect(q)
      if (!split) continue
      const s = splitKeyRules({ q, line: q.keys!.line, split })
      expect(Object.values(s).flat().sort(), q.id).toEqual(keyRulesOf(q.keys!.line).sort())
    }
  })
})
