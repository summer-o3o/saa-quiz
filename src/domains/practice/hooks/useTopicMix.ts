import { useEffect, useState } from 'react'
import { TOPICS } from '../../../data/topics'
import { loadMix, saveMix, type MixState } from '../logic/topicPrefs'

/**
 * 유형별 풀기의 "섞어 풀기" 상태. 바뀔 때마다 sessionStorage에 저장.
 * usable: 지금 범위에서 문제가 있는 유형 키. chosen은 그중 고른 것(유형 순서대로).
 */
export const useTopicMix = (usable: readonly string[]) => {
  const [mix, setMix] = useState<MixState>(loadMix)
  useEffect(() => saveMix(mix), [mix])
  const chosen = mix.on ? TOPICS.map((t) => t.key).filter((k) => mix.keys.includes(k) && usable.includes(k)) : []
  const allPicked = usable.length > 0 && chosen.length === usable.length
  return {
    on: mix.on,
    chosen,
    allPicked,
    open: () => setMix({ on: true, keys: [] }),
    close: () => setMix({ on: false, keys: [] }),
    toggle: (key: string) => setMix((m) => ({ ...m, keys: m.keys.includes(key) ? m.keys.filter((k) => k !== key) : [...m.keys, key] })),
    toggleAll: () => setMix((m) => ({ ...m, keys: allPicked ? [] : [...usable] })),
  }
}
