import type { Question } from './schema.ts'

/**
 * 유형별 풀기의 문제 유형. 순서는 새 기출(기출2) 분류 순서로 고정한다.
 * - 새 기출 문제: 원래 분류(source, 예: "기출2 컴퓨팅 - 2 문제 3")를 그대로 쓴다 → 유형 하나
 * - 첫 PDF 문제: 강의 섹션(sections)으로 정한다 (여러 섹션이면 여러 유형) + 비용 관련 서비스가 있으면 비용 관리에도
 */
export interface Topic {
  key: string
  name: string
  /** 카드에 보일 대표 서비스 */
  desc: string
  /** 첫 PDF 문제를 넣을 강의 섹션 */
  sections: number[]
  /** 새 기출 분류 이름 ("기출2 ○○ 문제 N"의 ○○) */
  source: string
}

export const TOPICS: Topic[] = [
  { key: 's3', name: 'S3', desc: '스토리지 클래스 · 수명 주기 · 버킷 정책 · 복제', sections: [12, 13, 14], source: 'AWS S3' },
  { key: 'storage', name: '스토리지', desc: 'EBS · EFS · FSx · 인스턴스 스토어', sections: [7, 16], source: '스토리지' },
  { key: 'transfer', name: '데이터 전송', desc: 'DataSync · Snow · Storage Gateway · DMS · 마이그레이션', sections: [28], source: '데이터 전송' },
  { key: 'database', name: '데이터베이스', desc: 'RDS · Aurora · DynamoDB · ElastiCache', sections: [9, 21], source: '데이터베이스' },
  { key: 'compute1', name: '컴퓨팅 1 · EC2와 확장', desc: 'EC2 · Auto Scaling · 로드 밸런서 · 배치 그룹', sections: [5, 6, 8, 11], source: '컴퓨팅 - 1' },
  { key: 'compute2', name: '컴퓨팅 2 · 서버리스와 컨테이너', desc: 'Lambda · API Gateway · ECS · EKS · Fargate', sections: [18, 19, 20], source: '컴퓨팅 - 2' },
  { key: 'compute3', name: '컴퓨팅 3 · 메시징과 자동화', desc: 'SQS · SNS · Kinesis · CloudFormation · 기타 아키텍처', sections: [1, 2, 3, 17, 29, 30, 31, 32, 33], source: '컴퓨팅 - 3' },
  { key: 'network', name: '네트워크', desc: 'VPC · Route 53 · CloudFront · Direct Connect', sections: [10, 15, 27], source: '네트워크' },
  { key: 'analytics', name: '데이터 분석', desc: 'Athena · Redshift · Glue · Kinesis 분석 · ML', sections: [22, 23], source: '데이터 분석' },
  { key: 'security', name: '보안', desc: 'IAM · Organizations · KMS · WAF · CloudTrail', sections: [4, 24, 25, 26], source: '보안' },
  { key: 'cost', name: '비용 관리', desc: 'Savings Plans · 예약 · 스팟 · 비용 도구', sections: [], source: '비용 관리' },
]

const BY_SECTION = new Map<number, string>(TOPICS.flatMap((t) => t.sections.map((s) => [s, t.key] as const)))
const BY_SOURCE = new Map<string, string>(TOPICS.map((t) => [t.source, t.key]))
/** 첫 PDF 문제 중 비용 관리에도 넣을 서비스 */
const COST_SERVICE = /Savings Plans|절감형 플랜|예약 인스턴스|Reserved|스팟|Spot|Cost Explorer|Budgets|Compute Optimizer|Trusted Advisor|비용/

/** "기출2 컴퓨팅 - 2 문제 3" → "컴퓨팅 - 2" */
export function sourceCategory(source: string): string {
  return source.replace(/^기출\d+\s*/, '').replace(/\s*문제\s*\d+$/, '')
}

/** 문제가 들어가는 유형 key 목록 (TOPICS 순서) */
export function topicsOf(q: Pick<Question, 'sections'> & Partial<Pick<Question, 'source' | 'services'>>): string[] {
  if (q.source) {
    const k = BY_SOURCE.get(sourceCategory(q.source))
    if (k) return [k]
  }
  const keys = new Set<string>()
  for (const s of q.sections) keys.add(BY_SECTION.get(s) ?? 'compute3')
  if (q.services?.some((s) => COST_SERVICE.test(s))) keys.add('cost')
  return TOPICS.map((t) => t.key).filter((k) => keys.has(k))
}

export function topicByKey(key: string | null | undefined): Topic | undefined {
  return TOPICS.find((t) => t.key === key)
}
