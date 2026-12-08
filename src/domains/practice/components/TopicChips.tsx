import type { Topic } from '../../../data/topics'

const CHIP = 'rounded-full bg-primary-soft px-3 py-1'

/** 문제 위: 지금 푸는 유형 이름들 (+ 새 기출만) */
export const TopicChips = ({ topics, onlyNew }: { topics: readonly Topic[]; onlyNew: boolean }) => (
  <p className="prose-q mb-3 flex flex-wrap items-center gap-1.5 text-sm font-bold text-primary">
    {topics.map((t) => (
      <span key={t.key} className={CHIP}>
        {t.name}
      </span>
    ))}
    {onlyNew && <span className={CHIP}>새 기출만</span>}
  </p>
)
