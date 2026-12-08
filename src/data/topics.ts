import type { Question } from './schema.ts'

/**
 * 유형별 풀기의 문제 유형. 순서는 새 기출(기출2) 분류 순서로 고정한다.
 * - 새 기출 문제: 원래 분류(source, 예: "기출2 컴퓨팅 - 2 문제 3")를 그대로 쓴다 → 유형 하나
 * - 첫 PDF 문제: 정답 핵심 서비스(core)를 CORE_RULES로 유형에 넣는다(2개까지). 규칙에 없으면 강의 섹션으로 대신 + 비용 관련 서비스가 있으면 비용 관리에도
 * - 섹션 번호(sections)는 aws-course 노트 연결용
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

/**
 * 정답 핵심 서비스 → 유형 (인프런 「예상 기출 163문제」 강사 분류 기준). 위에서부터 먼저 맞는 규칙을 쓴다.
 * 강사 분류 특이점: CloudFront는 캐싱 문제여도 보안, Global Accelerator는 컴퓨팅 1, AWS Backup·S3 이벤트 알림은 컴퓨팅 3, Kinesis는 데이터 분석.
 */
export const CORE_RULES: Array<[RegExp, string]> = [
  // 특이점과 겹치는 이름을 먼저
  [/CloudWatch 지표 스트림|CloudWatch Logs 구독|구독 필터/, 'analytics'], // CloudWatch로 데이터를 보내는 흐름 (강사는 Performance Insights도 데이터 분석)
  [/Application Auto Scaling/, 'compute2'], // ECS·Fargate·DynamoDB 등 EC2가 아닌 조정
  [/RDS 스토리지|RDS 프로비저닝된 IOPS/, 'database'], // RDS의 스토리지 설정은 DB 유형 (강사도 PIOPS를 DB에)
  [/통합 결제|할인 공유/, 'cost'], // Organizations를 결제 목적으로 쓸 때
  [/S3 이벤트 알림|AWS Backup|백업 볼트/, 'compute3'],
  [/S3 파일 게이트웨이|Storage Gateway|File Gateway|파일 게이트웨이|볼륨 게이트웨이|테이프 게이트웨이|DataSync|Transfer Family|Snowball|Snowcone|AWS DMS|Database Migration|Schema Conversion|Application Migration Service|Migration Hub|Application Discovery Service|Elastic Disaster Recovery/, 'transfer'],
  [/CloudFront|^서명된 URL|서명된 쿠키|원본 액세스|지리적 제한/, 'security'],
  [/Global Accelerator/, 'compute1'],
  [/Kinesis|Data Firehose|Managed Service for Apache Flink|Glue|Athena|Redshift|EMR|QuickSight|OpenSearch|Lake Formation|AppFlow|Apache Parquet|페더레이션 쿼리|Rekognition|Transcribe|Comprehend|Textract|Translate|SageMaker|Forecast|Polly|Lex|Kendra|Personalize/, 'analytics'],
  // S3
  [/S3|MFA 삭제|법적 보존|멀티파트 업로드/, 's3'],
  // 스토리지
  [/FSx|EBS|EFS|인스턴스 스토어|범용 SSD|프로비저닝된 IOPS|빠른 스냅샷 복원|Data Lifecycle Manager|^스냅샷$/, 'storage'],
  // 데이터베이스
  [/RDS|Aurora|DynamoDB|ElastiCache|DocumentDB|Neptune|Keyspaces|QLDB|블루\/그린|읽기 전용 복제본|다중 AZ|자동 백업|특정 시점|스토리지 자동 조정|라이트 스루/, 'database'],
  // 비용 관리
  [/비용|Cost Explorer|Cost Anomaly|Budgets|Savings Plans|예약 인스턴스|예약 DB 인스턴스|스팟 인스턴스|Compute Optimizer|Trusted Advisor|Resource Groups 태그|온디맨드 용량 예약|자체 라이선스/, 'cost'],
  // 컴퓨팅 2
  [/Lambda|ECS|EKS|Fargate|ECR|MSK|API Gateway|사용량 계획|Cluster Autoscaler|Horizontal Pod Autoscaler|관리형 노드 그룹|Load Balancer Controller|태스크 역할|작업 배치 전략|Amplify|프로비저닝된 동시성/, 'compute2'],
  // 컴퓨팅 3
  [/SQS|SNS|Step Functions|EventBridge|CloudFormation|Amazon MQ|SES|Pinpoint|Service Catalog|Systems Manager|Elastic Transcoder|배달 못한 편지 대기열|메시지 필터링|Instance Scheduler|Workload Discovery|Elastic Beanstalk|AWS Batch|마이크로서비스|카나리아 릴리스|AWS Health|Outposts|ParallelCluster/, 'compute3'],
  // 컴퓨팅 1
  [/EC2|Auto Scaling|Load Balancer|Elastic Load Balancing|ALB|NLB|배치 그룹|고정 세션|최대 절전|전용 호스트|시작 템플릿|수명 주기 후크|대상 추적|예약된 조정|예측 조정|동적 조정|메모리 최적화|온디맨드 인스턴스/, 'compute1'],
  // 네트워크
  [/VPC|PrivateLink|NAT|VPN|Direct Connect|Transit Gateway|Route 53|서브넷|라우팅|인터넷 게이트웨이|고객 게이트웨이|배스천 호스트|데이터 전송 요금|장애 조치 라우팅|지리 위치 라우팅|다중 값 응답/, 'network'],
  // 보안
  [/IAM|STS|Identity Center|Cognito|Certificate Manager|ACM|보안 그룹|네트워크 ACL|KMS|키 정책|외부 키 저장소|다중 리전 키|CloudHSM|Secrets Manager|WAF|Shield|Macie|GuardDuty|Inspector|Security Hub|Firewall Manager|Network Firewall|Organizations|서비스 제어 정책|Control Tower|AWS RAM|CloudTrail|AWS Config|CloudWatch|Directory Service|Active Directory|SAML|페더레이션|자격 증명 브로커|MFA|루트 사용자|리소스 기반 정책|신뢰 정책|서비스 역할|교차 계정|인스턴스 프로파일|클라이언트 측 암호화|SSL\/TLS|공동 책임 모델|AWS 계정 관리/, 'security'],
]

/** 서비스 이름 하나의 유형 (규칙 표에 없으면 undefined) */
export const topicOfService = (name: string): string | undefined => {
  return CORE_RULES.find(([re]) => re.test(name))?.[1]
}

const BY_SECTION = new Map<number, string>(TOPICS.flatMap((t) => t.sections.map((s) => [s, t.key] as const)))
const BY_SOURCE = new Map<string, string>(TOPICS.map((t) => [t.source, t.key]))
/** 첫 PDF 문제 중 비용 관리에도 넣을 서비스 */
const COST_SERVICE = /Savings Plans|절감형 플랜|예약 인스턴스|Reserved|스팟|Spot|Cost Explorer|Budgets|Compute Optimizer|Trusted Advisor|비용/

/** "기출2 컴퓨팅 - 2 문제 3" → "컴퓨팅 - 2" */
export const sourceCategory = (source: string): string => {
  return source.replace(/^기출\d+\s*/, '').replace(/\s*문제\s*\d+$/, '')
};

/** 문제가 들어가는 유형 key 목록 (TOPICS 순서) */
export const topicsOf = (q: Pick<Question, 'sections'> & Partial<Pick<Question, 'source' | 'services' | 'core'>>): string[] => {
  if (q.source) {
    const k = BY_SOURCE.get(sourceCategory(q.source))
    if (k) return [k]
  }
  const keys = new Set<string>()
  // 첫 PDF 문제: 정답 핵심 서비스(core)로 정한다. 규칙 표에 없으면 강의 섹션으로 대신한다
  // 구매 옵션 조합(예약·스팟·Savings Plans 등 + 온디맨드)을 고르는 문제면 온디맨드 인스턴스도 비용 관리 (강사 분류)
  const coreTopics = (q.core ?? []).map((c) => [c, topicOfService(c)] as const)
  const buying = coreTopics.some(([, k]) => k === 'cost')
  const byCore = coreTopics.map(([c, k]) => (buying && c === '온디맨드 인스턴스' ? 'cost' : k)).filter((k): k is string => !!k)
  if (byCore.length) for (const k of byCore) keys.add(k)
  else for (const s of q.sections) keys.add(BY_SECTION.get(s) ?? 'compute3')
  if (q.services?.some((s) => COST_SERVICE.test(s))) keys.add('cost')
  return TOPICS.map((t) => t.key).filter((k) => keys.has(k))
}

export const topicByKey = (key: string | null | undefined): Topic | undefined => {
  return TOPICS.find((t) => t.key === key)
}
