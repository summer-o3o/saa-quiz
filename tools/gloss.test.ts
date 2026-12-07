import { describe, expect, it } from 'vitest'
import { findTerms, isAutoGloss, makeBook, pickGloss, processGlosses } from './gloss.ts'

const book = makeBook({
  terms: {
    'S3 Transfer Acceleration': { gloss: '먼 곳에서 S3로 빨리 올리는 기능' },
    S3: { gloss: '파일 저장소', aliases: ['Amazon S3'] },
    Lambda: { gloss: '서버 없이 코드 실행' },
    'SSE-S3': { gloss: 'S3가 키 관리하는 기본 암호화' },
    EC2: { gloss: 'AWS의 가상 서버' },
    '다중 AZ': {
      gloss: '여러 AZ에 나눠 두기',
      contexts: [
        { any: ['FSx'], gloss: '다른 AZ에 대기 파일 서버', tier: 0 },
        { any: ['RDS', 'DB'], gloss: '다른 AZ에 대기 DB' },
        { any: ['EC2', 'Auto Scaling'], gloss: '여러 AZ에 서버를 나눠 두기' },
      ],
    },
  },
  oldGlosses: ['다른 AZ에 대기 DB 두기'],
})
const run = (correct: string[], wrong: Record<string, string> = {}, answer = ['A'], ctx = '') => processGlosses({ answer, correct, wrong }, book, ctx)

describe('findTerms', () => {
  it('긴 이름을 먼저 잡고, 괄호 안과 다른 단어 속(SSE-S3의 S3)은 건너뛴다', () => {
    const hits = findTerms('S3 Transfer Acceleration과 SSE-S3, Lambda(S3 호출)', book.variants)
    expect(hits.map((h) => h.v.text)).toEqual(['S3 Transfer Acceleration', 'SSE-S3', 'Lambda'])
  })
})

describe('isAutoGloss', () => {
  it('용어집 뜻과 그 조합만 자동으로 본다', () => {
    expect(isAutoGloss('파일 저장소 + 서버 없이 코드 실행', book.known)).toBe(true)
    expect(isAutoGloss('S3: 파일 저장소 / Lambda: 서버 없이 코드 실행', book.known)).toBe(true)
    expect(isAutoGloss('다른 AZ에 대기 DB 두기', book.known)).toBe(true)
    expect(isAutoGloss('DynamoDB 읽기 캐시', book.known)).toBe(false)
  })
})

describe('pickGloss', () => {
  it('tier 0 문맥이 먼저, 같은 단계에선 먼저 나온 낱말', () => {
    const e = book.variants.find((v) => v.text === '다중 AZ')!.entry
    expect(pickGloss(e, ['EC2가 함께 써요', 'FSx 문제'])).toBe('다른 AZ에 대기 파일 서버')
    expect(pickGloss(e, ['RDS와 EC2'])).toBe('다른 AZ에 대기 DB')
    expect(pickGloss(e, ['EC2와 DB'])).toBe('여러 AZ에 서버를 나눠 두기')
    expect(pickGloss(e, ['아무 말'])).toBe('여러 AZ에 나눠 두기')
  })
})

describe('processGlosses', () => {
  it('굵은 묶음 용어는 뜻을 + 로 잇고, 두 번째 등장은 건너뛴다', () => {
    const r = run(['**S3 + Lambda**: 올리면 실행돼요.', 'Lambda가 처리해요.'])
    expect(r.correct).toEqual(['**S3 + Lambda**(파일 저장소 + 서버 없이 코드 실행): 올리면 실행돼요.', 'Lambda가 처리해요.'])
  })
  it('덩어리가 용어 그 자체가 아니면 "용어: 뜻"으로 어느 말의 뜻인지 밝힌다', () => {
    expect(run(['**Lambda 동시성 줄이기**: 됨', '끝']).correct[0]).toBe('**Lambda 동시성 줄이기**(Lambda: 서버 없이 코드 실행): 됨')
  })
  it('본문은 용어 바로 뒤에, 따옴표 인용은 깨지 않고 뒤에 붙인다', () => {
    const r = run(['**x**(뜻): 됨', '끝'], { A: "**y**(뜻): 'Lambda 함수'가 EC2 인스턴스에 저장해요." }, ['B'])
    expect(r.wrong.A).toBe("**y**(뜻): 'Lambda 함수'(Lambda: 서버 없이 코드 실행)가 EC2(AWS의 가상 서버) 인스턴스에 저장해요.")
  })
  it('엉뚱한 곳에 붙은 자동 뜻풀이와 문맥에 안 맞는 뜻을 다시 만든다', () => {
    const r = run(['**FSx 파일 서버**(사람이 쓴 뜻): 됨', '하나의 EC2 인스턴스에 편중(AWS의 가상 서버)됐어요. 다중 AZ(다른 AZ에 대기 DB 두기)로 둬요.'])
    expect(r.correct[1]).toBe('하나의 EC2(AWS의 가상 서버) 인스턴스에 편중됐어요. 다중 AZ(다른 AZ에 대기 파일 서버)로 둬요.')
  })
  it('사람이 쓴 뜻풀이는 남기고 빠진 용어만 덧붙인다', () => {
    expect(run(['**EC2 Docker 클러스터**(직접 꾸린 컨테이너 묶음): 됨', '끝']).correct[0]).toBe('**EC2 Docker 클러스터**(직접 꾸린 컨테이너 묶음 / EC2: AWS의 가상 서버): 됨')
  })
  it('보기 순서대로 읽어 먼저 나온 오답 해설에서 풀면 정답 해설에선 생략하고, 다시 돌려도 그대로', () => {
    const lines = { answer: ['B'], correct: ['**Lambda**(서버 없이 코드 실행): 됨', 'S3에 저장해요.'], wrong: { A: '**S3**(파일 저장소): 안 됨' } }
    const r = processGlosses(lines, book)
    expect(r.changed).toEqual([])
  })
  it('굵은 용어가 용어집 용어 그대로면 뜻풀이를 용어집 값으로 맞춘다', () => {
    expect(run(['**Lambda**(함수): 됨', '끝']).correct[0]).toBe('**Lambda**(서버 없이 코드 실행): 됨')
  })
})
