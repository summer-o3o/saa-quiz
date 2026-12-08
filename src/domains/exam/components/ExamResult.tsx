import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useResultRows } from '../hooks/useResultRows'
import { sessionTitle } from '../../../shared/logic/stats'
import { useProgress, type SessionRecord } from '../../../store/progress'
import { Confetti } from '../../../shared/components/fun/Confetti'
import { Button } from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'
import { Empty } from '../../../shared/components/ui/Empty'
import { Page, PageHeader } from '../../../shared/components/ui/Page'
import { AccuracyBars } from '../../../shared/components/stats/AccuracyBars'
import { ResultFilterTabs, type ResultFilter } from './ResultFilterTabs'
import { ReviewItem } from './ReviewItem'
import { ScoreCard } from './ScoreCard'
import { SessionCard } from '../../../shared/components/stats/SessionCard'

const WEAK_SERVICES_SHOWN = 12

/** 예전 하루 30문항 기록: 세션 카드 + (합격이면) 색종이 */
const DailyExtras = ({ rec, pass }: { rec: SessionRecord; pass: number }) => (
  <>
    <SessionCard correct={rec.correct} total={rec.total} bestCombo={rec.bestCombo} xp={rec.xp} durationMs={rec.durationMs} noteAdded={rec.noteAdded} />
    <Confetti fire={pass <= rec.score ? 1 : 0} />
  </>
)

const ResultActions = () => {
  const nav = useNavigate()
  return (
    <div className="flex gap-2">
      <Button tone="soft" className="flex-1" onClick={() => nav('/')}>
        홈으로
      </Button>
      <Link to="/review" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-primary px-4 text-sm font-semibold text-on-primary">
        오답노트 보기
      </Link>
    </div>
  )
}

/** 찾은 기록 하나의 결과 */
const ResultView = ({ rec }: { rec: SessionRecord }) => {
  const pass = useProgress((s) => s.settings.passPercent)
  const { rows, wrong, byService } = useResultRows(rec)
  const [filter, setFilter] = useState<ResultFilter>('wrong')
  const list = filter === 'wrong' ? wrong : rows
  return (
    <>
      <PageHeader title={`${sessionTitle(rec)} 결과`} back="/" />
      <Page>
        <div className="auto-cols">
          <div className="space-y-4">
            <ScoreCard rec={rec} pass={pass} />
            {rec.kind === 'daily' && <DailyExtras rec={rec} pass={pass} />}
            <Card>
              <p className="mb-3 font-bold">
                서비스별 정답률 <span className="text-sm font-normal text-muted">(약한 분야가 위)</span>
              </p>
              <AccuracyBars rows={byService} limit={WEAK_SERVICES_SHOWN} />
            </Card>
            <ResultActions />
          </div>
          <section aria-label="문제별 정답과 해설">
            <ResultFilterTabs value={filter} wrongCount={wrong.length} allCount={rows.length} onChange={setFilter} />
            <ol className="mt-2 space-y-3">
              {list.map((r) => (
                <ReviewItem key={r.q.id} q={r.q} picked={r.picked} n={r.n} />
              ))}
            </ol>
            {list.length === 0 && <p className="mt-6 text-center text-muted">틀린 문제가 없어요. 완벽해요!</p>}
          </section>
        </div>
      </Page>
    </>
  )
}

/** 실전 결과 화면 (예전 하루 30문항 기록도 같은 화면) */
export const ExamResult = () => {
  const { id } = useParams()
  const rec = useProgress((s) => s.sessions.find((x) => x.id === id))
  return rec ? <ResultView rec={rec} /> : <Empty title="결과를 찾을 수 없어요" to="/" cta="홈으로" />
}
