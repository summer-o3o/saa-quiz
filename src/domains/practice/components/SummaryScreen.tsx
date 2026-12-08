import { useNavigate } from 'react-router'
import type { QuizSummary } from '../../../store/progress'
import { SessionCard } from '../../../shared/components/stats/SessionCard'
import { Button } from '../../../shared/components/ui/Button'
import { Page, PageHeader } from '../../../shared/components/ui/Page'

/** 세션이 끝난 뒤 결과 카드 (한 문제씩·유형별·오답노트). again을 주면 다시 하기 버튼 */
export const SummaryScreen = ({ title, s, again }: { title: string; s: QuizSummary; again?: { label: string; onClick: () => void } }) => {
  const nav = useNavigate()
  return (
    <>
      <PageHeader title={title} />
      <Page>
        <div className="prose-q space-y-4">
          <SessionCard correct={s.correct} total={s.answered} bestCombo={s.bestCombo} xp={s.xp} durationMs={s.durationMs} noteAdded={s.noteAdded} graduated={s.graduated} />
          <div className="flex gap-2">
            <Button tone="soft" className="flex-1" onClick={() => nav('/')}>
              홈으로
            </Button>
            {again && (
              <Button className="flex-1" onClick={again.onClick}>
                {again.label}
              </Button>
            )}
          </div>
        </div>
      </Page>
    </>
  )
}
