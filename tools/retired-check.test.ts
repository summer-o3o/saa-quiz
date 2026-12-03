import { describe, expect, it } from 'vitest'
import { missingRetiredNotes } from './retired-check.ts'

const svc = [{ name: 'Snowball Edge', pattern: 'Snowball', noteMatch: 'Snowball Edge는', note: 'Snowball Edge는 …' }]
const q = (notes: string[], text = 'AWS Snowball Edge 디바이스를 주문합니다.') => ({
  id: 'q1',
  stem: '데이터를 옮기는 방법은?',
  choices: [{ text }],
  explanation: { notes },
})

describe('missingRetiredNotes', () => {
  it('보기에 종료 서비스가 나오는데 참고 줄이 없으면 실패', () => {
    expect(missingRetiredNotes([q([])], svc)).toHaveLength(1)
  })
  it('참고 줄이 있으면 통과', () => {
    expect(missingRetiredNotes([q(['Snowball Edge는 2025년 11월부터 …'])], svc)).toEqual([])
  })
  it('이름이 안 나오면 검사 안 함', () => {
    expect(missingRetiredNotes([q([], 'AWS DataSync를 사용합니다.')], svc)).toEqual([])
  })
})
