import { describe, expect, it } from 'vitest'
import { findTerms, processGlosses, type Variant } from './gloss.ts'

const vs: Variant[] = [
  { text: 'S3 Transfer Acceleration', canon: 'S3 Transfer Acceleration', gloss: '먼 곳에서 S3로 빨리 올리는 기능' },
  { text: 'Amazon S3', canon: 'S3', gloss: '파일 저장소' },
  { text: 'Lambda', canon: 'Lambda', gloss: '서버 없이 코드 실행' },
  { text: 'SSE-S3', canon: 'SSE-S3', gloss: 'S3가 키 관리하는 기본 암호화' },
  { text: 'S3', canon: 'S3', gloss: '파일 저장소' },
].sort((a, b) => b.text.length - a.text.length)
const none = { stem: [], choices: {} }

describe('findTerms', () => {
  it('긴 이름을 먼저 잡고, 괄호 안과 다른 단어 속(SSE-S3의 S3)은 건너뛴다', () => {
    const hits = findTerms('S3 Transfer Acceleration과 SSE-S3, Lambda(S3 호출)', vs)
    expect(hits.map((h) => h.v.text)).toEqual(['S3 Transfer Acceleration', 'SSE-S3', 'Lambda'])
  })
})

describe('processGlosses', () => {
  it('굵은 묶음 용어는 뜻을 + 로 잇고, 두 번째 등장은 건너뛴다', () => {
    const r = processGlosses({ answer: ['A'], correct: ['**S3 + Lambda**: 올리면 실행돼요.', 'Lambda가 처리해요.'], wrong: {} }, none, vs, true)
    expect(r.correct[0]).toBe('**S3 + Lambda**(파일 저장소 + 서버 없이 코드 실행): 올리면 실행돼요.')
    expect(r.correct[1]).toBe('Lambda가 처리해요.')
  })
  it('본문 첫 등장 뒤에 넣고, 따옴표·형광펜 키워드는 깨지 않고 뒤에 붙인다', () => {
    const marks = { stem: ['S3 버킷에 저장'], choices: {} }
    const r = processGlosses({ answer: ['B'], correct: ['**x**(뜻): 됨', '끝'], wrong: { A: "**y**(뜻): 'Lambda 함수'가 S3 버킷에 저장해요." } }, marks, vs, true)
    expect(r.wrong.A).toBe("**y**(뜻): 'Lambda 함수'(서버 없이 코드 실행)가 S3 버킷에 저장(파일 저장소)해요.")
  })
  it('보기 순서대로 읽어 먼저 나온 오답 해설에서 풀면 정답 해설에선 생략', () => {
    const lines = { answer: ['B'], correct: ['**Lambda**(서버 없이 코드 실행): 됨', 'S3에 저장해요.'], wrong: { A: '**S3**(파일 저장소): 안 됨' } }
    expect(processGlosses(lines, none, vs, false).missing).toEqual([])
  })
  it('빠진 곳을 보고한다', () => {
    const r = processGlosses({ answer: ['A'], correct: ['**Lambda**: 됨', 'S3에 저장해요.'], wrong: {} }, none, vs, false)
    expect(r.missing).toEqual(["정답 1줄 'Lambda'", "정답 2줄 'S3'"])
  })
  it('굵은 용어가 용어집 그대로면 뜻풀이를 용어집 값으로 맞춘다', () => {
    const r = processGlosses({ answer: ['A'], correct: ['**Lambda**(함수): 됨', '끝'], wrong: {} }, none, vs, true)
    expect(r.correct[0]).toBe('**Lambda**(서버 없이 코드 실행): 됨')
    expect(r.unified).toBe(1)
  })
})
