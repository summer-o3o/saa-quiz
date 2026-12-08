import { cx } from '../../../shared/lib/cx'

export type ResultFilter = 'wrong' | 'all'

/** 틀린 문제만 / 전체 보기 */
export const ResultFilterTabs = ({ value, wrongCount, allCount, onChange }: { value: ResultFilter; wrongCount: number; allCount: number; onChange: (f: ResultFilter) => void }) => {
  const tabs = [
    { key: 'wrong' as const, label: `틀린 문제만 (${wrongCount})` },
    { key: 'all' as const, label: `전체 보기 (${allCount})` },
  ]
  return (
    <div className="sticky top-16 z-10 flex gap-2 bg-bg py-2" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={value === t.key}
          onClick={() => onChange(t.key)}
          className={cx('min-h-11 flex-1 rounded-2xl text-sm font-bold', value === t.key ? 'bg-ink text-bg' : 'bg-surface text-ink-2')}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
