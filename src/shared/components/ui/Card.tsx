import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** 테두리 없는 둥근 카드 */
export const Card = ({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'section' }) => {
  const C = as
  return <C className={cx('rounded-card bg-surface p-card', className)}>{children}</C>
}
