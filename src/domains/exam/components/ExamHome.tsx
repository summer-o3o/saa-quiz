import { useExamSets } from '../hooks/useExamSets'
import { useExamStart } from '../hooks/useExamStart'
import { EXAM_SIZE, recordsOf } from '../../../shared/logic/exam'
import { useProgress, useScope } from '../../../store/progress'
import { Page, PageHeader } from '../../../shared/components/ui/Page'
import { ScopeToggle } from '../../../shared/components/ui/ScopeToggle'
import { ActiveExamCard } from './ActiveExamCard'
import { ExamSetCard } from './ExamSetCard'
import { PacePlanCard } from './PacePlanCard'
import { RandomSetCard } from './RandomSetCard'
import { RestartModal } from './RestartModal'

/** 새 기출 범위 안내: 세트로 묶이지 않은 나머지는 랜덤에서 */
const NewScopeNote = ({ newCount }: { newCount: number }) => (
  <p className="mt-2 text-sm text-muted">
    새 기출 {newCount}문제를 실제 시험처럼 유형을 고르게 섞어 {EXAM_SIZE}문제씩 묶은 세트예요. 남는 {newCount % EXAM_SIZE}문제는 랜덤 {EXAM_SIZE}문제에서 나와요.
  </p>
)

/** 실전 모드: 세트 고르기 (순서대로 고정된 65문제 세트 + 랜덤 65문제) */
export const ExamHome = () => {
  const sessions = useProgress((s) => s.sessions)
  const examMinutes = useProgress((s) => s.settings.examMinutes)
  const active = useProgress((s) => s.activeExam)
  const setActive = useProgress((s) => s.setActiveExam)
  const [scope, setScope] = useScope('exam')
  const onlyNew = scope === 'new'
  const { questions, newQuestions, pool, sets } = useExamSets({ onlyNew, examMinutes })
  const start = useExamStart({ onlyNew, examMinutes })
  const sameScope = (r: { onlyNew?: boolean }) => !!r.onlyNew === onlyNew
  const randomRecords = recordsOf(sessions, (r) => r.kind === 'random' && sameScope(r))

  return (
    <>
      <PageHeader title="실전 모드" />
      <Page>
        <p className="prose-q text-ink-2">
          {EXAM_SIZE}문항 · {examMinutes}분 · 푸는 동안에는 정답을 보여 주지 않아요. 중간에 닫아도 답과 남은 시간이 저장돼요.
        </p>
        <ScopeToggle className="mt-4" value={scope} onChange={setScope} allCount={questions.length} newCount={newQuestions.length} />
        {onlyNew && <NewScopeNote newCount={newQuestions.length} />}
        <PacePlanCard minutes={examMinutes} />
        {active && <ActiveExamCard active={active} onDelete={() => setActive(undefined)} />}
        <div className="auto-cards mt-4">
          {sets.map((set) => (
            <ExamSetCard
              key={set.no}
              set={set}
              label={onlyNew ? `새 기출 ${set.no}세트` : `${set.no}세트`}
              records={recordsOf(sessions, (r) => r.kind === 'set' && r.setNo === set.no && sameScope(r)).list}
              onStart={() => start.startSet(set)}
            />
          ))}
          <RandomSetCard onlyNew={onlyNew} poolSize={pool.length} last={randomRecords.last} onStart={() => start.startRandom(pool.map((q) => q.id))} />
        </div>
      </Page>
      <RestartModal open={start.asking} onCancel={start.cancel} onConfirm={start.confirm} />
    </>
  )
}
