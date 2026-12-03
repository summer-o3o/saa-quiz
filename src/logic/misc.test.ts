import { describe, expect, it } from 'vitest'
import { normalizeText } from '../data/normalize'
import { ENCOURAGE, pickPhrase, PRAISE } from './phrases'
import { pickDaily } from './select'
import { searchQuestions } from './search'
import type { Question } from '../data/schema'

describe('문구', () => {
  it('칭찬·격려 문구가 10개 이상이고 연달아 같은 문구가 나오지 않음', () => {
    expect(PRAISE.length).toBeGreaterThanOrEqual(10)
    expect(ENCOURAGE.length).toBeGreaterThanOrEqual(10)
    let last: string | undefined
    for (let i = 0; i < 200; i++) {
      const p = pickPhrase(PRAISE, last)
      expect(p).not.toBe(last)
      last = p
    }
  })
})

describe('하루 30문항 고르기', () => {
  it('안 푼 문제부터, 모자라면 오래전에 푼 문제', () => {
    const ids = ['q1', 'q2', 'q3', 'q4']
    const stats = {
      q1: { seen: 1, correct: 1, wrong: 0, lastAt: '2026-12-02', lastCorrect: true, lastPicked: [] },
      q3: { seen: 1, correct: 1, wrong: 0, lastAt: '2026-12-01', lastCorrect: true, lastPicked: [] },
    }
    expect(pickDaily(ids, stats, 3)).toEqual(['q2', 'q4', 'q3'])
  })
})

describe('문장 다듬기', () => {
  it('영어 뒤 조사 앞 빈칸, 숫자 단위 빈칸', () => {
    expect(normalizeText('Amazon S3 를 사용하여 3 개의 가용 영역')).toBe('Amazon S3를 사용하여 3개의 가용 영역')
    expect(normalizeText('Route 53 대기 시간')).toBe('Route 53 대기 시간')
    expect(normalizeText('S3 이벤트 알림')).toBe('S3 이벤트 알림')
  })
})

describe('검색', () => {
  const q = (n: number, services: string[], stem: string) => ({ id: `q${n}`, order: n, numbers: [n], services, sections: [17], stem, choices: [] }) as unknown as Question
  const list = [q(1, ['SQS'], '대기열 문제'), q(2, ['Aurora'], '데이터베이스'), q(123, ['S3'], '버킷')]
  it('번호로', () => {
    expect(searchQuestions(list, '123').map((x) => x.id)).toEqual(['q123'])
    expect(searchQuestions(list, 'Q2').map((x) => x.id)).toEqual(['q2'])
  })
  it('서비스 이름으로', () => {
    expect(searchQuestions(list, 'sqs').map((x) => x.id)).toEqual(['q1'])
  })
})
