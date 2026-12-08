import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useBank } from '../../../data/bank'
import { useExamSubmit } from '../hooks/useExamSubmit'
import { useExamTimer } from '../hooks/useExamTimer'
import { useToast } from '../hooks/useToast'
import { useWide } from '../../../shared/hooks/useMediaQuery'
import { scrollToTop } from '../../../shared/lib/scroll'
import { answeredCount } from '../../../shared/logic/exam'
import { clampIndex, submitNoticeOf, toggleFlag, WARNING_TOAST_MS } from '../logic/examSession'
import { togglePick } from '../../../shared/logic/grade'
import { paceStatus, warningMessageOf } from '../../../shared/logic/pace'
import { sessionTitle } from '../../../shared/logic/stats'
import { useProgress, type ActiveSession } from '../../../store/progress'
import { ChoiceCard } from '../../../shared/components/question/ChoiceCard'
import { QuestionBody } from '../../../shared/components/question/QuestionBody'
import { StickyStem } from '../../../shared/components/question/StickyStem'
import { Button } from '../../../shared/components/ui/Button'
import { ExamHeader } from './ExamHeader'
import { LeaveModal, SubmitModal } from './ExamModals'
import { ExamNavBar } from './ExamNavBar'
import { ExamTimer } from './ExamTimer'
import { NoActiveExam } from './NoActiveExam'
import { NumberGrid } from './NumberGrid'
import { NumberSheet } from './NumberSheet'
import { TimeToast } from './TimeToast'

/** 진행 중인 실전 한 판 */
const ExamRunView = ({ session }: { session: ActiveSession }) => {
  const nav = useNavigate()
  const byId = useBank((s) => s.byId)
  const patch = useProgress((s) => s.patchActiveExam)
  const wide = useWide()
  const [gridOpen, setGridOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [leave, setLeave] = useState(false)
  const toast = useToast(WARNING_TOAST_MS)
  const submit = useExamSubmit()
  const stemEl = useRef<HTMLParagraphElement>(null)
  useExamTimer({ sessionKey: session.startedAt, onDue: (due) => toast.show(warningMessageOf(Math.min(...due))), onTimeUp: submit })

  const total = session.qids.length
  const q = byId.get(session.qids[session.index])
  const picked = q ? (session.answers[q.id] ?? []) : []
  const flagged = !!q && session.flags.includes(q.id)
  const answered = answeredCount(session)
  const pace = paceStatus({ elapsedMs: session.totalMs - session.remainingMs, answered, totalMs: session.totalMs, questions: total })
  const go = (i: number) => {
    patch({ index: clampIndex(i, total) })
    setGridOpen(false)
    scrollToTop()
  }
  const openSubmit = () => setConfirm(true)

  return (
    <div className="flex min-h-dvh flex-col">
      <ExamHeader
        title={sessionTitle(session)}
        answered={answered}
        total={total}
        onLeave={() => setLeave(true)}
        right={
          <>
            <ExamTimer remainingMs={session.remainingMs} pace={pace} />
            {!wide && (
              <button type="button" onClick={() => setGridOpen(true)} className="shrink-0 rounded-xl bg-surface px-3 py-2 text-sm font-semibold" aria-label="문제 번호표 열기">
                번호표
              </button>
            )}
          </>
        }
        below={q && <StickyStem q={q} stemRef={stemEl} />}
      />

      <main className="mx-auto w-full max-w-[min(100%,90rem)] flex-1 px-gutter pb-40 pt-2">
        <div className="auto-cols">
          <div className="min-w-0">
            {q && (
              <>
                <QuestionBody q={q} position={{ index: session.index, total }} stemRef={stemEl} />
                <div className="prose-q mt-5 space-y-3" role="group" aria-label="보기">
                  {q.choices.map((c) => (
                    <ChoiceCard
                      key={c.label}
                      choice={c}
                      mark={picked.includes(c.label) ? 'selected' : 'none'}
                      onClick={() => patch({ answers: { ...session.answers, [q.id]: togglePick({ picked, label: c.label, pick: q.pick }) } })}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          {wide && (
            <aside className="sticky top-24 rounded-card bg-surface p-card" aria-label="문제 번호표">
              <NumberGrid s={session} onJump={go} />
              <Button tone="soft" className="mt-4 w-full" onClick={openSubmit}>
                제출하기
              </Button>
            </aside>
          )}
        </div>
      </main>

      <ExamNavBar
        first={session.index === 0}
        last={session.index === total - 1}
        flagged={flagged}
        onPrev={() => go(session.index - 1)}
        onNext={() => go(session.index + 1)}
        onFlag={() => q && patch({ flags: toggleFlag(session.flags, q.id) })}
        onSubmit={openSubmit}
      />
      {gridOpen && !wide && (
        <NumberSheet onClose={() => setGridOpen(false)}>
          <NumberGrid s={session} onJump={go} />
          <Button tone="soft" big className="mt-4" onClick={openSubmit}>
            제출하기
          </Button>
        </NumberSheet>
      )}
      <TimeToast message={toast.message} onClose={toast.hide} />
      <SubmitModal open={confirm} notice={submitNoticeOf({ unanswered: total - answered, flagged: session.flags.length })} onCancel={() => setConfirm(false)} onSubmit={submit} />
      <LeaveModal open={leave} onLeave={() => nav('/')} onStay={() => setLeave(false)} />
    </div>
  )
}

/**
 * 실전 모드(정답을 안 보여 줌, 타이머, 깃발, 번호표).
 * 재미 요소는 모두 끈다. 상태는 저장소에 바로 저장되어 새로 고침해도 이어진다.
 */
export const ExamScreen = () => {
  const session = useProgress((s) => s.activeExam)
  return session ? <ExamRunView session={session} /> : <NoActiveExam />
}
