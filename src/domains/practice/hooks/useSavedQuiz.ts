import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { isUnfinished } from '../logic/quizSummary'
import { useProgress, type QuizKind, type QuizResume } from '../../../store/progress'

/**
 * ?resume=1로 들어오면 저장해 둔 순서·위치·결과를 돌려준다 (들어올 때 한 번만 읽음).
 * 아니면 undefined.
 */
export const useSavedQuiz = (kind: QuizKind): QuizResume | undefined => {
  const [params] = useSearchParams()
  const [saved] = useState(() => {
    const r = params.get('resume') === '1' ? useProgress.getState().activeQuiz?.[kind] : undefined
    return isUnfinished(r) ? r : undefined
  })
  return saved
}
