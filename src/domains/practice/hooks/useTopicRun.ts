import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useBank } from '../../../data/bank'
import { TOPICS } from '../../../data/topics'
import { parseCount, topicRunIds } from '../logic/topicRun'
import { useScope } from '../../../store/progress'
import { useSavedQuiz } from './useSavedQuiz'

/**
 * 유형별 풀기 한 판: 주소(t·n·resume)에서 유형·문제 수를 읽고 문제 순서를 만든다.
 * 들어올 때와 again()을 부를 때마다 순서를 새로 섞는다. ?resume=1이면 처음 한 판만 저장된 순서로.
 */
export const useTopicRun = () => {
  const questions = useBank((s) => s.bank?.questions)
  const [scope] = useScope('topic')
  const [params] = useSearchParams()
  const tParam = params.get('t') ?? ''
  const limit = parseCount(params.get('n'))
  const saved = useSavedQuiz('topic')
  const topics = useMemo(() => TOPICS.filter((t) => tParam.split(',').includes(t.key)), [tParam])
  const keys = topics.map((t) => t.key).join(',')
  const [round, setRound] = useState(0)
  const resumed = round === 0 ? saved : undefined
  const hasNew = (questions ?? []).some((q) => q.flags.new)
  const onlyNew = resumed ? !!resumed.onlyNew : scope === 'new' && hasNew

  const ids = useMemo(() => {
    if (resumed) return resumed.ids
    if (!keys) return []
    const pool = (questions ?? []).filter((q) => !onlyNew || q.flags.new)
    return topicRunIds({ pool, keys: keys.split(','), limit })
    // round: again()마다 새로 섞기
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, keys, onlyNew, round, limit, resumed])

  const name = topics.length === 1 ? topics[0].name : `${topics.length}개 유형 섞어 풀기`
  return {
    topics,
    keys,
    ids,
    onlyNew,
    resumed,
    title: `${name}${onlyNew ? ' (새 기출)' : ''}`,
    runKey: `${keys}-${onlyNew}-${round}-${limit}-${!!resumed}`,
    again: () => setRound((r) => r + 1),
  }
}
