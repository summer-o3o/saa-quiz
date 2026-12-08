import { useEffect, useMemo } from 'react'
import { useBank } from '../../../data/bank'
import { sameMembers, singleOrder } from '../../../shared/logic/select'
import { useProgress } from '../../../store/progress'

/**
 * 한 문제씩 풀기의 섞인 순서와 위치. 범위(전체·새 기출)마다 따로 저장한다.
 * 순서가 없거나 문제 목록이 바뀌면 다시 만든다(처음 만들 때는 처음부터). 준비 전에는 ids가 빈 배열.
 */
export const useSingleOrder = (onlyNew: boolean) => {
  const questions = useBank((s) => s.bank?.questions)
  const cursor = useProgress((s) => (onlyNew ? s.newCursor : s.singleCursor))
  const order = useProgress((s) => (onlyNew ? s.newOrder : s.singleOrder))
  const setCursor = useProgress((s) => (onlyNew ? s.setNewCursor : s.setSingleCursor))
  const setOrder = useProgress((s) => (onlyNew ? s.setNewOrder : s.setSingleOrder))
  const allIds = useMemo(() => (questions ?? []).filter((q) => !onlyNew || q.flags.new).map((q) => q.id), [questions, onlyNew])
  const ready = sameMembers(order, allIds)

  useEffect(() => {
    if (!allIds.length || ready) return
    const st = useProgress.getState()
    const prev = onlyNew ? st.newOrder : st.singleOrder
    const prevCursor = onlyNew ? st.newCursor : st.singleCursor
    setOrder(singleOrder({ ids: allIds, prev, stats: st.stats }), prev?.length ? prevCursor : 0)
  }, [allIds, ready, setOrder, onlyNew])

  return { ids: ready && order ? order : [], cursor, setCursor }
}
