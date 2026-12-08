import { motion } from 'motion/react'
import { useMemo } from 'react'
import { confettiPieces } from '../../logic/confetti'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/** 작은 색종이 효과 (동작 줄이기면 표시하지 않음) */
export const Confetti = ({ fire, count = 28 }: { fire: number; count?: number }) => {
  const reduced = useReducedMotion()
  const pieces = useMemo(() => confettiPieces({ seed: fire, count }), [fire, count])
  if (!fire || reduced) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-1/3 z-[60] flex justify-center" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-sm"
          style={{ width: p.s, height: p.s * 0.6, background: p.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 260], opacity: [1, 1, 0], rotate: p.r }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
};
