import { motion } from 'motion/react'
import { useEffect, type ReactNode } from 'react'

/** 가운데 뜨는 확인 창 (window.confirm 대신) */
export const Modal = ({ open, onClose, title, children, actions }: { open: boolean; onClose: () => void; title: string; children?: ReactNode; actions: ReactNode }) => {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-gutter" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md rounded-card bg-bg p-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold">{title}</h2>
        {children && <div className="mt-2 text-ink-2">{children}</div>}
        <div className="mt-5 flex gap-2">{actions}</div>
      </motion.div>
    </div>
  )
}
