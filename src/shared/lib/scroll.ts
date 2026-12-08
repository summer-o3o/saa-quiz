/** 좁은 화면: 결과 시트 위로 내가 고른 보기와 정답 보기가 보이게 스크롤 (다음 그림 때) */
export const scrollToGradedChoice = (): void => {
  requestAnimationFrame(() => {
    document.querySelector('[data-mark="wrong"], [data-mark="correct"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })
}

export const scrollToTop = (): void => window.scrollTo({ top: 0 })
