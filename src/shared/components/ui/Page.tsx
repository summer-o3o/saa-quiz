import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { cx } from '../../lib/cx'
import { ChevronLeft } from './icons'

/** 위쪽 머리글 (뒤로 가기 + 제목) */
export const PageHeader = ({ title, back = '/', right }: { title: string; back?: string | false; right?: ReactNode }) => {
  const nav = useNavigate()
  return (
    <header className="sticky top-0 z-20 bg-bg/95 backdrop-blur pt-safe">
      <div className="mx-auto flex w-full max-w-[min(100%,90rem)] items-center gap-2 px-gutter py-3">
        {back !== false && (
          <button type="button" onClick={() => nav(back)} className="-ml-2 grid size-11 place-items-center rounded-full hover:bg-surface" aria-label="뒤로">
            <ChevronLeft className="size-6" />
          </button>
        )}
        <h1 className="min-w-0 flex-1 truncate text-lg font-bold">{title}</h1>
        {right}
      </div>
    </header>
  )
}

export const Page = ({ children, className }: { children: ReactNode; className?: string }) => {
  return <main className={cx('mx-auto w-full max-w-[min(100%,90rem)] flex-1 px-gutter pb-32', className)}>{children}</main>
};
