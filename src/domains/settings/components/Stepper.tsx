import { clamp } from '../../../shared/logic/number'

const STEP_BUTTON = 'grid size-11 place-items-center rounded-xl bg-surface-2 text-lg font-bold'

/** − 값 + (min~max 안에서 step씩) */
export const Stepper = ({ value, onChange, min, max, step, unit }: { value: number; onChange: (v: number) => void; min: number; max: number; step: number; unit: string }) => (
  <div className="flex items-center gap-1">
    <button type="button" className={STEP_BUTTON} onClick={() => onChange(clamp({ value: value - step, min, max }))} aria-label="줄이기">
      −
    </button>
    <span className="min-w-[4.5rem] text-center font-bold tabular-nums">
      {value}
      {unit}
    </span>
    <button type="button" className={STEP_BUTTON} onClick={() => onChange(clamp({ value: value + step, min, max }))} aria-label="늘리기">
      +
    </button>
  </div>
)
