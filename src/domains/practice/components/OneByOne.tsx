import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { useSingleOrder } from '../hooks/useSingleOrder'
import { singleStartIndex } from '../logic/singleStart'
import type { QuizSummary } from '../../../store/progress'
import { QuizScreen } from './QuizScreen'
import { SummaryScreen } from './SummaryScreen'
import { Empty } from '../../../shared/components/ui/Empty'

/**
 * 한 문제씩 풀기 화면. 문제 순서는 섞어서 저장해 두고, 처음 오면 이어서(마지막 위치부터), ?q=id로 특정 문제부터.
 * onlyNew면 새 기출(NEW) 문제만, 순서·위치도 전체와 따로 저장한다.
 */
export const OneByOne = ({ onlyNew, top }: { onlyNew: boolean; top: ReactNode }) => {
  const { ids, cursor, setCursor } = useSingleOrder(onlyNew)
  const [summary, setSummary] = useState<QuizSummary | null>(null)
  const [runKey, setRunKey] = useState(0)
  const [params] = useSearchParams()
  const startQ = params.get('q')
  const title = onlyNew ? '한 문제씩 (새 기출)' : '한 문제씩'

  if (!ids.length) return <Empty title="문제를 불러오는 중이에요" />
  if (summary) {
    const keepGoing = () => {
      setSummary(null)
      setRunKey((k) => k + 1)
    }
    return <SummaryScreen title={`${title} 결과`} s={summary} again={{ label: '계속 풀기', onClick: keepGoing }} />
  }
  return (
    <QuizScreen
      key={`${runKey}-${startQ ?? ''}`}
      mode="single"
      ids={ids}
      initialIndex={singleStartIndex({ ids, startQ, cursor })}
      title={title}
      endless
      top={top}
      onStep={({ index }) => setCursor((index + 1) % ids.length)}
      onExit={(s) => (s.answered > 0 ? setSummary(s) : window.history.back())}
      onFinish={setSummary}
    />
  )
}
