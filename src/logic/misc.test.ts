import { describe, expect, it } from 'vitest'
import { normalizeText } from '../data/normalize'
import { ENCOURAGE, pickPhrase, PRAISE } from './phrases'
import { reviewOrder, singleOrder } from './select'
import { topicsOf, TOPICS } from '../data/topics'
import { findHighlights, splitMarks } from './keywords'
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

describe('유형별 풀기', () => {
  it('유형 순서는 새 기출 분류 순서로 고정', () => {
    expect(TOPICS.map((t) => t.name)).toEqual(['S3', '스토리지', '데이터 전송', '데이터베이스', '컴퓨팅 1 · EC2와 확장', '컴퓨팅 2 · 서버리스와 컨테이너', '컴퓨팅 3 · 메시징과 자동화', '네트워크', '데이터 분석', '보안', '비용 관리'])
  })
  it('새 기출은 원래 분류 하나로', () => {
    expect(topicsOf({ sections: [12, 27], source: '기출2 컴퓨팅 - 2 문제 3' })).toEqual(['compute2'])
    expect(topicsOf({ sections: [5], source: '기출2 비용 관리 문제 1' })).toEqual(['cost'])
  })
  it('첫 PDF 문제는 섹션으로 (여러 섹션이면 여러 유형, 순서는 유형 순서), 비용 서비스면 비용 관리에도', () => {
    expect(topicsOf({ sections: [27, 13, 14] })).toEqual(['s3', 'network'])
    expect(topicsOf({ sections: [5], services: ['스팟 인스턴스'] })).toEqual(['compute1', 'cost'])
    expect(topicsOf({ sections: [99] })).toEqual(['compute3'])
  })
  it('모든 섹션(1~33)이 유형 하나에만 들어감', () => {
    const all = TOPICS.flatMap((t) => t.sections)
    expect(new Set(all).size).toBe(all.length)
    for (let n = 1; n <= 33; n++) expect(all).toContain(n)
  })
})

describe('학습 포인트 형광펜', () => {
  const q = {
    stem: '회사는 S3의 JSON 로그를 SQL로 분석하려고 합니다. 최소한의 운영 오버헤드로 충족하는 솔루션은?',
    answer: ['B'],
    choices: [
      { label: 'A', text: 'EC2에 Athena 비슷한 도구를 직접 설치합니다.' },
      { label: 'B', text: 'Amazon Athena로 S3를 바로 쿼리합니다.' },
      { label: 'C', text: 'Amazon Redshift 클러스터에 넣습니다.' },
    ],
  }
  it('문제 글 키워드와 정답 보기 키워드를 짝지음, 오답 보기에는 칠하지 않음', () => {
    const h = findHighlights(q)
    expect(h.stem).toContain('운영 오버헤드')
    expect(h.points.map((p) => p.answer)).toContain('Athena')
    expect(Object.keys(h.choices)).toEqual(['B'])
  })
  it('정답 보기에 짝이 없으면 학습 포인트 없음', () => {
    expect(findHighlights({ ...q, answer: ['C'] }).points.filter((p) => p.answer === 'Athena')).toEqual([])
  })
  it('글을 칠할 조각으로 나눔 (긴 키워드 먼저)', () => {
    expect(splitMarks('S3 Glacier Deep Archive로', ['Glacier', 'Glacier Deep Archive'])).toEqual([
      { text: 'S3 ', mark: false },
      { text: 'Glacier Deep Archive', mark: true },
      { text: '로', mark: false },
    ])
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
    expect(sessionTitle({ kind: 'daily', onlyNew: true })).toBe('하루 30문항 (새 기출) (예전 기록)')
  })
  it('예전 저장 기록에는 범위 설정이 없어도 전체로 채워짐', () => {
    const m = migrateProgress({ settings: { examMinutes: 130, scope: { topic: 'all' } } }, 3)
    expect(m.settings.scope).toEqual({ exam: 'new', topic: 'all', single: 'new', review: 'new' })
  })
  it('기본 범위는 새 기출만, v2 기록은 한 번 새 기출만으로 맞춤', () => {
    expect(migrateProgress({}, 3).settings.scope).toEqual({ exam: 'new', topic: 'new', single: 'new', review: 'new' })
    expect(migrateProgress({ settings: { scope: { exam: 'all', topic: 'all', single: 'all', review: 'all' } } }, 2).settings.scope).toEqual({ exam: 'new', topic: 'new', single: 'new', review: 'new' })
  })
  it('하루 30문항이 없어져서 예전 설정·진행 중 세션은 버림', () => {
    const m = migrateProgress({ settings: { dailyImmediate: true, scope: { daily: 'new' } }, activeDaily: { kind: 'daily' } }, 2) as unknown as Record<string, unknown> & { settings: Record<string, unknown> }
    expect(m.activeDaily).toBeUndefined()
    expect(m.settings.dailyImmediate).toBeUndefined()
    expect(m.settings.scope).toEqual({ exam: 'new', topic: 'new', single: 'new', review: 'new' })
  })
})
