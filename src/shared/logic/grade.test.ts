import { describe, expect, it } from 'vitest'
import { grade, markFor, togglePick } from './grade'

describe('채점', () => {
  it('정답 하나: 맞음/틀림', () => {
    expect(grade(['B'], ['B']).correct).toBe(true)
    const g = grade(['B'], ['A'])
    expect(g.correct).toBe(false)
    expect(g.wrongPicks).toEqual(['A'])
    expect(g.missed).toEqual(['B'])
  })
  it('정답 여러 개: 순서와 상관없이 전부 맞혀야 정답', () => {
    expect(grade(['A', 'C'], ['C', 'A']).correct).toBe(true)
    expect(grade(['A', 'C', 'E'], ['E', 'A', 'C']).correct).toBe(true)
  })
  it('정답 여러 개: 일부만 맞히면 틀림 + 맞힌 것·놓친 것·잘못 고른 것 구분', () => {
    const g = grade(['A', 'C'], ['A', 'D'])
    expect(g.correct).toBe(false)
    expect(g.hits).toEqual(['A'])
    expect(g.missed).toEqual(['C'])
    expect(g.wrongPicks).toEqual(['D'])
  })
  it('아무것도 안 고르면 틀림', () => {
    expect(grade(['A'], []).correct).toBe(false)
  })
})

describe('보기 표시 상태', () => {
  it('확인 전에는 선택됨만', () => {
    expect(markFor({ label: 'A', answer: ['B'], picked: ['A'], checked: false })).toBe('selected')
    expect(markFor({ label: 'B', answer: ['B'], picked: ['A'], checked: false })).toBe('none')
  })
  it('맞았을 때: 고른 보기 correct', () => {
    expect(markFor({ label: 'B', answer: ['B'], picked: ['B'], checked: true })).toBe('correct')
  })
  it('틀렸을 때: 내 답 wrong + 진짜 정답 answer (동시에)', () => {
    expect(markFor({ label: 'A', answer: ['B'], picked: ['A'], checked: true })).toBe('wrong')
    expect(markFor({ label: 'B', answer: ['B'], picked: ['A'], checked: true })).toBe('answer')
    expect(markFor({ label: 'C', answer: ['B'], picked: ['A'], checked: true })).toBe('none')
  })
  it('정답 2개 중 1개만 맞힘: correct / missed / wrong', () => {
    const ans = ['A', 'C']
    const picked = ['A', 'D']
    expect(markFor({ label: 'A', answer: ans, picked: picked, checked: true })).toBe('correct')
    expect(markFor({ label: 'C', answer: ans, picked: picked, checked: true })).toBe('missed')
    expect(markFor({ label: 'D', answer: ans, picked: picked, checked: true })).toBe('wrong')
    expect(markFor({ label: 'B', answer: ans, picked: picked, checked: true })).toBe('none')
  })
})

describe('보기 고르기', () => {
  it('정답 1개: 다른 걸 누르면 바꿔 고름', () => {
    expect(togglePick({ picked: ['A'], label: 'B', pick: 1 })).toEqual(['B'])
    expect(togglePick({ picked: ['A'], label: 'A', pick: 1 })).toEqual([])
  })
  it('정답 2개: 2개까지만 고를 수 있음', () => {
    let p = togglePick({ picked: [], label: 'C', pick: 2 })
    p = togglePick({ picked: p, label: 'A', pick: 2 })
    expect(p).toEqual(['A', 'C'])
    expect(togglePick({ picked: p, label: 'D', pick: 2 })).toEqual(['A', 'C'])
    expect(togglePick({ picked: p, label: 'A', pick: 2 })).toEqual(['C'])
  })
})
