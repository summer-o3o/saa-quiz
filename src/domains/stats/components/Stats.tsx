import { useAttemptAccuracy } from '../../../shared/hooks/useAttemptAccuracy'
import { Page, PageHeader } from '../../../shared/components/ui/Page'
import { AccuracyCard } from './AccuracyCard'
import { RecentDaysCard } from './RecentDaysCard'
import { ScoreTrendCard } from './ScoreTrendCard'
import { SummaryTiles } from './SummaryTiles'

const SERVICES_SHOWN = 20

/** 기록: 날짜별 푼 수·정답률, 세트별 점수 추이, 서비스·섹션별 정답률 (약한 분야가 위) */
export const Stats = () => {
  const { byService, bySection } = useAttemptAccuracy()
  return (
    <>
      <PageHeader title="기록" />
      <Page>
        <SummaryTiles />
        <div className="auto-cols mt-4">
          <RecentDaysCard />
          <ScoreTrendCard />
          <AccuracyCard title="서비스별 정답률" rows={byService} limit={SERVICES_SHOWN} />
          <AccuracyCard title="노트 섹션별 정답률" rows={bySection} />
        </div>
      </Page>
    </>
  )
}
