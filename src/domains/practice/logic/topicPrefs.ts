import { topicByKey } from '../../../data/topics'

/**
 * 유형별 풀기 화면 기억값.
 * - 섞어 풀기 상태: 탭을 닫기 전까지 (sessionStorage). 풀고 돌아와도 그대로
 * - 한 번에 풀 문제 수: 껐다 켜도 (localStorage). 0 = 전체
 * 저장소를 못 쓰면(사생활 보호 모드 등) 기본값으로 동작한다.
 */
export type MixState = { on: boolean; keys: string[] }

const MIX_KEY = 'saa-quiz:topic-mix'
const COUNT_KEY = 'saa-quiz:topic-count'
const MIX_OFF: MixState = { on: false, keys: [] }

const isTopicKey = (k: unknown): k is string => typeof k === 'string' && !!topicByKey(k)

export const loadMix = (): MixState => {
  try {
    const v = JSON.parse(sessionStorage.getItem(MIX_KEY) ?? 'null')
    const keys = Array.isArray(v?.keys) ? (v.keys as unknown[]).filter(isTopicKey) : []
    return { on: v?.on === true, keys }
  } catch {
    return MIX_OFF
  }
}

export const saveMix = (mix: MixState): void => {
  try {
    sessionStorage.setItem(MIX_KEY, JSON.stringify(mix))
  } catch {
    /* 저장 못 해도 동작은 그대로 */
  }
}

export const loadCount = (): number => {
  try {
    const v = Number(localStorage.getItem(COUNT_KEY))
    return Number.isInteger(v) && v > 0 ? v : 0
  } catch {
    return 0
  }
}

export const saveCount = (count: number): void => {
  try {
    localStorage.setItem(COUNT_KEY, String(count))
  } catch {
    /* 저장 못 해도 동작은 그대로 */
  }
}
