import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { useBank } from '../../../data/bank'

const SHOW_MS = 6000

/** 새 문제 묶음이 추가되면 한 번 알려 준다 */
export const UpdateToast = () => {
  const msg = useBank((s) => s.notice)
  const clear = useBank((s) => s.clearNotice)
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(clear, SHOW_MS)
    return () => clearTimeout(t)
  }, [msg, clear])
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-x-0 top-0 z-[70] flex justify-center p-3 pt-[max(0.75rem,env(safe-area-inset-top))]"
        >
          <button type="button" onClick={clear} className="rounded-2xl bg-ink px-5 py-3 font-semibold text-bg shadow-xl">
            🎉 {msg}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
