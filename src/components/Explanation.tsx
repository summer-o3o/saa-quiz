import type { Question } from '../data/schema'
import { sectionLabel } from '../data/sections'
import { grade } from '../logic/grade'
import { Badge, NewBadge } from './ui'
import { cx } from '../lib/cx'
import { findHighlights } from '../logic/keywords'
import { AnswerChips, BadChips, Marked } from './ChoiceCard'

function shortUrl(u: string): string {
  try {
    const url = new URL(u)
    const path = url.pathname.replace(/\/$/, '').split('/').filter(Boolean)
    const tail = path.slice(-2).join('/')
    return `${url.hostname.replace(/^www\./, '').replace('docs.aws.amazon.com', 'AWS 문서')} · ${decodeURIComponent(tail).slice(0, 60)}`
  } catch {
    return u
  }
}

export function ExtLink({ url, children }: { url: string; children?: React.ReactNode }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary">
      {children ?? shortUrl(url)}
      <span className="sr-only"> (새 탭에서 열림)</span>
      <span aria-hidden> ↗</span>
    </a>
  )
}

/** "PDF 정답과 다름" 노란 안내 상자 */
export function MismatchBox({ q }: { q: Question }) {
  if (!q.mismatch) return null
  return (
    <div className="rounded-2xl bg-warn-soft p-4 text-warn-ink" role="note">
      <p className="font-bold">⚠ PDF 정답과 달라요</p>
      <p className="mt-1">
        PDF 정답 <b>{q.mismatch.pdfAnswer.join(', ')}</b> → 이 사이트 정답 <b>{q.answer.join(', ')}</b> (채점은 이 사이트 정답 기준)
      </p>
      <p className="mt-1 text-ink-2">{q.mismatch.reason}</p>
      {q.mismatch.links.length > 0 && (
        <ul className="mt-2 space-y-1 text-sm">
          {q.mismatch.links.map((l) => (
            <li key={l.url}>
              근거: <ExtLink url={l.url} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function QuestionTags({ q }: { q: Question }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {q.flags.new && <NewBadge source={q.source} />}
      <Badge>{q.numbers.map((n) => `Q${n}`).join(' = ')}</Badge>
      {q.source && <Badge>{q.source}</Badge>}
      {q.sections.map((s) => (
        <Badge key={s} tone="primary">
          {sectionLabel(s)}
        </Badge>
      ))}
      {q.services.map((s) => (
        <Badge key={s}>{s}</Badge>
      ))}
      {q.pick > 1 && <Badge tone="primary">{q.pick}개 선택</Badge>}
      {q.mismatch && <Badge tone="warn">PDF 정답과 다름</Badge>}
      {q.ambiguous && <Badge tone="warn">애매함</Badge>}
      {q.flags.legacy && <Badge tone="warn">예전 시험(SAA-C02)</Badge>}
      {q.flags.retired && <Badge tone="warn">지금은 없는 서비스: {q.flags.retired}</Badge>}
    </div>
  )
}

/**
 * 해설. picked를 주면 내가 고른 오답의 이유를 맨 위에 강조한다.
 * 순서: (PDF 정답과 다름 안내) → 내가 고른 오답이 틀린 이유 → 정답 이유 → 나머지 오답 이유 → 참고 → 공식 문서
 */
export function ExplanationView({
  q,
  picked,
  showTags = true,
  reasonsInline = false,
}: {
  q: Question
  picked?: string[]
  showTags?: boolean
  /** 오답 이유·정답 이유를 보기 카드 아래에 이미 붙였으면 true: 여기서는 놓친 정답·참고·문서만 */
  reasonsInline?: boolean
}) {
  const g = picked ? grade(q.answer, picked) : null
  const myWrong = g ? g.wrongPicks : []
  const restWrong = q.choices.filter((c) => !q.answer.includes(c.label) && !myWrong.includes(c.label))
  const choiceText = (l: string) => q.choices.find((c) => c.label === l)?.text ?? ''
  const hl = findHighlights(q)
  // 오답 보기의 빨간 키워드만 (정답 보기 키워드는 오답 쪽에 보이지 않게)
  const badKeys = (l: string) => (q.answer.includes(l) ? [] : (hl.choices[l]?.keys ?? []))
  const lineMarks = [...hl.stem, ...hl.answerKeys]

  return (
    <div className="prose-q space-y-4">
      <MismatchBox q={q} />
      {q.ambiguous && (
        <div className="rounded-2xl bg-warn-soft p-4 text-sm text-warn-ink" role="note">
          <b>애매함</b> · {q.ambiguous}
        </div>
      )}

      {!reasonsInline && myWrong.length > 0 && (
        <section className="rounded-2xl bg-bad-soft p-4" aria-label="내가 고른 보기가 틀린 이유">
          {myWrong.map((l) => (
            <div key={l} className="not-first:mt-3">
              <p className="font-bold text-bad-ink">✕ 내가 고른 {l}가 틀린 이유</p>
              {choiceText(l) && (
                <p className="mt-0.5 text-sm text-ink-2 line-clamp-2">
                  <Marked text={choiceText(l)} bad={badKeys(l)} />
                </p>
              )}
              <p className="mt-1">
                <BadChips keys={badKeys(l)} text={q.explanation.wrong[l]} />→ <Marked text={q.explanation.wrong[l]} marks={hl.stem} bad={badKeys(l)} />
              </p>
            </div>
          ))}
          {g && g.missed.length > 0 && g.hits.length > 0 && (
            <p className="mt-3 text-sm font-semibold text-bad-ink">맞힌 정답 {g.hits.join(', ')} · 놓친 정답 {g.missed.join(', ')}</p>
          )}
        </section>
      )}
      {g && (myWrong.length === 0 || (reasonsInline && g.hits.length > 0)) && g.missed.length > 0 && (
        <p className="rounded-2xl bg-bad-soft p-4 font-semibold text-bad-ink">
          {g.hits.length > 0 ? `맞힌 정답 ${g.hits.join(', ')} · ` : ''}놓친 정답 {g.missed.join(', ')}
        </p>
      )}

      {!reasonsInline && (
      <section aria-label="정답 이유">
        <p className="font-bold text-ok-ink">✓ 정답 {q.answer.join(', ')}</p>
        {hl.line && (
          <p className="mt-1.5 rounded-xl bg-surface-2 px-3 py-2 font-semibold" data-key-line>
            <span className="mr-1" aria-hidden>🔑</span>
            <span className="sr-only">핵심 키워드: </span>
            <Marked text={hl.line} marks={lineMarks} />
          </p>
        )}
        <AnswerChips answers={q.answer.map((l) => ({ label: l, keys: hl.choices[l]?.keys ?? [] }))} text={q.explanation.correct.join('\n')} />
        <ul className="mt-1.5 space-y-1">
          {q.explanation.correct.map((line, i) => (
            <li key={i} className="leading-relaxed">
              <Marked text={line} marks={lineMarks} />
            </li>
          ))}
        </ul>
      </section>
      )}

      {!reasonsInline && restWrong.length > 0 && (
        <section aria-label="오답 이유">
          <p className="font-bold text-ink-2">{myWrong.length > 0 ? '나머지 오답' : '오답 이유'}</p>
          <ul className="mt-1.5 space-y-2">
            {restWrong.map((c) => (
              <li key={c.label} className="leading-relaxed">
                <span className="font-semibold text-bad-ink">✕ {c.label}</span> <span className="text-ink-2"><BadChips keys={badKeys(c.label)} text={q.explanation.wrong[c.label]} />→ <Marked text={q.explanation.wrong[c.label]} marks={hl.stem} bad={badKeys(c.label)} /></span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {q.explanation.notes.length > 0 && (
        <section className="rounded-2xl bg-surface-2 p-4 text-sm" aria-label="참고">
          {q.explanation.notes.map((n, i) => (
            <p key={i} className={cx(i > 0 && 'mt-1')}>
              <b>참고</b> {n}
            </p>
          ))}
        </section>
      )}

      {q.links.length > 0 && (
        <section aria-label="공식 문서">
          <p className="text-sm font-bold text-ink-2">공식 문서</p>
          <ul className="mt-1 space-y-1 text-sm">
            {q.links.map((l) => (
              <li key={l.url}>
                <ExtLink url={l.url} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {q.pdfExplanation.length > 0 && (
        <details className="rounded-2xl bg-surface-2 p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-ink-2">PDF 해설 원문 보기</summary>
          <div className="mt-2 space-y-1.5 text-ink-2">
            {q.pdfExplanation.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </details>
      )}

      {showTags && <QuestionTags q={q} />}
    </div>
  )
}
