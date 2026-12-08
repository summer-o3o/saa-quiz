import { useMemo } from 'react'
import { useBank } from '../../../data/bank'
import { groupNoteRows, sortNoteRows, type NoteSort, type NoteTab } from '../logic/noteList'
import { activeNoteIds, graduatedNoteIds } from '../../../shared/logic/progress'
import { useProgress, useScope, type Scope } from '../../../store/progress'

/**
 * 오답노트 목록: 범위(전체·새 기출, 오답노트에 새 기출이 없으면 전체로) · 탭(풀 문제·졸업) · 정렬·묶음.
 */
export const useWrongNote = ({ tab, sort }: { tab: NoteTab; sort: NoteSort }) => {
  const byId = useBank((s) => s.byId)
  const note = useProgress((s) => s.note)
  const [savedScope, setScope] = useScope('review')
  const activeAll = useMemo(() => activeNoteIds(note).filter((id) => byId.has(id)), [note, byId])
  const gradAll = useMemo(() => graduatedNoteIds(note).filter((id) => byId.has(id)), [note, byId])
  const newInNote = [...activeAll, ...gradAll].filter((id) => byId.get(id)?.flags.new).length
  const scope: Scope = newInNote === 0 ? 'all' : savedScope
  const inScope = (id: string) => scope === 'all' || !!byId.get(id)?.flags.new
  const activeIds = activeAll.filter(inScope)
  const gradIds = gradAll.filter(inScope)
  const ids = tab === 'active' ? activeIds : gradIds
  const rows = sortNoteRows(
    ids.flatMap((id) => {
      const q = byId.get(id)
      return q ? [{ q, e: note[id] }] : []
    }),
    sort,
  )
  return { scope, setScope, allCount: activeAll.length + gradAll.length, newCount: newInNote, activeIds, gradCount: gradIds.length, rows, groups: groupNoteRows(rows, sort) }
}
