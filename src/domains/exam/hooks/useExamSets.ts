import { useMemo } from 'react'
import { useBank } from '../../../data/bank'
import type { Question } from '../../../data/schema'
import { EXAM_SIZE, newQuestionSets, toSetView, type ExamSetView } from '../../../shared/logic/exam'
import { mixedSets } from '../../../shared/logic/examSets'

/**
 * 실전 세트 목록(화면용)과 랜덤 65문제를 뽑을 문제 모음.
 * 전체: build-data가 만든 세트. 새 기출: 유형을 고르게 섞어 65문제씩.
 */
export const useExamSets = ({ onlyNew, examMinutes }: { onlyNew: boolean; examMinutes: number }) => {
  const bank = useBank((s) => s.bank)
  const questions = useMemo<Question[]>(() => bank?.questions ?? [], [bank])
  const newQuestions = useMemo(() => questions.filter((q) => q.flags.new), [questions])
  const sets = useMemo<ExamSetView[]>(() => {
    const raw = onlyNew ? newQuestionSets(mixedSets(newQuestions, EXAM_SIZE)) : (bank?.sets ?? [])
    const knownIds = new Set(questions.map((q) => q.id))
    return raw.map((set) => toSetView({ set, knownIds, onlyNew, examMinutes }))
  }, [onlyNew, bank, questions, newQuestions, examMinutes])
  return { questions, newQuestions, pool: onlyNew ? newQuestions : questions, sets }
}
