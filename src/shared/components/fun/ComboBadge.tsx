import { motion } from 'motion/react'
import { FlameIcon } from '../ui/icons'

/** 연속 정답 수 (콤보). 3·5·10에서 배지가 통통 튄다. */
export const ComboBadge = ({ combo, burst }: { combo: number; burst: boolean }) => {
  if (combo < 2) return <span className="w-14" aria-hidden />
  return (
    <motion.span
      key={burst ? `b${combo}` : 'c'}
      initial={burst ? { scale: 0.6 } : false}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 16 }}
      className="inline-flex items-center gap-1 rounded-full bg-flame/15 px-2.5 py-1 text-sm font-extrabold text-flame"
      aria-label={`${combo}콤보`}
    >
      <FlameIcon className="size-4" />
      {combo}
      {burst && <span className="text-xs">콤보!</span>}
    </motion.span>
  )
};
