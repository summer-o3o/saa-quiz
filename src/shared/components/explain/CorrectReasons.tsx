import type { Question } from '../../../data/schema'
import type { Highlights } from '../../logic/keywords'
import { AnswerChips } from '../question/KeyChips'
import { KeyRules, Marked } from '../question/Marked'

/** 정답 이유 (정답 키워드 칩 + 이유 줄 + 🔑) */
export const CorrectReasons = ({ q, hl }: { q: Question; hl: Highlights }) => (
  <section aria-label="정답 이유">
    <p className="font-bold text-ok-ink">✓ 정답 {q.answer.join(', ')}</p>
    <AnswerChips answers={q.answer.map((l) => ({ label: l, keys: hl.choices[l]?.keys ?? [] }))} text={q.explanation.correct.join('\n')} />
    <ul className="mt-1.5 space-y-1">
      {q.explanation.correct.map((line, i) => (
        <li key={i} className="leading-relaxed">
          <Marked text={line} marks={[...hl.stem, ...hl.answerKeys]} />
        </li>
      ))}
    </ul>
    {hl.line && <KeyRules line={hl.line} className="mt-2 bg-surface-2" />}
  </section>
)
