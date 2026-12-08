import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** 하루 목표 링 */
export const GoalRing = ({ value, goal, size = '7rem', children }: { value: number; goal: number; size?: string; children?: ReactNode }) => {
  const pct = goal > 0 ? Math.min(1, value / goal) : 0
  const r = 42
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="11" className="stroke-surface-2" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="11"
          strokeLinecap="round"
          className={pct >= 1 ? 'stroke-ok' : 'stroke-primary'}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </svg>
      <div className="relative text-center leading-tight">{children}</div>
    </div>
  )
};
