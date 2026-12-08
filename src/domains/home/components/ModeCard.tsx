import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '../../../shared/lib/cx'
import { ChevronRight } from '../../../shared/components/ui/icons'

/** 홈의 모드 카드: 왼쪽 큰 글자 아이콘 + 이름·설명 */
export const ModeCard = ({ to, title, desc, tone, children }: { to: string; title: string; desc: string; tone: string; children: ReactNode }) => (
  <Link to={to} className="flex min-h-tap w-full items-center gap-3 rounded-card bg-surface p-card text-left transition active:scale-[0.99] hover:bg-surface-2">
    <span className={cx('grid size-12 shrink-0 place-items-center rounded-2xl text-xl font-black', tone)} aria-hidden>
      {children}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-lg font-bold">{title}</span>
      <span className="block text-sm text-muted">{desc}</span>
    </span>
    <ChevronRight className="size-5 shrink-0 text-muted" />
  </Link>
)
