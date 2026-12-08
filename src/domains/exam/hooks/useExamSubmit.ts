import { useCallback, useRef } from 'react'
import { useNavigate } from 'react-router'
import { useBank } from '../../../data/bank'
import { examRecordOf, type ExamOutcome } from '../logic/examSession'
import { grade } from '../../../shared/logic/grade'
import { useProgress } from '../../../store/progress'

/**
 * 실전 제출: 모든 문제를 채점해 기록(store.answer)하고, 실전 기록을 남기고, 진행 중 세트를 지운 뒤 결과 화면으로.
 * 한 번만 제출된다.
 */
export const useExamSubmit = () => {
  const nav = useNavigate()
  const byId = useBank((s) => s.byId)
  const answer = useProgress((s) => s.answer)
  const addSession = useProgress((s) => s.addSession)
  const setActive = useProgress((s) => s.setActiveExam)
  const submitted = useRef(false)

  return useCallback(() => {
    const session = useProgress.getState().activeExam
    if (!session || submitted.current) return
    submitted.current = true
    const now = new Date()
    const outcomes: ExamOutcome[] = session.qids.flatMap((qid) => {
      const q = byId.get(qid)
      if (!q) return []
      const picked = session.answers[qid] ?? []
      const { correct } = grade(q.answer, picked)
      return [{ correct, events: answer({ qid, picked, correct, mode: 'exam', now }) }]
    })
    const record = examRecordOf({ session, outcomes, now })
    addSession(record)
    setActive(undefined)
    nav(`/result/${record.id}`, { replace: true })
  }, [byId, answer, addSession, setActive, nav])
}
