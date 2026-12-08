import { Link } from 'react-router'
import type { Question } from '../../../data/schema'
import { formatDate } from '../../../shared/lib/format'
import { wrongPicksText } from '../logic/noteList'
import type { NoteEntry } from '../../../shared/logic/progress'
import { questionNumbers } from '../../../shared/logic/questionLabel'
import { useProgress } from '../../../store/progress'
import { Badge, NewBadge } from '../../../shared/components/ui/Badge'

const MAX_SERVICE_BADGES = 4

/** 졸업 / 틀린 횟수·연속 정답·직접 넣음 */
const NoteBadges = ({ e }: { e: NoteEntry }) =>
  e.graduatedAt ? (
    <Badge tone="ok">🎓 {formatDate(e.graduatedAt)} 졸업</Badge>
  ) : (
    <>
      <Badge tone="bad">✕ {e.wrongCount}번 틀림</Badge>
      {e.streak > 0 && <Badge tone="ok">연속 정답 {e.streak}/2</Badge>}
      {e.manual && <Badge tone="primary">직접 넣음</Badge>}
    </>
  )

/** 카드 내용 */
const NoteBody = ({ q, e, memo }: { q: Question; e: NoteEntry; memo?: string }) => (
  <>
    <div className="flex flex-wrap items-center gap-1.5 text-sm">
      {q.flags.new && <NewBadge source={q.source} />}
      <span className="font-bold">{questionNumbers(q)}</span>
      <NoteBadges e={e} />
      <span className="text-muted">마지막 {formatDate(e.lastAt)}</span>
    </div>
    <p className="mt-1.5 line-clamp-2">{q.stem}</p>
    <div className="mt-1.5 flex flex-wrap gap-1 text-xs">
      {q.services.slice(0, MAX_SERVICE_BADGES).map((s) => (
        <Badge key={s}>{s}</Badge>
      ))}
    </div>
    {e.wrongPicks.length > 0 && (
      <p className="mt-1.5 text-sm text-bad-ink">
        내가 고른 오답: {wrongPicksText(e.wrongPicks)} · 정답 {q.answer.join(', ')}
      </p>
    )}
    {memo && <p className="mt-1.5 rounded-xl bg-bg px-3 py-2 text-sm">📝 {memo}</p>}
  </>
)

/** 풀 문제: 누르면 이 문제부터 바로 오답노트 풀이 + 빼기 버튼 */
export const ActiveNoteRow = ({ q, e, memo, onStart }: { q: Question; e: NoteEntry; memo?: string; onStart: () => void }) => {
  const remove = useProgress((s) => s.removeNote)
  return (
    <li className="rounded-card bg-surface p-card">
      <button type="button" onClick={onStart} className="block w-full text-left" aria-label={`${questionNumbers(q)}부터 오답노트 풀기`}>
        <NoteBody q={q} e={e} memo={memo} />
      </button>
      <button type="button" onClick={() => remove(q.id)} className="mt-2 min-h-11 text-sm font-semibold text-muted underline-offset-2 hover:underline">
        오답노트에서 빼기
      </button>
    </li>
  )
}

/** 졸업한 문제: 누르면 문제 보기 */
export const GraduatedNoteRow = ({ q, e, memo }: { q: Question; e: NoteEntry; memo?: string }) => (
  <li className="rounded-card bg-surface p-card">
    <Link to={`/q/${q.id}?from=review`} className="block">
      <NoteBody q={q} e={e} memo={memo} />
    </Link>
  </li>
)
