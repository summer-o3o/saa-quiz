import { describe, expect, it } from 'vitest'
import { dueWarnings, pacePlan, paceStatus } from './pace'

const min = (m: number) => m * 60000

describe('시간 배분', () => {
  it('130분 65문제: 문제당 2분, 1회독 100분 + 다시 보기 30분', () => {
    expect(pacePlan(130, 65)).toEqual({ perQuestionMin: 2, firstPassMin: 100, reviewMin: 30 })
  })
  it('페이스: 50분에 30문제 풀었으면 좋음(목표 32문제, 2문제 여유), 20문제면 서둘러요', () => {
    expect(paceStatus({ elapsedMs: min(50), answered: 30, totalMs: min(130), questions: 65 }).state).toBe('good')
    expect(paceStatus({ elapsedMs: min(50), answered: 20, totalMs: min(130), questions: 65 }).state).toBe('hurry')
    expect(paceStatus({ elapsedMs: min(50), answered: 20, totalMs: min(130), questions: 65 }).label).toBe('조금 서둘러요')
  })
  it('시작 직후는 판단하지 않음', () => {
    expect(paceStatus({ elapsedMs: min(1), answered: 0, totalMs: min(130), questions: 65 }).state).toBe('early')
  })
  it('남은 시간 경고는 30분·10분에 한 번씩', () => {
    expect(dueWarnings({ remainingMs: min(31), totalMs: min(130), warned: [] })).toEqual([])
    expect(dueWarnings({ remainingMs: min(30), totalMs: min(130), warned: [] })).toEqual([30])
    expect(dueWarnings({ remainingMs: min(29), totalMs: min(130), warned: [30] })).toEqual([])
    expect(dueWarnings({ remainingMs: min(9), totalMs: min(130), warned: [30] })).toEqual([10])
    // 새로 고침 뒤 이미 10분 아래면 30분 경고는 건너뛰지 않고 둘 다 남은 것만
    expect(dueWarnings({ remainingMs: min(9), totalMs: min(130), warned: [] })).toEqual([30, 10])
    // 시험 시간이 20분이면 30분 경고는 없음
    expect(dueWarnings({ remainingMs: min(9), totalMs: min(20), warned: [] })).toEqual([10])
  })
})
