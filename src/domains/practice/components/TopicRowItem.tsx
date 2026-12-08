import { cx } from '../../../shared/lib/cx'
import type { TopicRow } from '../logic/topicRun'
import { ChevronRight } from '../../../shared/components/ui/icons'
import { TopicRowBody } from './TopicRowBody'

const ROW = 'flex min-h-tap items-center gap-3 rounded-card bg-surface p-card transition active:scale-[0.99]'

/** 보통 때: 누르면 그 유형 풀기 */
export const TopicPickRow = ({ row, onPick }: { row: TopicRow; onPick: () => void }) => (
  <button type="button" disabled={!row.total} onClick={onPick} className={cx(ROW, 'w-full text-left', row.total ? 'hover:bg-surface-2' : 'opacity-55')}>
    <TopicRowBody row={row} />
    <ChevronRight className="size-5 shrink-0 text-muted" />
  </button>
)

/** 섞어 풀기 때: 체크박스로 고르기 */
export const TopicCheckRow = ({ row, checked, onToggle }: { row: TopicRow; checked: boolean; onToggle: () => void }) => (
  <label className={cx(ROW, row.total ? 'cursor-pointer hover:bg-surface-2' : 'cursor-not-allowed opacity-55', checked && 'ring-2 ring-primary')}>
    <input
      type="checkbox"
      className="size-6 shrink-0 accent-[var(--color-primary)]"
      checked={checked}
      disabled={!row.total}
      onChange={onToggle}
      aria-label={`${row.topic.name} 섞어 풀기에 넣기`}
    />
    <TopicRowBody row={row} />
  </label>
)
