import { passTone } from '../../../shared/logic/exam'
import type { TopicRow } from '../logic/topicRun'
import { Badge } from '../../../shared/components/ui/Badge'

/** 유형 줄 내용: 이름·문제 수·설명·안 푼 문제·정답률 */
export const TopicRowBody = ({ row }: { row: TopicRow }) => (
  <span className="min-w-0 flex-1">
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-lg font-bold">{row.topic.name}</span>
      <span className="text-sm font-semibold text-muted">{row.total}문제</span>
    </span>
    <span className="block text-sm text-muted">{row.topic.desc}</span>
    <span className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
      <Badge>안 푼 문제 {row.unseen}</Badge>
      {row.accuracy !== null && <Badge tone={passTone(row.accuracy)}>정답률 {row.accuracy}%</Badge>}
    </span>
  </span>
)
