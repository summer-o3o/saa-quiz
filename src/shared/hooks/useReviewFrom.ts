import { useNavigate } from 'react-router'
import { useBank } from '../../data/bank'
import { activeNoteIds } from '../logic/progress'
import { reviewOrder } from '../logic/select'
import { useProgress } from '../../store/progress'

/** 오답노트 문제만, 이 문제부터 시작하고 나머지는 섞어서 다시 풀기 (전체 문제로 넘어가지 않음) */
export const useReviewFrom = () => {
  const nav = useNavigate()
  const note = useProgress((s) => s.note)
  const byId = useBank((s) => s.byId)
  return (first: string) => {
    const ids = activeNoteIds(note).filter((x) => byId.has(x))
    nav(`/review/run?ids=${reviewOrder({ ids, first }).join(',')}`)
  }
}
