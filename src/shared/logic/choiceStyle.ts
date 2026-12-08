import type { ChoiceMark } from './grade.ts'

/** 보기 카드 상태(mark)별 모양. 컴포넌트는 이 표만 읽어 그린다. */

export const CARD_STYLE: Record<ChoiceMark, string> = {
  none: 'bg-surface hover:bg-surface-2',
  selected: 'bg-primary-soft ring-[3px] ring-primary',
  correct: 'bg-ok-soft ring-[3px] ring-ok',
  wrong: 'bg-bad-soft ring-[3px] ring-bad',
  answer: 'bg-bg ring-[3px] ring-ok',
  missed: 'bg-bg !border-dashed !border-ok',
}

export const BUBBLE_STYLE: Record<ChoiceMark, string> = {
  none: 'bg-bg text-ink-2',
  selected: 'bg-primary text-on-primary',
  correct: 'bg-ok text-white',
  wrong: 'bg-bad text-white',
  answer: 'bg-ok-soft text-ok-ink',
  missed: 'bg-ok-soft text-ok-ink',
}

/** 색만으로 구분하지 않도록 상태마다 글자도 붙인다 */
const LABEL: Partial<Record<ChoiceMark, string>> = {
  correct: '정답',
  wrong: '내 선택 · 오답',
  answer: '정답',
  missed: '놓친 정답',
}
const LABEL_MULTI: Partial<Record<ChoiceMark, string>> = {
  correct: '맞힘',
  wrong: '잘못 고름',
  answer: '정답',
  missed: '놓친 정답',
}

export const markLabel = (mark: ChoiceMark, multi?: boolean): string | undefined => (multi ? LABEL_MULTI : LABEL)[mark]

/** fun=true면 맞았을 때 통통, 틀렸을 때 흔들림, 정답 보기 반짝임 */
const ANIM: Partial<Record<ChoiceMark, string>> = {
  correct: 'animate-pop',
  wrong: 'animate-shake',
  answer: 'animate-glow',
  missed: 'animate-glow',
}
export const markAnimation = (mark: ChoiceMark, fun?: boolean): string => (fun ? (ANIM[mark] ?? '') : '')

export const isCheckMark = (mark: ChoiceMark): boolean => mark === 'correct' || mark === 'answer' || mark === 'missed'

export const isPressed = (mark: ChoiceMark): boolean => mark === 'selected' || mark === 'correct' || mark === 'wrong'
