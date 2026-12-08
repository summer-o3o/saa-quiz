import { formatDate } from '../../../shared/lib/format'
import { cx } from '../../../shared/lib/cx'
import { examSetStatus, passTone, type ExamSetView } from '../../../shared/logic/exam'
import type { SessionRecord } from '../../../store/progress'
import { Badge } from '../../../shared/components/ui/Badge'

/** 마지막으로 푼 기록 */
const LastRecord = ({ last, count }: { last: SessionRecord; count: number }) => (
  <p className="mt-2 text-sm">
    <Badge tone={passTone(last.score)}>{last.score}%</Badge>{' '}
    <span className="text-ink-2">
      {formatDate(last.finishedAt)} · {count}번 풂
    </span>
  </p>
)

/** 아직 안 푼 세트 (못 여는 세트는 빈 줄) */
const NoRecord = ({ open }: { open: boolean }) => <p className="mt-2 text-sm text-muted">{open && '아직 안 풂'}</p>

/** 실전 세트 카드 하나 */
export const ExamSetCard = ({ set, label, records, onStart }: { set: ExamSetView; label: string; records: readonly SessionRecord[]; onStart: () => void }) => (
  <button
    type="button"
    disabled={!set.open}
    onClick={onStart}
    className={cx('rounded-card p-card text-left transition active:scale-[0.99]', set.open ? 'bg-surface hover:bg-surface-2' : 'bg-surface opacity-55')}
  >
    <p className="text-lg font-bold">{label}</p>
    <p className="text-sm text-muted">{examSetStatus(set)}</p>
    {records.length ? <LastRecord last={records[records.length - 1]} count={records.length} /> : <NoRecord open={set.open} />}
  </button>
)
