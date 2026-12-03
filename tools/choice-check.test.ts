import { describe, expect, it } from 'vitest'
import { choiceProblems } from './choice-check.ts'

describe('choiceProblems (데이터 검사: 보기 내용)', () => {
  it('정상 보기는 문제 없음', () => {
    expect(choiceProblems([{ label: 'A', text: 'Amazon S3' }, { label: 'B', text: 'Amazon EFS' }])).toEqual([])
  })
  it('빈 보기(그림만 있어도)는 실패', () => {
    expect(choiceProblems([{ label: 'A', text: '' }, { label: 'B', text: 'Amazon EFS' }])[0]).toContain('보기 A가 비어 있음')
  })
  it('그림에서 옮겨 적은 code가 있으면 통과', () => {
    expect(choiceProblems([{ label: 'A', text: '', code: '"Effect": "Allow"' }, { label: 'B', text: 'EFS 사용' }])).toEqual([])
  })
  it('3자 미만 보기는 실패', () => {
    expect(choiceProblems([{ label: 'A', text: 'ab' }, { label: 'B', text: 'Amazon EFS' }])[0]).toContain('3자 미만')
  })
  it('내용이 같은 보기는 실패 (공백 차이 무시)', () => {
    expect(choiceProblems([{ label: 'A', text: 'Amazon  S3' }, { label: 'B', text: 'Amazon S3' }])[0]).toContain('보기 A와 B의 내용이 같음')
  })
})
