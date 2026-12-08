import { AnimatePresence, motion } from 'motion/react'
import { GoalRing } from '../ui/GoalRing'

/** 졸업·하루 목표 달성 축하 화면 */
export const Celebration = ({
  open,
  kind,
  title,
  sub,
  goal,
  onClose,
}: {
  open: boolean
  kind: 'goal' | 'graduate'
  title: string
  sub?: string
  goal?: { value: number; goal: number }
  onClose: () => void
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[55] grid place-items-center bg-black/45 p-gutter"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            className="w-full max-w-sm rounded-card bg-bg p-card text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto grid place-items-center">
              {kind === 'goal' && goal ? (
                <GoalRing value={goal.value} goal={goal.goal} size="8.5rem">
                  <span className="text-3xl font-extrabold text-ok">✓</span>
                </GoalRing>
              ) : (
                <div className="grid size-28 place-items-center rounded-full bg-primary-soft text-5xl" aria-hidden>
                  <svg viewBox="0 0 64 64" className="size-16 text-primary">
                    <path fill="currentColor" d="M32 8 4 22l28 14 22-11v15h4V22L32 8z" />
                    <path fill="currentColor" opacity=".6" d="M14 32v10c0 5 8 10 18 10s18-5 18-10V32L32 41 14 32z" />
                  </svg>
                </div>
              )}
            </div>
            <p className="mt-4 text-2xl font-extrabold">{title}</p>
            {sub && <p className="mt-1 text-ink-2">{sub}</p>}
            <button type="button" onClick={onClose} className="mt-5 min-h-tap w-full rounded-2xl bg-primary text-lg font-semibold text-on-primary">
              계속
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
