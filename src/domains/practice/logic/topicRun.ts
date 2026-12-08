import type { Question } from '../../../data/schema.ts'
import { topicByKey, topicsOf, type Topic } from '../../../data/topics.ts'
import { mixedOrder } from '../../../shared/logic/examSets.ts'
import type { QStat } from '../../../shared/logic/progress.ts'

/** 주소의 n(문제 수)을 읽는다. 없거나 이상하면 0(전체) */
export const parseCount = (v: string | null): number => {
  const n = Number(v)
  return Number.isInteger(n) && n > 0 ? n : 0
}

/** 유형별 풀기 주소. 전체를 풀면 n을 붙이지 않는다 */
export const topicRunPath = ({ keys, n, total }: { keys: readonly string[]; n: number; total: number }): string =>
  `/topic/run?t=${keys.join(',')}${n < total ? `&n=${n}` : ''}`

/** 고른 유형 중 하나라도 걸친 문제 (여러 유형에 걸쳐도 한 번만) */
export const questionsInTopics = (pool: readonly Question[], keys: readonly string[]): Question[] =>
  pool.filter((q) => topicsOf(q).some((k) => keys.includes(k)))

/**
 * 유형별 풀기 문제 순서: 고른 유형을 비율대로 고르게 흩뿌려 섞고(mixedOrder) 앞에서 limit개.
 * 고르게 흩뿌린 순서라 앞에서 잘라도 유형이 비율대로 들어간다. limit 0 = 전체.
 */
export const topicRunIds = ({ pool, keys, limit }: { pool: readonly Question[]; keys: readonly string[]; limit: number }): string[] =>
  mixedOrder(questionsInTopics(pool, keys), { picked: [...keys] })
    .slice(0, limit || undefined)
    .map((q) => q.id)

export type TopicRow = { topic: Topic; total: number; unseen: number; accuracy: number | null }

/** 유형마다 문제 수·안 푼 문제 수·정답률 */
export const topicRows = ({ topics, pool, stats }: { topics: readonly Topic[]; pool: readonly Question[]; stats: Record<string, QStat> }): TopicRow[] =>
  topics.map((topic) => {
    const qs = pool.filter((q) => topicsOf(q).includes(topic.key))
    const seen = qs.filter((q) => stats[q.id])
    const seenCount = seen.reduce((n, q) => n + stats[q.id].seen, 0)
    const correct = seen.reduce((n, q) => n + stats[q.id].correct, 0)
    return { topic, total: qs.length, unseen: qs.length - seen.length, accuracy: seenCount ? Math.round((correct / seenCount) * 100) : null }
  })



/** "몇 문제 풀까요?" 처음 값: 지난번 고른 수(없거나 넘치면 전체) */
export const initialPickCount = (last: number, total: number): number => (last && last < total ? last : total)

/** 고른 유형 묶음 이름: 하나면 그 유형 이름 */
export const mixName = (chosen: readonly string[]): string => (chosen.length === 1 ? (topicByKey(chosen[0])?.name ?? '') : `${chosen.length}개 유형 섞어 풀기`)

/** 섞어 풀기 버튼 글자 */
export const mixStartLabel = (chosen: readonly string[]): string => (chosen.length === 1 ? `${topicByKey(chosen[0])?.name} 풀기` : `${chosen.length}개 유형 섞어 풀기`)
