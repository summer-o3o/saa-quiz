import { cx } from '../../../shared/lib/cx'
import type { NoteTab } from '../logic/noteList'

/** 풀 문제 / 졸업 */
export const NoteTabs = ({ value, activeCount, gradCount, onChange }: { value: NoteTab; activeCount: number; gradCount: number; onChange: (t: NoteTab) => void }) => {
  const tabs = [
    { key: 'active' as const, label: `풀 문제 ${activeCount}` },
    { key: 'grad' as const, label: `졸업 ${gradCount}` },
  ]
  return (
    <div className="flex gap-2" role="tablist">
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
