import { motion } from 'motion/react'

/** ✓ 아이콘. draw=true면 선이 그려지는 움직임 (0.3초) */
export const CheckIcon = ({ className, draw }: { className?: string; draw?: boolean }) => {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      />
    </svg>
  )
}

export const XIcon = ({ className }: { className?: string }) => {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </svg>
  )
}

export const FlagIcon = ({ className, filled }: { className?: string; filled?: boolean }) => {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden>
      <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
    </svg>
  )
}

export const FlameIcon = ({ className }: { className?: string }) => {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="currentColor" d="M12 2c1 3.2 4.6 5.4 4.6 10.1A4.6 4.6 0 0 1 12 17a4.6 4.6 0 0 1-4.6-4.9c0-1.8.8-3.2 1.9-4.3.2 1.6.9 2.6 2 3.2C10.6 8 11.1 4.6 12 2z" />
      <path fill="currentColor" opacity=".55" d="M12 22a6 6 0 0 1-6-6c0-1 .2-1.9.6-2.7.6 3 2.8 5.1 5.4 5.1s4.8-2.1 5.4-5.1c.4.8.6 1.7.6 2.7a6 6 0 0 1-6 6z" />
    </svg>
  )
}

export const BoltIcon = ({ className }: { className?: string }) => {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="currentColor" d="M13.5 2L4 13.5h6.5L9.5 22 20 9.5h-6.6L13.5 2z" />
    </svg>
  )
}

export const ChevronLeft = ({ className }: { className?: string }) => {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export const ChevronRight = ({ className }: { className?: string }) => {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 5l7 7-7 7" />
    </svg>
  )
};
