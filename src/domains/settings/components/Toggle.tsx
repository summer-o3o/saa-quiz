import { cx } from '../../../shared/lib/cx'

/** 켜기·끄기 스위치 */
export const Toggle = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    onClick={() => onChange(!on)}
    className={cx('relative h-8 w-14 shrink-0 rounded-full transition-colors', on ? 'bg-primary' : 'bg-surface-2')}
  >
    <span className={cx('absolute top-1 size-6 rounded-full bg-white shadow transition-[left]', on ? 'left-7' : 'left-1')} />
    <span className="sr-only">{on ? '켜짐' : '꺼짐'}</span>
  </button>
)
