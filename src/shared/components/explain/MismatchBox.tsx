import type { Question } from '../../../data/schema'
import { ExtLink } from './ExtLink'

/** "PDF 정답과 다름" 노란 안내 상자 */
export const MismatchBox = ({ mismatch, answer }: { mismatch: NonNullable<Question['mismatch']>; answer: readonly string[] }) => (
  <div className="rounded-2xl bg-warn-soft p-4 text-warn-ink" role="note">
    <p className="font-bold">⚠ PDF 정답과 달라요</p>
    <p className="mt-1">
      PDF 정답 <b>{mismatch.pdfAnswer.join(', ')}</b> → 이 사이트 정답 <b>{answer.join(', ')}</b> (채점은 이 사이트 정답 기준)
    </p>
    <p className="mt-1 text-ink-2">{mismatch.reason}</p>
    {mismatch.links.length > 0 && (
      <ul className="mt-2 space-y-1 text-sm">
        {mismatch.links.map((l) => (
          <li key={l.url}>
            근거: <ExtLink url={l.url} />
          </li>
        ))}
      </ul>
    )}
  </div>
)
