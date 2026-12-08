import { describe, expect, it } from 'vitest'
import type { Question } from '../../../data/schema'
import { searchQuestions } from './search'

describe('검색', () => {
  const q = ({ n, services, stem }: { n: number; services: string[]; stem: string }) => ({ id: `q${n}`, order: n, numbers: [n], services, sections: [17], stem, choices: [] }) as unknown as Question
  const list = [q({ n: 1, services: ['SQS'], stem: '대기열 문제' }), q({ n: 2, services: ['Aurora'], stem: '데이터베이스' }), q({ n: 123, services: ['S3'], stem: '버킷' })]
  it('번호로', () => {
    expect(searchQuestions(list, '123').map((x) => x.id)).toEqual(['q123'])
    expect(searchQuestions(list, 'Q2').map((x) => x.id)).toEqual(['q2'])
  })
  it('서비스 이름으로', () => {
    expect(searchQuestions(list, 'sqs').map((x) => x.id)).toEqual(['q1'])
  })
})
