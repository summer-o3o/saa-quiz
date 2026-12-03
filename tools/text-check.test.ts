import { describe, expect, it } from 'vitest'
import { crossQuestionDuplicates, hangulRatio } from './text-check.ts'

describe('hangulRatio', () => {
  it('영어 원문은 0, 한국어 문장은 높게', () => {
    expect(hangulRatio('A solutions architect needs to reduce costs.')).toBe(0)
    expect(hangulRatio('회사는 Amazon S3에 데이터를 저장합니다.')).toBeGreaterThan(0.5)
  })
})

describe('crossQuestionDuplicates', () => {
  const qs = [
    { id: 'q1', choices: [{ label: 'A', text: '같은 문장이 들어간 아주 긴 보기 문장입니다.' }, { label: 'B', text: 'S3' }] },
    { id: 'q2', choices: [{ label: 'C', text: '같은 문장이 들어간  아주 긴 보기 문장입니다.' }, { label: 'D', text: 'S3' }] },
  ]
  it('다른 문제와 똑같은 긴 보기는 실패 (짧은 서비스 이름은 무시)', () => {
    const out = crossQuestionDuplicates(qs, [])
    expect(out).toHaveLength(1)
    expect(out[0]).toContain('Q1 A, Q2 C')
  })
  it('확인 목록에 있으면 통과', () => {
    expect(crossQuestionDuplicates(qs, [{ ids: ['q1', 'q2'], reason: '테스트' }])).toEqual([])
  })
})
