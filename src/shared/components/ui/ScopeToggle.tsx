import { cx } from '../../lib/cx'

/** 문제 범위 고르기: 전체 / 새 기출만 (모드마다 하나씩, 마지막 선택을 기억) */
export const ScopeToggle = ({ value, onChange, allCount, newCount, className }: { value: 'all' | 'new'; onChange: (v: 'all' | 'new') => void; allCount: number; newCount: number; className?: string }) => {
  if (newCount === 0) return null
  const items = [
    ['all', `전체 ${allCount.toLocaleString()}`],
    ['new', `새 기출만 ${newCount.toLocaleString()}`],
  ] as const
  return (
    <div role="radiogroup" aria-label="문제 범위" className={cx('inline-flex rounded-full bg-surface p-1 text-sm', className)}>
      {items.map(([k, label]) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={value === k}
          onClick={() => onChange(k)}
          className={cx('inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 font-bold transition', value === k ? 'bg-ink text-bg' : 'text-ink-2')}
        >
          {k === 'new' && <span className={cx('rounded-full px-1.5 py-px text-[0.65rem] leading-tight font-extrabold', value === k ? 'bg-primary text-on-primary' : 'bg-primary-soft text-primary')}>NEW</span>}
          {label}
        </button>
      ))}
    </div>
  )
};
