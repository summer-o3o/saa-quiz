import type { SolveStep } from '../../../data/schema'
import { Marked } from '../question/Marked'

type SolveGuideProps = {
  gist: string
  steps: readonly SolveStep[]
  answer: readonly string[]
  marks: readonly string[]
}

/** 풀이 길잡이: 문제가 원하는 것 한 줄 + 보기마다 한 줄(오답을 거르는 이유 → 정답) */
export const SolveGuide = ({ gist, steps, answer, marks }: SolveGuideProps) => (
  <section className="rounded-2xl bg-primary-soft p-4" aria-label="이렇게 풀어요" data-solve-guide>
    <p className="text-sm font-bold text-primary">🧭 이렇게 풀어요</p>
    <p className="mt-1 font-semibold leading-relaxed">
      <Marked text={gist} marks={marks} />
    </p>
    <ul className="mt-2 space-y-1.5 leading-relaxed">
      {steps.map((s) => (
        <li key={s.label} className="flex gap-2" data-solve-step={s.label}>
          <StepChip label={s.label} isAnswer={answer.includes(s.label)} />
          <span>
            <Marked text={s.text} marks={marks} />
          </span>
        </li>
      ))}
    </ul>
  </section>
)

/** 보기 라벨 동그라미: 정답은 초록 ✓, 오답은 회색 */
const StepChip = ({ label, isAnswer }: { label: string; isAnswer: boolean }) => {
  if (isAnswer) {
    return <span className="mt-0.5 flex h-6 shrink-0 items-center rounded-full bg-ok px-2 text-xs font-bold text-white">✓ {label}</span>
  }
  return <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/10 text-xs font-bold opacity-70 dark:bg-white/10">{label}</span>
}
