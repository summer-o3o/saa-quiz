import { useBank } from '../../../data/bank'
import { TOPICS } from '../../../data/topics'
import { EXAM_SIZE } from '../../../shared/logic/exam'
import { activeNoteIds } from '../../../shared/logic/progress'
import { useProgress } from '../../../store/progress'
import { ModeCard } from './ModeCard'

/** 실전 · 유형별 · 한 문제씩 · 오답노트 */
export const ModeCards = () => {
  const examMinutes = useProgress((s) => s.settings.examMinutes)
  const noteCount = useProgress((s) => activeNoteIds(s.note).length)
  const setsReady = useBank((s) => s.bank?.sets.filter((x) => x.ready).length ?? 0)
  return (
    <section aria-label="모드" className="auto-cards">
      <ModeCard to="/exam" title="실전 모드" desc={`${EXAM_SIZE}문항 · ${examMinutes}분 · 세트 ${setsReady}개`} tone="bg-ink text-bg">
        {EXAM_SIZE}
      </ModeCard>
      <ModeCard to="/topic" title="유형별 풀기" desc={`S3·네트워크·보안 등 ${TOPICS.length}가지 유형 · 무작위`} tone="bg-primary text-on-primary">
        {TOPICS.length}
      </ModeCard>
      <ModeCard to="/single" title="한 문제씩" desc="고르고 바로 정답·해설" tone="bg-ok text-white">
        1
      </ModeCard>
      <ModeCard to="/review" title="오답노트" desc={noteCount ? `${noteCount}문제 · 2번 연속 맞히면 졸업` : '틀린 문제가 모여요'} tone="bg-bad text-white">
        {noteCount}
      </ModeCard>
    </section>
  )
}
