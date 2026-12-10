import type { Question } from '../../../data/schema'
import { restWrongLabels, showsMissedLine, missedLineOf } from '../../logic/explanation'
import { grade } from '../../logic/grade'
import { findHighlights } from '../../logic/keywords'
import { CorrectReasons } from './CorrectReasons'
import { AmbiguousNote, DocLinks, NotesBox, PdfOriginal } from './ExtraInfo'
import { MismatchBox } from './MismatchBox'
import { QuestionTags } from './QuestionTags'
import { SolveGuide } from './SolveGuide'
import { MyWrongReasons, OtherWrongReasons } from './WrongReasons'

type ExplanationViewProps = {
  q: Question
  picked?: string[]
  showTags?: boolean
  /** 오답 이유·정답 이유를 보기 카드 아래에 이미 붙였으면 true: 여기서는 놓친 정답·참고·문서만 */
  reasonsInline?: boolean
}

/**
 * 해설. picked를 주면 내가 고른 오답의 이유를 맨 위에 강조한다.
 * 순서: (PDF 정답과 다름 안내) → 풀이 길잡이 → 내가 고른 오답이 틀린 이유 → 정답 이유 → 나머지 오답 이유 → 참고 → 공식 문서
 */
export const ExplanationView = ({ q, picked, showTags = true, reasonsInline = false }: ExplanationViewProps) => {
  const g = picked ? grade(q.answer, picked) : null
  const myWrong = g?.wrongPicks ?? []
  const rest = restWrongLabels(q, myWrong)
  const hl = findHighlights(q)
  const fullReasons = !reasonsInline
  return (
    <div className="prose-q space-y-4">
      {q.mismatch && <MismatchBox mismatch={q.mismatch} answer={q.answer} />}
      {q.ambiguous && <AmbiguousNote text={q.ambiguous} />}
      {q.explanation.gist && <SolveGuide gist={q.explanation.gist} steps={q.explanation.steps ?? []} answer={q.answer} marks={hl.stem} />}
      {fullReasons && g && myWrong.length > 0 && <MyWrongReasons q={q} hl={hl} g={g} />}
      {g && showsMissedLine({ g, reasonsInline }) && <p className="rounded-2xl bg-bad-soft p-4 font-semibold text-bad-ink">{missedLineOf(g)}</p>}
      {fullReasons && <CorrectReasons q={q} hl={hl} />}
      {fullReasons && rest.length > 0 && <OtherWrongReasons q={q} hl={hl} labels={rest} title={myWrong.length > 0 ? '나머지 오답' : '오답 이유'} />}
      {q.explanation.notes.length > 0 && <NotesBox notes={q.explanation.notes} />}
      {q.links.length > 0 && <DocLinks links={q.links} />}
      {q.pdfExplanation.length > 0 && <PdfOriginal lines={q.pdfExplanation} />}
      {showTags && <QuestionTags q={q} />}
    </div>
  )
}
