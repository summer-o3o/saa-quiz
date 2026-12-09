import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useWrongNote } from '../hooks/useWrongNote'
import type { NoteSort, NoteTab } from '../logic/noteList'
import { reviewOrder } from '../../../shared/logic/select'
import { useProgress } from '../../../store/progress'
import { QuizResumeCard } from '../../../shared/components/ui/QuizResumeCard'
import { Button } from '../../../shared/components/ui/Button'
import { Page, PageHeader } from '../../../shared/components/ui/Page'
import { ScopeToggle } from '../../../shared/components/ui/ScopeToggle'
import { NoteGroups } from './NoteGroups'
import { NoteList } from './NoteList'
import { NoteSortBar } from './NoteSortBar'
import { NoteTabs } from './NoteTabs'

/** 풀 문제 전체 다시 풀기 */
const ReviewAllBox = ({ label, count, onStart }: { label: string; count: number; onStart: () => void }) => (
  <div className="prose-q mt-4">
    <Button big onClick={onStart}>
      {label} {count}문제 다시 풀기
    </Button>
    <p className="mt-2 text-center text-sm text-muted">문제를 누르면 그 문제부터 바로 풀어요 · 2번 연속 맞히면 졸업해요</p>
  </div>
)

const EmptyNote = ({ tab }: { tab: NoteTab }) => (
  <p className="mt-10 text-center text-muted">{tab === 'active' ? '오답노트가 비어 있어요. 틀린 문제는 자동으로 여기에 모여요.' : '아직 졸업한 문제가 없어요.'}</p>
)

/** 오답노트: 정렬(많이 틀린 순·최근 순·유형별·서비스별), 다시 풀기, 졸업한 문제 */
export const WrongNote = () => {
  const nav = useNavigate()
  const resume = useProgress((s) => s.activeQuiz?.review)
  const [tab, setTab] = useState<NoteTab>('active')
  const [sort, setSort] = useState<NoteSort>('count')
  const note = useWrongNote({ tab, sort })
  const startReview = (ids: string[], first?: string) => nav(`/review/run?ids=${reviewOrder({ ids, first }).join(',')}`)
  const active = tab === 'active'
  const onStart = active ? (qid: string) => startReview(note.activeIds, qid) : undefined

  return (
    <>
      <PageHeader title="오답노트" />
      <Page>
        {resume && <QuizResumeCard kind="review" r={resume} className="mb-3" />}
        <ScopeToggle className="mb-3" value={note.scope} onChange={note.setScope} allCount={note.allCount} newCount={note.newCount} />
        <NoteTabs value={tab} activeCount={note.activeIds.length} gradCount={note.gradCount} onChange={setTab} />
        <NoteSortBar value={sort} onChange={setSort} />
        {active && note.rows.length > 0 && (
          <ReviewAllBox label={note.scope === 'new' ? '새 기출 오답' : '오답노트'} count={note.rows.length} onStart={() => startReview(note.rows.map((r) => r.q.id))} />
        )}
        {note.rows.length === 0 && <EmptyNote tab={tab} />}
        {note.groups ? (
          <NoteGroups groups={note.groups} sort={sort} onStart={onStart} onStartGroup={active ? (ids) => startReview(ids) : undefined} />
        ) : (
          <NoteList className="auto-cards mt-4" rows={note.rows} onStart={onStart} />
        )}
      </Page>
    </>
  )
}
