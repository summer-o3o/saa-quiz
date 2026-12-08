import { useState } from 'react'
import type { Question } from '../../../data/schema'
import { feedback } from '../../../shared/lib/feedback'
import { ENCOURAGE, GOAL_DONE, GRADUATE, nextPhrase, pickPhrase, PRAISE } from '../../../shared/logic/phrases'
import { questionNumbers } from '../../../shared/logic/questionLabel'
import { feedbackKindOf, noteMessageOf, type CheckResult } from '../logic/quizSummary'

type Celebrate = { kind: 'goal' | 'graduate'; title: string; sub?: string }
type Fx = { sound: boolean; vibration: boolean }

/**
 * 확인한 뒤의 반응: 칭찬·격려 문구, XP 떠오름, 콤보 반짝, 색종이, 효과음·진동, 졸업·목표 달성 축하 창.
 * show()는 소리·진동을 낸다(부수 효과).
 */
export const useAnswerFeedback = () => {
  const [phrase, setPhrase] = useState('')
  const [noteMsg, setNoteMsg] = useState<string | undefined>()
  const [burst, setBurst] = useState(false)
  const [confetti, setConfetti] = useState(0)
  const [xpFloat, setXpFloat] = useState({ amount: 0, k: 0 })
  const [celebrate, setCelebrate] = useState<Celebrate | null>(null)

  const show = ({ result, q, dailyGoal, fx, now }: { result: CheckResult; q: Question; dailyGoal: number; fx: Fx; now: number }) => {
    setBurst(result.milestone)
    setPhrase(result.correct ? nextPhrase(PRAISE, 'praise') : nextPhrase(ENCOURAGE, 'encourage'))
    setNoteMsg(noteMessageOf(result))
    if (result.events.xp > 0) setXpFloat({ amount: result.events.xp, k: now })
    feedback(feedbackKindOf(result), fx)
    if (result.milestone) setConfetti(now)
    if (result.events.graduated) {
      setConfetti(now)
      feedback('graduate', fx)
      setCelebrate({ kind: 'graduate', title: pickPhrase(GRADUATE), sub: `${questionNumbers(q)} · 2번 연속 정답 · +20 XP` })
    } else if (result.events.goalReached) {
      setConfetti(now)
      feedback('goal', fx)
      setCelebrate({ kind: 'goal', title: pickPhrase(GOAL_DONE), sub: `오늘 ${dailyGoal}문제 달성 · +50 XP` })
    }
  }
  /** 다음 문제로 갈 때 */
  const reset = () => {
    setBurst(false)
    setNoteMsg(undefined)
  }
  return { phrase, noteMsg, setNoteMsg, burst, confetti, xpFloat, celebrate, closeCelebrate: () => setCelebrate(null), show, reset }
}
