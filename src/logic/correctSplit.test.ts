import { describe, expect, it } from 'vitest'
import { splitCorrect } from './correctSplit'
import type { Question } from '../data/schema'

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
