import type { Question } from '../../../data/schema'
import { ExplanationView } from '../../../shared/components/explain/ExplanationView'
import { QuestionTags } from '../../../shared/components/explain/QuestionTags'
import { MemoField } from '../../../shared/components/question/MemoField'

/** 넓은 화면 오른쪽: 확인 전엔 안내·태그, 확인 뒤엔 해설 + 메모 */
export const QuizAside = ({ q, title, checked, picked }: { q: Question; title: string; checked: boolean; picked: string[] }) => (
  <aside className="sticky top-20 min-w-0 space-y-4" aria-label="해설과 정보">
    {checked ? (
      <div className="rounded-card bg-surface p-card">
        <ExplanationView q={q} picked={picked} reasonsInline />
      </div>
    ) : (
      <div className="space-y-4 rounded-card bg-surface p-card text-sm text-ink-2">
        <p className="font-bold text-ink">{title}</p>
        <QuestionTags q={q} />
        <p>보기를 고르고 확인을 누르면 여기에 정답과 해설이 나와요. 키보드: 1~{q.choices.length} 고르기, Enter 확인</p>
      </div>
    )}
    <MemoField qid={q.id} />
  </aside>
)

/** 좁은 화면: 보기 아래 해설 + 메모 (확인 뒤에만) */
export const QuizBelow = ({ q, picked }: { q: Question; picked: string[] }) => (
  <div className="prose-q mt-6 space-y-4">
    <section className="rounded-card bg-surface p-card" aria-label="해설">
      <ExplanationView q={q} picked={picked} reasonsInline />
    </section>
    <MemoField qid={q.id} />
  </div>
)
