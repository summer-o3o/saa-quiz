import type { Question } from '../../../data/schema'
import { sectionLabel } from '../../../data/sections'
import { questionCategoryOf, questionNumbers } from '../../logic/questionLabel'
import { Badge, NewBadge } from '../ui/Badge'

/** 문제 태그: 번호·출처·섹션·서비스·특이 사항 */
export const QuestionTags = ({ q }: { q: Question }) => (
  <div className="flex flex-wrap gap-1.5">
    {q.flags.new && <NewBadge source={q.source} />}
    <Badge>{questionNumbers(q)}</Badge>
    <Badge>{questionCategoryOf(q)}</Badge>
    {q.sections.map((s) => (
      <Badge key={s} tone="primary">
        {sectionLabel(s)}
      </Badge>
    ))}
    {q.services.map((s) => (
      <Badge key={s}>{s}</Badge>
    ))}
    {q.pick > 1 && <Badge tone="primary">{q.pick}개 선택</Badge>}
    {q.mismatch && <Badge tone="warn">PDF 정답과 다름</Badge>}
    {q.ambiguous && <Badge tone="warn">애매함</Badge>}
    {q.flags.legacy && <Badge tone="warn">예전 시험(SAA-C02)</Badge>}
    {q.flags.retired && <Badge tone="warn">지금은 없는 서비스: {q.flags.retired}</Badge>}
  </div>
)
