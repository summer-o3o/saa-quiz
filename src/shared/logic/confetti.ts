const PALETTE = ['var(--c-primary)', 'var(--c-ok)', 'var(--c-warn)', 'var(--c-flame)', 'var(--c-bad)'] as const
const MOD = 2147483647

export type ConfettiPiece = { id: string; x: number; y: number; r: number; c: string; s: number }

/** seed로 정해지는 색종이 조각들 (렌더 중 Math.random 대신 의사 난수) */
export const confettiPieces = ({ seed, count }: { seed: number; count: number }): ConfettiPiece[] => {
  let state = seed % MOD || 1
  const rnd = () => {
    state = (state * 16807) % MOD
    return state / MOD
  }
  return Array.from({ length: count }, (_, i) => ({
    id: `${seed}-${i}`,
    x: (rnd() - 0.5) * 340,
    y: -(120 + rnd() * 200),
    r: rnd() * 540 - 270,
    c: PALETTE[i % PALETTE.length],
    s: 6 + rnd() * 6,
  }))
}
