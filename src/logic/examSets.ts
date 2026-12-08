import { topicsOf } from '../data/topics.ts'
import type { Question } from '../data/schema.ts'

/** 문자열 → [0, 1) 고정 값 (FNV-1a). 같은 id는 늘 같은 값이라 세트 구성이 빌드마다 바뀌지 않는다. */
function hash01(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  // 비슷한 id(q726, q727…)끼리 값이 몰리지 않게 비트를 한 번 더 섞는다 (murmur3 fmix32)
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 2 ** 32
}

type SetQ = Pick<Question, 'id' | 'sections'> & Partial<Pick<Question, 'source' | 'services' | 'core'>>

/**
 * 실제 시험처럼 유형이 섞인 실전 세트를 만든다.
 * 1) 유형(첫 번째 유형)마다 문제를 고정 무작위 순서로 늘어놓고, 유형 안 위치 비율((j+흔들림)/개수)로 전체를 한 줄로 세운다
 *    → 어느 구간을 잘라도 유형 비율이 전체와 비슷하다.
 * 2) size문제씩 자르고, 세트 안 순서도 고정 무작위로 섞는다.
 * 마지막 남는 조각(size개 미만)도 돌려준다. 버릴지는 부르는 쪽이 정한다.
 */
export function mixedSets<T extends SetQ>(qs: T[], size: number): T[][] {
  const groups = new Map<string, T[]>()
  for (const q of qs) {
    const k = topicsOf(q)[0] ?? 'etc'
    groups.set(k, [...(groups.get(k) ?? []), q])
  }
  const line: { q: T; pos: number }[] = []
  for (const [k, g] of groups) {
    const sorted = [...g].sort((a, b) => hash01(`mix:${a.id}`) - hash01(`mix:${b.id}`))
    sorted.forEach((q, j) => line.push({ q, pos: (j + hash01(`pos:${k}:${q.id}`)) / sorted.length }))
  }
  line.sort((a, b) => a.pos - b.pos || a.q.id.localeCompare(b.q.id))
  const out: T[][] = []
  for (let i = 0; i < line.length; i += size) {
    out.push(
      line
        .slice(i, i + size)
        .map((x) => x.q)
        .sort((a, b) => hash01(`order:${a.id}`) - hash01(`order:${b.id}`)),
    )
  }
  return out
}
