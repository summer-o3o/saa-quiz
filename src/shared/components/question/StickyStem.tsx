import { useState, type RefObject } from 'react'
import type { Question } from '../../../data/schema'
import { useStemGone } from '../../hooks/useStemGone'
import { cx } from '../../lib/cx'
import { Marked } from './Marked'

/** 한 줄로 접힌 문제 글 (누르면 펼침·접기) */
const StemBar = ({ stem, marks }: { stem: string; marks?: readonly string[] }) => {
  const [open, setOpen] = useState(false)
  return (
    <div className="absolute inset-x-0 top-full mx-auto w-full max-w-[min(100%,90rem)] px-gutter pb-2" data-sticky-stem>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? '문제 글 접기' : '문제 글 전체 보기'}
        className="prose-q flex w-full items-start gap-2 rounded-2xl bg-surface px-3.5 py-2.5 text-left shadow-md ring-1 ring-line/60"
      >
        <span className="shrink-0 text-xs font-bold text-muted leading-6">문제</span>
        <span className={cx('min-w-0 flex-1 text-[0.95rem] leading-6', open ? 'max-h-[45dvh] overflow-y-auto whitespace-pre-line' : 'line-clamp-1')}>
          <Marked text={stem} marks={marks} />
        </span>
        <span className="shrink-0 text-xs font-bold leading-6 text-primary">{open ? '접기' : '펼치기'}</span>
      </button>
    </div>
  )
}

/**
 * 문제 글이 머리 뒤로 사라지면 머리 아래에 한 줄로 따라오는 문제 글.
 * 머리(sticky header) 안에 넣는다. 머리 아래에 겹쳐 띄우므로(absolute) 나타나도 머리 높이가 그대로라
 * 본문이 밀리지 않는다 → 경계에서 보였다 숨었다를 반복하며 깜빡이지 않는다.
 */
export const StickyStem = ({ q, stemRef, marks }: { q: Question; stemRef: RefObject<HTMLParagraphElement | null>; marks?: readonly string[] }) => {
  const gone = useStemGone({ stemRef, resetKey: q })
  return gone ? <StemBar key={q.id} stem={q.stem} marks={marks} /> : null
}
