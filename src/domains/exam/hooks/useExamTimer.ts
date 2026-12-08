import { useEffect, useRef } from 'react'
import { MAX_TICK_MS, tick, TICK_MS } from '../logic/examSession'
import { useProgress } from '../../../store/progress'

/**
 * 실전 타이머: 1초마다 남은 시간을 저장 (화면이 안 보일 땐 멈춤, 앱이 닫혀 있던 시간은 빼지 않음 = 이어 풀기).
 * 새 경고 시점을 넘으면 onDue(분들), 시간이 다 되면 onTimeUp.
 */
export const useExamTimer = ({ sessionKey, onDue, onTimeUp }: { sessionKey: string | undefined; onDue: (minutes: number[]) => void; onTimeUp: () => void }) => {
  const patch = useProgress((s) => s.patchActiveExam)
  // 콜백이 바뀌어도 타이머를 다시 만들지 않게
  const handlers = useRef({ onDue, onTimeUp })
  useEffect(() => {
    handlers.current = { onDue, onTimeUp }
  })
  useEffect(() => {
    if (!sessionKey) return
    let last = Date.now()
    const t = setInterval(() => {
      const now = Date.now()
      const delta = Math.min(now - last, MAX_TICK_MS)
      last = now
      if (document.visibilityState !== 'visible') return
      const cur = useProgress.getState().activeExam
      if (!cur) return
      const next = tick(cur, delta)
      patch(next.patch)
      if (next.due.length) handlers.current.onDue(next.due)
      if (next.patch.remainingMs === 0) handlers.current.onTimeUp()
    }, TICK_MS)
    return () => clearInterval(t)
  }, [sessionKey, patch])
}
