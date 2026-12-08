import type { Question } from '../../../data/schema'
import { cx } from '../../lib/cx'
import { ExtLink } from './ExtLink'

/** 애매함 안내 */
export const AmbiguousNote = ({ text }: { text: string }) => (
  <div className="rounded-2xl bg-warn-soft p-4 text-sm text-warn-ink" role="note">
    <b>애매함</b> · {text}
  </div>
)

/** 참고 (서비스 종료·바뀐 숫자) */
export const NotesBox = ({ notes }: { notes: readonly string[] }) => (
  <section className="rounded-2xl bg-surface-2 p-4 text-sm" aria-label="참고">
    {notes.map((n, i) => (
      <p key={i} className={cx(i > 0 && 'mt-1')}>
        <b>참고</b> {n}
      </p>
    ))}
  </section>
)

/** 공식 문서 링크 */
export const DocLinks = ({ links }: { links: Question['links'] }) => (
  <section aria-label="공식 문서">
    <p className="text-sm font-bold text-ink-2">공식 문서</p>
    <ul className="mt-1 space-y-1 text-sm">
      {links.map((l) => (
        <li key={l.url}>
          <ExtLink url={l.url} />
        </li>
      ))}
    </ul>
  </section>
)

/** PDF 해설 원문 (접힘) */
export const PdfOriginal = ({ lines }: { lines: readonly string[] }) => (
  <details className="rounded-2xl bg-surface-2 p-4 text-sm">
    <summary className="cursor-pointer font-semibold text-ink-2">PDF 해설 원문 보기</summary>
    <div className="mt-2 space-y-1.5 text-ink-2">
      {lines.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  </details>
)
