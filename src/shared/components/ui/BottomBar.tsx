import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** 화면 아래에 고정된 큰 버튼 영역. 화면 폭에 맞게 늘어나고 아이폰 홈 막대 영역을 피한다. */
export const BottomBar = ({ children, className }: { children: ReactNode; className?: string }) => {
  return (
    <div className={cx('fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 backdrop-blur pb-safe', className)}>
      <div className="mx-auto flex w-full max-w-[min(100%,90rem)] gap-3 px-gutter pt-3">{children}</div>
    </div>
  )
}
