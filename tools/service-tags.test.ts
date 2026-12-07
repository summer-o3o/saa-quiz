import { describe, expect, it } from 'vitest'
import { ALIASES, tagConflicts, tagKey } from './service-tags.ts'

describe('서비스 태그 표기', () => {
  it('Amazon/AWS 접두어·띄어쓰기만 다른 이름은 같은 서비스로 본다', () => {
    expect(tagKey('Lambda')).toBe(tagKey('AWS Lambda'))
    expect(tagKey('Route 53')).toBe(tagKey('Amazon Route 53'))
    expect(tagConflicts(['AWS Lambda', 'Lambda', 'Amazon S3'])).toEqual([['AWS Lambda', 'Lambda']])
  })
  it('뜻이 같은 다른 이름(ALB 등)도 묶는다', () => {
    expect(tagConflicts(['ALB', 'Application Load Balancer'])).toEqual([['ALB', 'Application Load Balancer']])
    expect(ALIASES.ALB).toBe('Application Load Balancer')
  })
  it('다른 서비스는 묶지 않는다', () => {
    expect(tagConflicts(['Amazon SQS', 'Amazon SQS FIFO', 'Amazon SNS'])).toEqual([])
  })
})
