import { useEffect } from 'react'
import { applyTheme, isDarkTheme } from '../../../shared/lib/theme'
import { useProgress } from '../../../store/progress'

/** 설정의 화면 모드를 적용 (기기 설정이면 바뀔 때마다 따라감) */
export const useTheme = () => {
  const theme = useProgress((s) => s.settings.theme)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => applyTheme(isDarkTheme(theme, mq.matches))
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}
