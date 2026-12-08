import { AnimatePresence, motion } from 'motion/react'
import { BoltIcon } from '../ui/icons'

/** "+10 XP"가 떠오른다 */
export const XPFloat = ({ amount, k }: { amount: number; k: number }) => {
  return (
    <AnimatePresence>
      {amount > 0 && (
        <motion.div
          key={k}
          className="pointer-events-none fixed inset-x-0 top-[22%] z-[60] flex justify-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: [0, 1, 1, 0], y: [12, -10, -18, -30] }}
          transition={{ duration: 0.9, times: [0, 0.3, 0.7, 1] }}
          aria-live="polite"
        >
          <span className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-1.5 text-lg font-extrabold text-on-primary shadow-lg">
            <BoltIcon className="size-5" />+{amount} XP
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
};
