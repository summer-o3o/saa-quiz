import type { Question } from '../../data/schema.ts'

/** "Q12 = Q340" (중복으로 합친 번호까지) */
export const questionNumbers = (q: Pick<Question, 'numbers'>): string => q.numbers.map((n) => `Q${n}`).join(' = ')
