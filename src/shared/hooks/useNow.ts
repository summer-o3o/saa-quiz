import { useState } from 'react'

/** 화면을 처음 그릴 때의 시각 (렌더 중에 Date를 직접 부르지 않으려고) */
export const useNow = (): number => {
  const [now] = useState(() => Date.now())
  return now
}
