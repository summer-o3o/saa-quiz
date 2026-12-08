import { useMemo } from 'react'
import { useBank } from '../../../data/bank'
import { TOPICS } from '../../../data/topics'
import { topicRows } from '../logic/topicRun'
import { useProgress, useScope } from '../../../store/progress'

/** 유형별 풀기 목록: 범위(전체·새 기출)에 맞는 문제 모음과 유형마다 문제 수·정답률 */
export const useTopicRows = () => {
  const questions = useBank((s) => s.bank?.questions)
  const stats = useProgress((s) => s.stats)
  const [scope, setScope] = useScope('topic')
  const all = useMemo(() => questions ?? [], [questions])
  const newCount = all.filter((q) => q.flags.new).length
  const onlyNew = scope === 'new' && newCount > 0
  const pool = useMemo(() => (onlyNew ? all.filter((q) => q.flags.new) : all), [all, onlyNew])
  const rows = useMemo(() => topicRows({ topics: TOPICS, pool, stats }), [pool, stats])
  const usable = rows.filter((r) => r.total).map((r) => r.topic.key)
  return { allCount: all.length, newCount, onlyNew, setScope, pool, rows, usable }
}
