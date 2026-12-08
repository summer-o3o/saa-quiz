import { AnimatePresence, motion } from 'motion/react'

/** 남은 시간 경고 (소리 없음, 누르면 닫힘) */
export const TimeToast = ({ message, onClose }: { message: string | null; onClose: () => void }) => (
  <AnimatePresence>
    {message && (
      <motion.div
        role="status"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+4.75rem)] z-[60] flex justify-center px-3"
      >
        <button type="button" onClick={onClose} className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-bg shadow-xl">
          {message}
        </button>
      </motion.div>
    )}
  </AnimatePresence>
)
