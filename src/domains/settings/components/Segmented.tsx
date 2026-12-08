import { cx } from '../../../shared/lib/cx'

/** 여러 개 중 하나 고르기 (라디오 그룹) */
export const Segmented = <T extends string | number,>({ label, value, options, onChange }: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) => (
  <div className="flex gap-1 rounded-2xl bg-surface-2 p-1" role="radiogroup" aria-label={label}>
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="radio"
        aria-checked={value === o.value}
        onClick={() => onChange(o.value)}
        className={cx('min-h-10 rounded-xl px-3 text-sm font-semibold', value === o.value ? 'bg-bg shadow' : 'text-muted')}
      >
        {o.label}
      </button>
    ))}
  </div>
)
