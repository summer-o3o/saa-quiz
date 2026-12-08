import { motion } from 'motion/react'
import { cx } from '../../lib/cx'

/** 맨 위 진행 막대 */
export const ProgressBar = ({ value, max, tone = 'primary' }: { value: number; max: number; tone?: 'primary' | 'ok' }) => {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label="진행">
      <motion.div
        className={cx('h-full rounded-full', tone === 'ok' ? 'bg-ok' : 'bg-primary')}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      />
    </div>
  )
};
