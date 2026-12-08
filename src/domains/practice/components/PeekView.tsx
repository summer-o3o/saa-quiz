import { useEffect, useRef, type ReactNode } from 'react'
import { useBank } from '../../../data/bank'
import { useChoiceReasons } from '../../../shared/hooks/useChoiceReasons'
import { usePeekKeys } from '../hooks/usePeekKeys'
import { cx } from '../../../shared/lib/cx'
import { grade } from '../../../shared/logic/grade'
import type { HistoryEntry } from '../logic/quizSummary'
import { ExplanationView } from '../../../shared/components/explain/ExplanationView'
import { BottomBar } from '../../../shared/components/ui/BottomBar'
import { Button } from '../../../shared/components/ui/Button'
import { ChevronLeft, ChevronRight, XIcon } from '../../../shared/components/ui/icons'
import { ChoiceList } from './ChoiceList'
import { QuestionBody } from '../../../shared/components/question/QuestionBody'
import { StickyStem } from '../../../shared/components/question/StickyStem'

type Nav = { pos: number; count: number; onMove: (i: number) => void; onClose: () => void }

const PeekHeader = ({ pos, count, right, onClose, children }: { pos: number; count: number; right: boolean; onClose: () => void; children: ReactNode }) => (
  <header className="sticky top-0 z-10 bg-bg/95 backdrop-blur pt-safe">
    <div className="mx-auto flex w-full max-w-[min(100%,60rem)] items-center gap-2 px-gutter py-3">
      <button type="button" onClick={onClose} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface" aria-label="지금 문제로 돌아가기">
        <XIcon className="size-6 text-muted" />
      </button>
      <p className="min-w-0 flex-1 truncate font-bold">
        이전 문제{' '}
        <span className="tabular-nums text-muted">
          {pos + 1}/{count}
        </span>
      </p>
      <span className={cx('shrink-0 rounded-full px-3 py-1 text-sm font-bold', right ? 'bg-ok-soft text-ok-ink' : 'bg-bad-soft text-bad-ink')}>{right ? '맞음' : '틀림'}</span>
    </div>
    {children}
  </header>
)

const PeekNav = ({ pos, count, onMove, onClose }: Nav) => (
  <BottomBar>
    <div className="flex w-full gap-2">
      <Button tone="soft" className="min-h-tap px-4" disabled={pos <= 0} onClick={() => onMove(pos - 1)} aria-label="그 전 문제">
        <ChevronLeft className="size-5" />
      </Button>
      <Button big className="flex-1" onClick={onClose}>
        지금 문제로
      </Button>
      <Button tone="soft" className="min-h-tap px-4" disabled={pos + 1 >= count} onClick={() => onMove(pos + 1)} aria-label="다음 문제">
        <ChevronRight className="size-5" />
      </Button>
    </div>
  </BottomBar>
)

/**
 * 이전 문제 다시 보기: 이번에 푼 문제를 내가 고른 답·정답·해설과 함께 본다 (다시 채점하지 않음).
 * 이전/다음으로 넘기고, "지금 문제로"·Esc로 닫는다.
 */
export const PeekView = ({ entry, ...nav }: { entry: HistoryEntry } & Nav) => {
  const q = useBank((s) => s.byId).get(entry.qid)
  const box = useRef<HTMLDivElement>(null)
  const stemEl = useRef<HTMLParagraphElement>(null)
  usePeekKeys(nav)
  useEffect(() => {
    box.current?.scrollTo({ top: 0 })
  }, [nav.pos])
  const { hl, reasons } = useChoiceReasons(q, true)
  if (!q) return null
  return (
    <div ref={box} className="fixed inset-0 z-50 overflow-y-auto bg-bg" role="dialog" aria-modal="true" aria-label="이전 문제와 해설" data-peek>
      <PeekHeader pos={nav.pos} count={nav.count} right={grade(q.answer, entry.picked).correct} onClose={nav.onClose}>
        <StickyStem q={q} stemRef={stemEl} marks={hl?.stem} />
      </PeekHeader>
      <main className="prose-q mx-auto w-full max-w-[min(100%,60rem)] px-gutter pb-40 pt-2">
        <QuestionBody q={q} marks={hl?.stem} stemRef={stemEl} />
        <ChoiceList q={q} picked={entry.picked} checked hl={hl} reasons={reasons} />
        <section className="mt-6 rounded-card bg-surface p-card" aria-label="해설">
          <ExplanationView q={q} picked={entry.picked} reasonsInline />
        </section>
      </main>
      <PeekNav {...nav} />
    </div>
  )
}
