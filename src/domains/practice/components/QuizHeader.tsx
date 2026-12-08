import type { ReactNode } from 'react'
import { ComboBadge } from '../../../shared/components/fun/ComboBadge'
import { ChevronLeft, XIcon } from '../../../shared/components/ui/icons'
import { ProgressBar } from '../../../shared/components/ui/ProgressBar'

type QuizHeaderProps = {
  progress: { value: number; max: number }
  /** 끝이 있는 풀이면 "푼 수/전체" 글자 */
  counter?: { done: number; total: number }
  correct: boolean
  combo: number
  burst: boolean
  todayAnswered: number
  prevCount: number
  onExit: () => void
  onPrev: () => void
  /** 머리 아래에 겹쳐 띄울 것 (따라오는 문제 글) */
  children?: ReactNode
}

const PrevButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex min-h-11 shrink-0 items-center gap-0.5 rounded-full bg-surface pl-2 pr-3 text-sm font-bold text-ink-2 hover:bg-surface-2"
    aria-label="이전 문제와 해설 보기"
  >
    <ChevronLeft className="size-4" />
    이전
  </button>
)

/** 한 문제씩 풀기 머리: 그만 풀기 · 이전 · 진행 막대 · 콤보 · 오늘 푼 수 */
export const QuizHeader = ({ progress, counter, correct, combo, burst, todayAnswered, prevCount, onExit, onPrev, children }: QuizHeaderProps) => (
  <header className="sticky top-0 z-20 bg-bg/95 backdrop-blur pt-safe">
    <div className="mx-auto flex w-full max-w-[min(100%,90rem)] items-center gap-3 px-gutter py-3">
      <button type="button" onClick={onExit} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface" aria-label="그만 풀기">
        <XIcon className="size-6 text-muted" />
      </button>
      {prevCount > 0 && <PrevButton onClick={onPrev} />}
      <div className="min-w-0 flex-1">
        <ProgressBar value={progress.value} max={progress.max} tone={correct ? 'ok' : 'primary'} />
      </div>
      {counter && (
        <span className="shrink-0 text-sm font-bold tabular-nums text-ink-2" aria-label={`${counter.total}문제 중 ${counter.done}문제 풂`}>
          {counter.done}/{counter.total}
        </span>
      )}
      <ComboBadge combo={combo} burst={burst} />
      <span className="hidden shrink-0 text-sm font-semibold text-muted min-[24rem]:inline" title="오늘 푼 문제">
        오늘 {todayAnswered}
      </span>
    </div>
    {children}
  </header>
)
