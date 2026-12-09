import type { Question } from '../../data/schema.ts'
import { topicByKey, topicsOf } from '../../data/topics.ts'

/** "Q12 = Q340" (중복으로 합친 번호까지) */
export const questionNumbers = (q: Pick<Question, 'numbers'>): string => q.numbers.map((n) => `Q${n}`).join(' = ')

/** 문제 분류 한 줄: 새 기출은 원래 위치("기출2 AWS S3 문제 1"), 예전 기출도 같은 분류 이름으로("기출1 컴퓨팅 - 1, 비용 관리") */
export const questionCategoryOf = (q: Pick<Question, 'sections' | 'services' | 'core' | 'source'>): string => {
  if (q.source) return q.source
  const categories = topicsOf(q).map((k) => topicByKey(k)?.source ?? k)
  return `기출1 ${categories.join(', ')}`
}
