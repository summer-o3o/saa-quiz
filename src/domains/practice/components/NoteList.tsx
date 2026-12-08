import type { NoteRowData } from '../logic/noteList'
import { useProgress } from '../../../store/progress'
import { ActiveNoteRow, GraduatedNoteRow } from './NoteRow'

/** 카드 목록. onStart가 있으면 풀 문제(누르면 그 문제부터 풀기), 없으면 졸업한 문제 */
export const NoteList = ({ rows, onStart, className }: { rows: readonly NoteRowData[]; onStart?: (qid: string) => void; className?: string }) => {
  const memos = useProgress((s) => s.memos)
  return (
    <ul className={className ?? 'auto-cards'}>
      {rows.map(({ q, e }) =>
        onStart ? <ActiveNoteRow key={q.id} q={q} e={e} memo={memos[q.id]} onStart={() => onStart(q.id)} /> : <GraduatedNoteRow key={q.id} q={q} e={e} memo={memos[q.id]} />,
      )}
    </ul>
  )
}
