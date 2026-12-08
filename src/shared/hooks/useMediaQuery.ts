import { useEffect, useState } from 'react'

export const useMediaQuery = (query: string): boolean => {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
};

/** 2단 화면인지 (문제 옆에 해설·번호표를 같이 보여 줄 만큼 넓은지). .auto-cols 의 최소 폭 34rem × 2 + 여백 */
export const useWide = (): boolean => {
  return useMediaQuery('(min-width: 72rem)')
};
