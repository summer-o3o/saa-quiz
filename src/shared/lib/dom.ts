const FALLBACK_HEADER_PX = 64

/** 이 요소를 덮는 머리 높이: 이전 문제 보기 창 안이면 그 창의 머리, 아니면 화면 머리 */
export const headerHeightFor = (el: HTMLElement): number => {
  const header = el.closest('[data-peek]')?.querySelector('header') ?? document.querySelector('header')
  return header?.getBoundingClientRect().height ?? FALLBACK_HEADER_PX
}
