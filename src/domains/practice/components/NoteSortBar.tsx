import { cx } from '../../../shared/lib/cx'
import { NOTE_SORT_OPTIONS, type NoteSort } from '../logic/noteList'

/** 정렬: 많이 틀린 순 · 최근 순 · 유형별 · 서비스별 */
export const NoteSortBar = ({ value, onChange }: { value: NoteSort; onChange: (s: NoteSort) => void }) => (
  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
    <span className="text-muted">정렬</span>
    {NOTE_SORT_OPTIONS.map((o) => (
      <button
        key={o.value}
        type="button"
        onClick={() => onChange(o.value)}
        aria-pressed={value === o.value}
        className={cx('min-h-10 rounded-full px-3.5 font-semibold', value === o.value ? 'bg-primary text-on-primary' : 'bg-surface text-ink-2')}
      >
        {o.label}
      </button>
    ))}
  </div>
)
