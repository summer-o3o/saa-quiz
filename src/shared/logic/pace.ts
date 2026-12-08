/**
 * 실전 모드 시간 배분.
 * - 기본 130분 ÷ 65문제 = 문제당 약 2분
 * - 목표: 마지막 30분은 깃발 문제 다시 보기용으로 남기고, 그 전(130분이면 100분)에 1회독 끝
 */
export const EXAM_MINUTES_DEFAULT = 130
/** 설정에서 고를 수 있는 시간: 130분(한국어 시험) / 160분(영어 시험 연습용, ESL +30분) */
export const EXAM_MINUTE_OPTIONS = [130, 160] as const
export const REVIEW_BUFFER_MIN = 30
export const WARN_AT_MIN = [30, 10] as const

export interface PacePlan {
  /** 문제당 시간(분, 소수 첫째 자리) */
  perQuestionMin: number
  /** 1회독 목표 시간(분) */
  firstPassMin: number
  reviewMin: number
}

export const pacePlan = (totalMin: number, questions: number): PacePlan => {
  const reviewMin = totalMin > REVIEW_BUFFER_MIN * 2 ? REVIEW_BUFFER_MIN : Math.round(totalMin / 4)
  const firstPassMin = totalMin - reviewMin
  return { perQuestionMin: Math.round((totalMin / Math.max(1, questions)) * 10) / 10, firstPassMin, reviewMin }
}

export type PaceState = 'good' | 'hurry' | 'early'

/**
 * 지금 푼 문제 수에 비해 시간이 빠른지 느린지.
 * 1회독 목표 속도(firstPass ÷ 문제 수)로 지금까지 풀었어야 할 문제 수와 비교한다 (2문제까지는 여유).
 */
export const paceStatus = ({ elapsedMs, answered, totalMs, questions }: { elapsedMs: number; answered: number; totalMs: number; questions: number }): { state: PaceState; label: string; expected: number } => {
  const plan = pacePlan(totalMs / 60000, questions)
  const perQMs = (plan.firstPassMin * 60000) / Math.max(1, questions)
  const expected = Math.min(questions, Math.floor(elapsedMs / perQMs))
  if (elapsedMs < 3 * 60000 && answered < 2) return { state: 'early', label: '문제당 약 2분 페이스로', expected }
  if (answered >= expected - 2) return { state: 'good', label: '페이스 좋아요', expected }
  return { state: 'hurry', label: '조금 서둘러요', expected }
};

/** 이번 틱에 새로 넘은 경고 시점(분). 이미 알린 시점은 빼고, 시험 시간이 그보다 짧으면 알리지 않는다. */
export const dueWarnings = ({ remainingMs, totalMs, warned }: { remainingMs: number; totalMs: number; warned: readonly number[] }): number[] => {
  return WARN_AT_MIN.filter((m) => totalMs > m * 60000 && remainingMs <= m * 60000 && !warned.includes(m))
}

/** 페이스 앞 기호 */
export const paceIconOf = (state: PaceState): string => {
  if (state === 'hurry') return '⏱ '
  if (state === 'good') return '✓ '
  return ''
}

/** 남은 시간 경고 문구 (10분이면 답 채우기, 30분이면 깃발 다시 보기) */
export const warningMessageOf = (minutes: number): string => {
  const tip = minutes === 10 ? '안 푼 문제부터 답을 채워 두세요.' : '깃발 표시한 문제를 다시 볼 시간이에요.'
  return `남은 시간 ${minutes}분이에요. ${tip}`
}
