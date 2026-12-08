import { useState } from 'react'
import { useNavigate } from 'react-router'
import { TOPICS } from '../../../data/topics'
import { useTopicCount } from '../hooks/useTopicCount'
import { useTopicMix } from '../hooks/useTopicMix'
import { useTopicRows } from '../hooks/useTopicRows'
import { mixName, mixStartLabel, questionsInTopics, topicRunPath } from '../logic/topicRun'
import { useProgress } from '../../../store/progress'
import { QuizResumeCard } from './QuizResumeCard'
import { Page, PageHeader } from '../../../shared/components/ui/Page'
import { ScopeToggle } from '../../../shared/components/ui/ScopeToggle'
import { CountPicker } from './CountPicker'
import { MixStartBar } from './MixStartBar'
import { MixOffToolbar, MixOnToolbar } from './MixToolbar'
import { TopicCheckRow, TopicPickRow } from './TopicRowItem'

type Picking = { keys: string[]; total: number; name: string }

/** 유형별 풀기: 유형 고르기. 줄을 누르면 그 유형만, "섞어 풀기"를 누르면 체크박스로 여러 유형. "전체 / 새 기출만"으로 범위를 바꾼다 */
export const TopicHome = () => {
  const nav = useNavigate()
  const resume = useProgress((s) => s.activeQuiz?.topic)
  const { allCount, newCount, onlyNew, setScope, pool, rows, usable } = useTopicRows()
  const mix = useTopicMix(usable)
  const { count, remember } = useTopicCount()
  // 유형(또는 섞어 풀기 버튼)을 누르면 몇 문제 풀지 고르는 창을 띄운다
  const [picking, setPicking] = useState<Picking | null>(null)
  // 여러 유형에 걸친 문제는 한 번만 센다
  const mixCount = mix.chosen.length ? questionsInTopics(pool, mix.chosen).length : 0

  const startRun = ({ keys, total }: Picking, n: number) => {
    remember(n, total)
    nav(topicRunPath({ keys, n, total }))
  }

  return (
    <>
      <PageHeader title="유형별 풀기" />
      <Page className={mix.chosen.length ? 'pb-48!' : undefined}>
        <p className="prose-q text-ink-2">
          {mix.on
            ? '섞어 풀 유형을 눌러 고르세요. 고른 유형의 문제를 섞어서 무작위 순서로 풀어요.'
            : '유형을 누르면 그 유형 문제를 무작위 순서로 풀어요. 여러 유형을 함께 풀려면 "섞어 풀기"를 눌러요.'}
        </p>
        <ScopeToggle className="mt-4" value={onlyNew ? 'new' : 'all'} onChange={setScope} allCount={allCount} newCount={newCount} />
        {resume && <QuizResumeCard kind="topic" r={resume} to={`/topic/run?t=${resume.t ?? ''}&resume=1`} className="mt-4" />}
        {mix.on ? (
          <MixOnToolbar chosenCount={mix.chosen.length} allPicked={mix.allPicked} canMix={usable.length > 0} onToggleAll={mix.toggleAll} onClose={mix.close} />
        ) : (
          <MixOffToolbar topicCount={TOPICS.length} canMix={usable.length > 0} onOpen={mix.open} />
        )}
        <ul className="auto-cards mt-2">
          {rows.map((row) => (
            <li key={row.topic.key}>
              {mix.on ? (
                <TopicCheckRow row={row} checked={mix.chosen.includes(row.topic.key)} onToggle={() => mix.toggle(row.topic.key)} />
              ) : (
                <TopicPickRow row={row} onPick={() => setPicking({ keys: [row.topic.key], total: row.total, name: row.topic.name })} />
              )}
            </li>
          ))}
        </ul>
        <p className="prose-q mt-4 text-sm text-muted">한 문제가 여러 유형에 걸치면 각 유형에 다 들어가요. 섞어 풀 때는 한 번만 나와요.</p>
      </Page>
      {mix.chosen.length > 0 && (
        <MixStartBar label={mixStartLabel(mix.chosen)} count={mixCount} onStart={() => setPicking({ keys: mix.chosen, total: mixCount, name: mixName(mix.chosen) })} />
      )}
      {picking && (
        <CountPicker key={picking.keys.join(',')} name={picking.name} total={picking.total} last={count} onClose={() => setPicking(null)} onStart={(n) => startRun(picking, n)} />
      )}
    </>
  )
}
