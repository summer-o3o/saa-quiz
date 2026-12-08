import { EXAM_MINUTE_OPTIONS, EXAM_MINUTES_DEFAULT } from '../../../shared/logic/pace.ts'
import type { Theme } from '../../../store/progress.ts'

/** 실전 시간 선택지 글자 */
export const examMinuteOptions = (): { value: number; label: string }[] =>
  EXAM_MINUTE_OPTIONS.map((m) => ({ value: m, label: m === EXAM_MINUTES_DEFAULT ? `${m}분 (기본)` : `${m}분 (영어 시험용)` }))

export const THEME_OPTIONS: readonly { value: Theme; label: string }[] = [
  { value: 'system', label: '기기 설정' },
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
]
