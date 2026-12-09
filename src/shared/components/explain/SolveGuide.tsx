import { Marked } from '../question/Marked'

/** 풀이 길잡이: 문제가 원하는 것 한 줄 + 조건으로 보기를 거르는 순서 */
export const SolveGuide = ({ gist, steps, marks }: { gist: string; steps: readonly string[]; marks: readonly string[] }) => (
  <section className="rounded-2xl bg-primary-soft p-4" aria-label="이렇게 풀어요" data-solve-guide>
    <p className="text-sm font-bold text-primary">🧭 이렇게 풀어요</p>
    <p className="mt-1 font-semibold leading-relaxed">
      <Marked text={gist} marks={marks} />
    </p>
    <ol className="mt-2 list-decimal space-y-1 pl-5 leading-relaxed">
      {steps.map((s, i) => (
        <li key={i}>
          <Marked text={s} marks={marks} />
        </li>
      ))}
    </ol>
  </section>
)
