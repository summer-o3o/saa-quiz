import { useMemo } from 'react'
import { useBank } from '../../../data/bank'
import type { Question } from '../../../data/schema'
import { grade } from '../../../shared/logic/grade'
import { accuracyBy } from '../../../shared/logic/stats'
import type { SessionRecord } from '../../../store/progress'

export type ResultRow = { q: Question; picked: string[]; n: number; correct: boolean }

/** 실전 기록의 문제별 채점 결과와 서비스별 정답률 */
export const useResultRows = (rec: SessionRecord | undefined) => {
  const byId = useBank((s) => s.byId)
  const rows = useMemo<ResultRow[]>(() => {
    if (!rec) return []
    return rec.qids.flatMap((qid, i) => {
      const q = byId.get(qid)
      if (!q) return []
      const picked = rec.answers[qid] ?? []
      return [{ q, picked, n: i + 1, correct: grade(q.answer, picked).correct }]
    })
  }, [rec, byId])
  const wrong = useMemo(() => rows.filter((r) => !r.correct), [rows])
  const byService = useMemo(() => accuracyBy(rows.map((r) => ({ keys: r.q.services, correct: r.correct }))), [rows])
  return { rows, wrong, byService }
}
