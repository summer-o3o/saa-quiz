import type { Question } from './schema'

/**
 * 유형별 풀기의 문제 유형. 강의 섹션(sections) 번호를 묶었다.
 * 한 문제가 여러 섹션에 걸치면 여러 유형에 들어간다.
 */
export interface Topic {
  key: string
  name: string
  /** 카드에 보일 대표 서비스 */
  desc: string
  sections: number[]
}

export const TOPICS: Topic[] = [
  { key: 'compute', name: '컴퓨팅', desc: 'EC2 · Auto Scaling · 로드 밸런서', sections: [5, 6, 8] },
  { key: 'storage', name: '스토리지', desc: 'EBS · EFS · FSx · Storage Gateway · Snow', sections: [7, 16] },
  { key: 's3', name: 'S3', desc: 'S3 스토리지 클래스 · 수명 주기 · 암호화 · 복제', sections: [12, 13, 14] },
  { key: 'database', name: '데이터베이스', desc: 'RDS · Aurora · ElastiCache · DynamoDB 고르기', sections: [9, 21] },
  { key: 'network', name: '네트워크', desc: 'VPC · Route 53 · CloudFront · Global Accelerator', sections: [10, 15, 27] },
  { key: 'decouple', name: '디커플링 · 컨테이너', desc: 'SQS · SNS · Kinesis · ECS · EKS · Fargate', sections: [17, 18] },
  { key: 'serverless', name: '서버리스', desc: 'Lambda · DynamoDB · API Gateway · Cognito', sections: [19, 20] },
  { key: 'analytics', name: '데이터 분석 · 머신 러닝', desc: 'Athena · Redshift · Glue · EMR · SageMaker', sections: [22, 23] },
  { key: 'security', name: '보안 · IAM', desc: 'IAM · Organizations · KMS · WAF · Shield', sections: [4, 25, 26] },
  { key: 'monitoring', name: '모니터링 · 감사', desc: 'CloudWatch · CloudTrail · Config', sections: [24] },
  { key: 'migration', name: '재해 복구 · 마이그레이션', desc: 'DataSync · DMS · Backup · 재해 복구 전략', sections: [28] },
  { key: 'etc', name: '아키텍처 · 기타', desc: '솔루션 아키텍처 · 비용 · 기타 서비스', sections: [1, 2, 3, 11, 29, 30, 31, 32, 33] },
]

const BY_SECTION = new Map<number, string>(TOPICS.flatMap((t) => t.sections.map((s) => [s, t.key] as const)))

/** 문제가 들어가는 유형 key 목록 */
export function topicsOf(q: Pick<Question, 'sections'>): string[] {
  const out: string[] = []
  for (const s of q.sections) {
    const k = BY_SECTION.get(s) ?? 'etc'
    if (!out.includes(k)) out.push(k)
  }
  return out
}

export function topicByKey(key: string | null | undefined): Topic | undefined {
  return TOPICS.find((t) => t.key === key)
}
