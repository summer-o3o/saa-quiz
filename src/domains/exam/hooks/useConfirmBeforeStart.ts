import { useState } from 'react'

/**
 * 이미 진행 중인 것이 있으면 바로 시작하지 않고 확인을 받는다.
 * start(fn): 진행 중이 없으면 fn 바로 실행, 있으면 확인 창을 띄울 상태로.
 */
export const useConfirmBeforeStart = (busy: boolean) => {
  const [pending, setPending] = useState<null | (() => void)>(null)
  const start = (fn: () => void) => (busy ? setPending(() => fn) : fn())
  const cancel = () => setPending(null)
  const confirm = () => {
    const fn = pending
    setPending(null)
    fn?.()
  }
  return { asking: !!pending, start, cancel, confirm }
}
