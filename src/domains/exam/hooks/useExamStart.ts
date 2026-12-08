import { useNavigate } from 'react-router'
import { EXAM_SIZE, type ExamSetView } from '../../../shared/logic/exam'
import { sample } from '../../../shared/logic/select'
import { newSession } from '../logic/session'
import { useProgress } from '../../../store/progress'
import { useConfirmBeforeStart } from './useConfirmBeforeStart'

/**
 * 실전 세트·랜덤 65문제 시작. 진행 중인 세트가 있으면 먼저 확인을 받는다(asking → confirm/cancel).
 * 시작하면 세션을 저장하고 /exam/run으로 이동한다.
 */
export const useExamStart = ({ onlyNew, examMinutes }: { onlyNew: boolean; examMinutes: number }) => {
  const nav = useNavigate()
  const active = useProgress((s) => s.activeExam)
  const setActive = useProgress((s) => s.setActiveExam)
  const guard = useConfirmBeforeStart(!!active)

  const run = (session: Parameters<typeof newSession>[0]) => {
    setActive(newSession(session))
    nav('/exam/run')
  }
  return {
    asking: guard.asking,
    cancel: guard.cancel,
    confirm: guard.confirm,
    startSet: (set: ExamSetView) => guard.start(() => run({ kind: 'set', qids: set.ids, minutes: set.minutes, now: new Date(), setNo: set.no, onlyNew })),
    startRandom: (poolIds: readonly string[]) => guard.start(() => run({ kind: 'random', qids: sample({ items: poolIds, n: EXAM_SIZE }), minutes: examMinutes, now: new Date(), onlyNew })),
  }
}
