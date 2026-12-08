import { cx } from '../../../shared/lib/cx'
import { formatDuration } from '../../../shared/lib/format'
import { isLowTime } from '../logic/examSession'
import { paceIconOf, type PaceState } from '../../../shared/logic/pace'

/** 남은 시간 + 페이스 (빠른지 느린지) */
export const ExamTimer = ({ remainingMs, pace }: { remainingMs: number; pace: { state: PaceState; label: string } }) => (
  <span className="flex shrink-0 flex-col items-end">
    <span className={cx('rounded-xl px-3 py-1 font-mono text-lg font-bold tabular-nums', isLowTime(remainingMs) ? 'bg-bad-soft text-bad-ink' : 'bg-surface text-ink')} role="timer" aria-label="남은 시간">
      {formatDuration(remainingMs)}
    </span>
    <span className={cx('mt-0.5 text-xs font-semibold', pace.state === 'hurry' ? 'text-warn-ink' : 'text-muted')} aria-live="polite">
      {paceIconOf(pace.state)}
      {pace.label}
    </span>
  </span>
)
