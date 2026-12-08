import { describe, expect, it } from 'vitest'
import { mixedOrder, mixedSets } from './examSets'

// 기출2처럼 유형 순서대로 번호가 붙은 문제 130개 (source 분류 = 유형)
const cats = ['AWS S3', '스토리지', '네트워크', '보안', '비용 관리']
const qs = Array.from({ length: 130 }, (_, i) => ({
  id: `q${726 + i}`,
  sections: [1],
  source: `기출2 ${cats[Math.floor(i / 26)]} 문제 ${(i % 26) + 1}`,
}))

describe('mixedSets', () => {
  it('세트마다 모든 유형이 비슷한 비율로 섞이고, 문제는 한 번씩만', () => {
    const sets = mixedSets(qs, 65)
    expect(sets.map((s) => s.length)).toEqual([65, 65])
    expect(new Set(sets.flat().map((q) => q.id)).size).toBe(130)
    for (const s of sets) {
      for (const c of cats) {
        const n = s.filter((q) => q.source.includes(c)).length
        expect(n).toBeGreaterThanOrEqual(12)
        expect(n).toBeLessThanOrEqual(14)
      }
    }
  })

  it('유형이 길게 이어지지 않는다', () => {
    for (const s of mixedSets(qs, 65)) {
      let run = 0
      let max = 0
      s.forEach((q, i) => {
        run = i > 0 && s[i - 1].source.split(' 문제')[0] === q.source.split(' 문제')[0] ? run + 1 : 1
        max = Math.max(max, run)
      })
      expect(max).toBeLessThan(6)
    }
  })

  it('같은 입력이면 늘 같은 세트', () => {
    expect(mixedSets(qs, 65)).toEqual(mixedSets([...qs].reverse(), 65))
  })
})

describe('mixedOrder (섞어 풀기)', () => {
  const picked = ['s3', 'storage', 'network', 'security', 'cost']
  it('앞쪽 절반에도 고른 유형이 모두 비슷하게 나오고, 문제는 한 번씩만', () => {
    const order = mixedOrder(qs, { picked })
    expect(new Set(order.map((q) => q.id)).size).toBe(130)
    const half = order.slice(0, 65)
    for (const c of cats) {
      const n = half.filter((q) => q.source.includes(c)).length
      expect(n).toBeGreaterThanOrEqual(12)
      expect(n).toBeLessThanOrEqual(14)
    }
  })
  it('부를 때마다 순서가 바뀐다', () => {
    expect(mixedOrder(qs, { picked }).map((q) => q.id)).not.toEqual(mixedOrder(qs, { picked }).map((q) => q.id))
  })
})
