import type { ReactNode } from 'react'
import { ProgressBar } from '../../../shared/components/ui/ProgressBar'
import { XIcon } from '../../../shared/components/ui/icons'

/** 실전 머리: 나가기 · 제목과 진행 막대 · (타이머 등 children) */
export const ExamHeader = ({ title, answered, total, onLeave, right, below }: { title: string; answered: number; total: number; onLeave: () => void; right: ReactNode; below?: ReactNode }) => (
  <header className="sticky top-0 z-20 bg-bg/95 backdrop-blur pt-safe">
    <div className="mx-auto flex w-full max-w-[min(100%,90rem)] items-center gap-3 px-gutter py-3">
      <button type="button" onClick={onLeave} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface" aria-label="나가기">
        <XIcon className="size-6 text-muted" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{title}</p>
        <div className="mt-1">
          <ProgressBar value={answered} max={total} />
        </div>
      </div>
      {right}
    </div>
    {below}
  </header>
)
