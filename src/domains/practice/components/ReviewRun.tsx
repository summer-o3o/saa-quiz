import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useSavedQuiz } from '../hooks/useSavedQuiz'
import { useProgress, type QuizSummary } from '../../../store/progress'
import { QuizScreen } from './QuizScreen'
import { SummaryScreen } from './SummaryScreen'
import { Empty } from '../../../shared/components/ui/Empty'

const TITLE = '오답노트 다시 풀기'

/** 오답노트 다시 풀기 (한 문제씩처럼). ?resume=1이면 저장해 둔 순서·위치·결과로 이어 풀기 */
export const ReviewRun = () => {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const setActiveQuiz = useProgress((s) => s.setActiveQuiz)
  const saved = useSavedQuiz('review')
  const idsParam = saved ? saved.ids.join(',') : (params.get('ids') ?? '')
  const ids = useMemo(() => idsParam.split(',').filter(Boolean), [idsParam])
  const [summary, setSummary] = useState<QuizSummary | null>(null)

  if (!ids.length) return <Empty title="다시 풀 문제가 없어요" to="/review" cta="오답노트로" />
  if (summary) return <SummaryScreen title="오답노트 결과" s={summary} again={{ label: '오답노트로', onClick: () => nav('/review') }} />
  return (
    <QuizScreen
      key={`${idsParam}-${!!saved}`}
      mode="review"
      ids={ids}
      initialIndex={saved?.index ?? 0}
      initialSummary={saved?.summary}
      title={TITLE}
      // 문제를 확인할 때마다(오답노트 기록과 같은 때) 이어 풀기 저장. 마지막 문제를 확인하면 지운다
      onSave={({ nextIndex, done, summary: s }) => setActiveQuiz('review', done ? undefined : { ids, index: nextIndex, title: TITLE, summary: s })}
      onExit={(s) => (s.answered ? setSummary(s) : nav('/review'))}
      onFinish={(s) => {
        setActiveQuiz('review', undefined)
        setSummary(s)
      }}
    />
  )
}
