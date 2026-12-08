import type { Theme } from '../../store/progress'

const DARK_BG = '#101216'
const LIGHT_BG = '#ffffff'

/** 다크 모드인지: 직접 고른 값, 아니면 기기 설정 */
export const isDarkTheme = (theme: Theme, systemDark: boolean): boolean => theme === 'dark' || (theme === 'system' && systemDark)

/** html에 dark 클래스, 주소창 색 맞추기 */
export const applyTheme = (dark: boolean): void => {
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? DARK_BG : LIGHT_BG)
}
