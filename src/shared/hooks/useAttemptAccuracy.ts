import { useMemo } from 'react'
import { useBank } from '../../data/bank'
import { sectionLabel } from '../../data/sections'
import { accuracyBy } from '../logic/stats'
import { attemptsOf } from '../logic/statsSeries'
import { useProgress } from '../../store/progress'

/** 지금까지 푼 기록의 서비스별·노트 섹션별 정답률 (약한 분야가 위) */
export const useAttemptAccuracy = () => {
  const stats = useProgress((s) => s.stats)
  const byId = useBank((s) => s.byId)
  return useMemo(() => {
    const items = attemptsOf({ stats, byId })
    return {
      byService: accuracyBy(items.map((it) => ({ keys: it.q.services, correct: it.correct }))),
      bySection: accuracyBy(items.map((it) => ({ keys: it.q.sections.map(sectionLabel), correct: it.correct }))),
    }
  }, [stats, byId])
}
