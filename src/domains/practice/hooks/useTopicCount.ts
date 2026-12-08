import { useEffect, useState } from 'react'
import { loadCount, saveCount } from '../logic/topicPrefs'

/** 지난번 고른 "몇 문제 풀까요?" 수 (0 = 전체). 바뀔 때마다 localStorage에 저장 */
export const useTopicCount = () => {
  const [count, setCount] = useState<number>(loadCount)
  useEffect(() => saveCount(count), [count])
  /** 고른 수를 기억 (전체를 고르면 0) */
  const remember = (n: number, total: number) => setCount(n >= total ? 0 : n)
  return { count, remember }
}
