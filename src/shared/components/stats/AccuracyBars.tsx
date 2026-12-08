import { cx } from '../../lib/cx'
import { rateToneClass, type Accuracy } from '../../logic/stats'

/** 서비스·유형별 정답률 막대 */
export const AccuracyBars = ({ rows, limit }: { rows: Accuracy[]; limit?: number }) => (
  <ul className="space-y-2.5">
    {rows.slice(0, limit).map((r) => (
      <li key={r.key}>
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="min-w-0 truncate font-semibold">{r.key}</span>
          <span className="shrink-0 tabular-nums text-ink-2">
            {Math.round(r.rate * 100)}%{' '}
            <span className="text-muted">
              ({r.correct}/{r.total})
            </span>
          </span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
          <div className={cx('h-full rounded-full', rateToneClass(r.rate))} style={{ width: `${Math.max(4, r.rate * 100)}%` }} />
        </div>
      </li>
    ))}
  </ul>
)
