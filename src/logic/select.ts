import type { QStat } from './progress'

/** 섞기 (rand를 넣으면 테스트에서 결과를 고정할 수 있다) */
export function shuffle<T>(arr: readonly T[], rand: () => number = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function sample<T>(arr: readonly T[], n: number, rand: () => number = Math.random): T[] {
  return shuffle(arr, rand).slice(0, n)
}

/**
 * 하루 30문항: 아직 안 푼 문제부터(문제 순서대로), 모자라면 오래전에 푼 문제부터 채운다.
 */
export function pickDaily(ids: readonly string[], stats: Record<string, QStat>, n = 30): string[] {
  const unseen = ids.filter((id) => !stats[id])
  if (unseen.length >= n) return unseen.slice(0, n)
  const seen = ids
    .filter((id) => stats[id])
    .sort((a, b) => stats[a].lastAt.localeCompare(stats[b].lastAt))
  return [...unseen, ...seen].slice(0, n)
}
