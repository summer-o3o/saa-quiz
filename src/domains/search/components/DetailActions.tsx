import { useNavigate } from 'react-router'
import { useReviewFrom } from '../../../shared/hooks/useReviewFrom'
import { isActiveNote } from '../../../shared/logic/progress'
import { useProgress } from '../../../store/progress'
import { Button } from '../../../shared/components/ui/Button'

/** 오답노트에 넣기 / 빼기 */
const NoteToggle = ({ qid, inNote }: { qid: string; inNote: boolean }) => {
  const addNote = useProgress((s) => s.addNote)
  const removeNote = useProgress((s) => s.removeNote)
  return inNote ? (
    <Button tone="soft" onClick={() => removeNote(qid)}>
      오답노트에서 빼기
    </Button>
  ) : (
    <Button tone="soft" onClick={() => addNote(qid)}>
      + 오답노트에 넣기
    </Button>
  )
}

/** 문제 하나 보기 버튼들: 정답 보기 · 여기서부터 풀기 · 오답노트 */
export const DetailActions = ({ qid, show, onToggleShow }: { qid: string; show: boolean; onToggleShow: () => void }) => {
  const nav = useNavigate()
  const inNote = useProgress((s) => isActiveNote(s.note[qid]))
  const reviewFrom = useReviewFrom()
  return (
    <div className="prose-q flex flex-wrap gap-2">
      <Button onClick={onToggleShow}>{show ? '정답 숨기기' : '정답과 해설 보기'}</Button>
      {inNote && <Button onClick={() => reviewFrom(qid)}>오답노트 여기서부터 다시 풀기</Button>}
      <Button tone="soft" onClick={() => nav(`/single?q=${qid}`)}>
        전체 문제에서 여기서부터 풀기
      </Button>
      <NoteToggle qid={qid} inNote={inNote} />
    </div>
  )
}
