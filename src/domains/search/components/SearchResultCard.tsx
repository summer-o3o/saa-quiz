import { Link } from 'react-router'
import type { Question } from '../../../data/schema'
import type { QStat } from '../../../shared/logic/progress'
import { questionNumbers } from '../../../shared/logic/questionLabel'
import { Badge, NewBadge } from '../../../shared/components/ui/Badge'

const MAX_SERVICE_BADGES = 4

/** 지난번에 맞혔는지 */
const LastResultBadge = ({ stat }: { stat: QStat }) => <Badge tone={stat.lastCorrect ? 'ok' : 'bad'}>{stat.lastCorrect ? '✓ 맞힘' : '✕ 틀림'}</Badge>

/** 검색 결과 카드 하나 */
export const SearchResultCard = ({ q, stat }: { q: Question; stat?: QStat }) => (
  <Link to={`/q/${q.id}`} className="block h-full rounded-card bg-surface p-card hover:bg-surface-2">
    <div className="flex flex-wrap items-center gap-1.5 text-sm">
      {q.flags.new && <NewBadge source={q.source} />}
      <b>{questionNumbers(q)}</b>
      {stat && <LastResultBadge stat={stat} />}
      {q.mismatch && <Badge tone="warn">PDF 정답과 다름</Badge>}
    </div>
    <p className="mt-1 line-clamp-3">{q.stem}</p>
    <div className="mt-1.5 flex flex-wrap gap-1">
      {q.services.slice(0, MAX_SERVICE_BADGES).map((s) => (
        <Badge key={s}>{s}</Badge>
      ))}
    </div>
  </Link>
)
