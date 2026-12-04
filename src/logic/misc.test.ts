import { describe, expect, it } from 'vitest'
import { normalizeText } from '../data/normalize'
import { ENCOURAGE, pickPhrase, PRAISE } from './phrases'
import { pickDaily, reviewOrder, singleOrder } from './select'
import { searchQuestions } from './search'
import { sessionTitle } from './stats'
import { migrateProgress } from '../store/progress'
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
    const picked = pickDaily(ids, stats, 3)
    expect([...picked].sort()).toEqual(['q2', 'q3', 'q4'])
  })
  it('안 푼 문제가 넉넉하면 안 푼 문제에서만, 매번 다른 순서가 될 수 있다', () => {
    const ids = Array.from({ length: 50 }, (_, i) => `q${i}`)
    const picked = pickDaily(ids, { q0: { seen: 1, correct: 1, wrong: 0, lastAt: '2026-12-01', lastCorrect: true, lastPicked: [] } }, 30)
    expect(picked).toHaveLength(30)
    expect(new Set(picked).size).toBe(30)
    expect(picked).not.toContain('q0')
    expect(picked).not.toEqual(ids.slice(1, 31))
  })
})

describe('문제 순서 섞기', () => {
  const stat = { seen: 1, correct: 1, wrong: 0, lastAt: '2026-12-01', lastCorrect: true, lastPicked: [] }
  it('한 문제씩: 처음엔 안 푼 문제가 먼저', () => {
    const order = singleOrder(['a', 'b', 'c', 'd'], undefined, { a: stat, c: stat })
    expect(order.slice(0, 2).sort()).toEqual(['b', 'd'])
    expect(order.slice(2).sort()).toEqual(['a', 'c'])
  })
  it('한 문제씩: 저장된 순서는 유지, 없어진 문제는 빼고 새 문제는 뒤에', () => {
    expect(singleOrder(['a', 'b', 'c', 'e'], ['c', 'x', 'a', 'b'], {})).toEqual(['c', 'a', 'b', 'e'])
  })
  it('오답노트: 고른 문제부터, 나머지는 섞임', () => {
    const order = reviewOrder(['a', 'b', 'c', 'd'], 'c')
    expect(order[0]).toBe('c')
    expect([...order].sort()).toEqual(['a', 'b', 'c', 'd'])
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

describe('새 기출만 범위', () => {
  it('세션 제목에 새 기출 표시', () => {
    expect(sessionTitle({ kind: 'set', setNo: 2 })).toBe('실전 2세트')
    expect(sessionTitle({ kind: 'set', setNo: 2, onlyNew: true })).toBe('실전 새 기출 2세트')
    expect(sessionTitle({ kind: 'random', onlyNew: true })).toBe('실전 새 기출 랜덤 65문제')
    expect(sessionTitle({ kind: 'daily', onlyNew: true })).toBe('하루 30문항 (새 기출)')
  })
  it('예전 저장 기록에는 범위 설정이 없어도 전체로 채워짐', () => {
    const m = migrateProgress({ settings: { examMinutes: 130, scope: { daily: 'new' } } }, 2)
    expect(m.settings.scope).toEqual({ exam: 'all', daily: 'new', single: 'all', review: 'all' })
  })
})
