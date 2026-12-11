import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useTopicRun } from '../hooks/useTopicRun'
import { useProgress, type QuizSummary } from '../../../store/progress'
import { QuizScreen } from './QuizScreen'
import { SummaryScreen } from './SummaryScreen'
import { Empty } from '../../../shared/components/ui/Empty'
import { TopicChips } from './TopicChips'

/** 유형별 풀기: 고른 유형(쉼표로 여러 개)의 문제를 섞어서 한 문제씩. 여러 유형에 걸친 문제는 한 번만. 다시 풀면 순서를 새로 섞는다 */
export const TopicRun = () => {
  const nav = useNavigate()
  const setActiveQuiz = useProgress((s) => s.setActiveQuiz)
  const run = useTopicRun()
  const [summary, setSummary] = useState<QuizSummary | null>(null)

  if (!run.topics.length || !run.ids.length) return <Empty title="풀 문제가 없어요" to="/topic" cta="유형 고르기" />
  if (summary) {
    const again = () => {
      setSummary(null)
      run.again()
    }
    return <SummaryScreen title={`${run.title} 결과`} s={summary} again={{ label: '다시 섞어서 풀기', onClick: again }} />
  }
  return (
    <QuizScreen
      key={run.runKey}
      mode="topic"
      ids={run.ids}
      initialIndex={run.resumed?.index ?? 0}
      initialSummary={run.resumed?.summary}
      title={`유형별 풀기 · ${run.title}`}
      top={<TopicChips topics={run.topics} onlyNew={run.onlyNew} />}
      // 문제를 확인할 때마다(오답노트 기록과 같은 때) 이어 풀기 저장. 마지막 문제를 확인하면 지운다
      onSave={({ nextIndex, done, summary: s }) =>
        setActiveQuiz('topic', done ? undefined : { ids: run.ids, index: nextIndex, title: run.title, summary: s, t: run.keys, ...(run.onlyNew ? { onlyNew: true } : {}) })
      }
      onExit={(s) => (s.answered ? setSummary(s) : nav('/topic'))}
      onFinish={(s) => {
        setActiveQuiz('topic', undefined)
        setSummary(s)
      }}
    />
  )
}
