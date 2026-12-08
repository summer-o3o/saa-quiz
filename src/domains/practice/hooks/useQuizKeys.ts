import { useEffect } from 'react'
import { choiceIndexOfKey, isTypingTarget } from '../logic/quizSummary'

/** 키보드: 1~8 / A~H 고르기, Enter 확인·계속. enabled가 false면(창이 떠 있을 때) 무시 */
export const useQuizKeys = ({ enabled, checked, choiceCount, onPick, onCheck, onContinue }: { enabled: boolean; checked: boolean; choiceCount: number; onPick: (i: number) => void; onCheck: () => void; onContinue: () => void }) => {
  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      if (e.key === 'Enter') {
        e.preventDefault()
        if (checked) onContinue()
        else onCheck()
        return
      }
      const i = choiceIndexOfKey(e.key)
      if (!checked && i >= 0 && i < choiceCount) onPick(i)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled, checked, choiceCount, onPick, onCheck, onContinue])
}
