import { useState } from 'react'
import { clamp } from '../../../shared/logic/number'
import { initialPickCount } from '../logic/topicRun'
import { Button } from '../../../shared/components/ui/Button'
import { Modal } from '../../../shared/components/ui/Modal'

const STEP_BUTTON = 'grid size-tap shrink-0 place-items-center rounded-xl bg-surface-2 text-xl font-bold disabled:opacity-40'

/** 몇 문제 풀지 고르는 창: 슬라이더(1개 단위)와 −/+ 버튼 */
export const CountPicker = ({ name, total, last, onClose, onStart }: { name: string; total: number; last: number; onClose: () => void; onStart: (n: number) => void }) => {
  const [n, setN] = useState(() => initialPickCount(last, total))
  const set = (value: number) => setN(clamp({ value, min: 1, max: total }))
  const all = n >= total
  const label = all ? `전체 ${total}문제` : `${n}문제`
  return (
    <Modal
      open
      onClose={onClose}
      title={name}
      actions={
        <>
          <Button tone="soft" className="flex-1" onClick={onClose}>
            취소
          </Button>
          <Button className="flex-1" onClick={() => onStart(n)}>
            {all ? '전체 풀기' : `${n}문제 풀기`}
          </Button>
        </>
      }
    >
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor="topic-count" className="text-sm font-semibold text-muted">
          몇 문제 풀까요?
        </label>
        <span className="text-lg font-bold text-primary" data-topic-count>
          {label}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <button type="button" className={STEP_BUTTON} onClick={() => set(n - 1)} disabled={n <= 1} aria-label="1문제 줄이기">
          −
        </button>
        <input
          id="topic-count"
          type="range"
          min={1}
          max={total}
          step={1}
          value={n}
          onChange={(e) => set(Number(e.target.value))}
          aria-valuetext={label}
          className="h-tap min-w-0 flex-1 cursor-pointer accent-[var(--color-primary)]"
        />
        <button type="button" className={STEP_BUTTON} onClick={() => set(n + 1)} disabled={all} aria-label="1문제 늘리기">
          +
        </button>
      </div>
      <p className="text-xs text-muted">무작위 순서로 {all ? '모두' : `${n}문제만`} 풀어요.</p>
      {!all && (
        <Button tone="soft" className="mt-3 w-full" onClick={() => onStart(total)} data-count-all>
          전체 {total}문제 바로 풀기
        </Button>
      )}
    </Modal>
  )
}
