import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { useBank } from '../../../data/bank'
import type { Question } from '../../../data/schema'
import { questionNumbers } from '../../../shared/logic/questionLabel'
import { ChoiceCard } from '../../../shared/components/question/ChoiceCard'
import { ExplanationView } from '../../../shared/components/explain/ExplanationView'
import { MemoField } from '../../../shared/components/question/MemoField'
import { QuestionBody } from '../../../shared/components/question/QuestionBody'
import { Empty } from '../../../shared/components/ui/Empty'
import { Page, PageHeader } from '../../../shared/components/ui/Page'
import { DetailActions } from './DetailActions'

/** 찾은 문제 하나 */
const DetailView = ({ q, back }: { q: Question; back: string }) => {
  const [show, setShow] = useState(false)
  return (
    <>
      <PageHeader title={questionNumbers(q)} back={back} />
      <Page>
        <div className="auto-cols">
          <div className="space-y-4">
            <QuestionBody q={q} />
            <div className="prose-q space-y-2.5">
              {q.choices.map((c) => (
                <ChoiceCard key={c.label} choice={c} multi={q.pick > 1} mark={show && q.answer.includes(c.label) ? 'answer' : 'none'} disabled />
              ))}
            </div>
            <DetailActions qid={q.id} show={show} onToggleShow={() => setShow(!show)} />
          </div>
          <div className="space-y-4">
            {show && (
              <div className="rounded-card bg-surface p-card">
                <ExplanationView q={q} />
              </div>
            )}
            <MemoField qid={q.id} />
          </div>
        </div>
      </Page>
    </>
  )
}

/** 문제 하나 보기 (검색·오답노트에서 열기): 정답·해설·메모·오답노트 넣기 */
export const QuestionDetail = () => {
  const { id } = useParams()
  const [params] = useSearchParams()
  const q = useBank((s) => (id ? s.byId.get(id) : undefined))
  const back = params.get('from') === 'review' ? '/review' : '/search'
  return q ? <DetailView q={q} back={back} /> : <Empty title="문제를 찾을 수 없어요" to="/search" cta="검색으로" />
}
