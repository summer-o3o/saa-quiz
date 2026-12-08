import { useProgress } from '../../../store/progress'
import { Badge } from '../../../shared/components/ui/Badge'
import { Button } from '../../../shared/components/ui/Button'

/** 오답노트에 있으면 표시, 없으면 넣기 버튼 */
export const NoteAction = ({ qid }: { qid: string }) => {
  const note = useProgress((s) => s.note[qid])
  const addNote = useProgress((s) => s.addNote)
  if (note && !note.graduatedAt) return <Badge tone="primary">📒 오답노트에 있어요</Badge>
  return (
    <Button tone="soft" onClick={() => addNote(qid)}>
      + 오답노트에 넣기
    </Button>
  )
}
