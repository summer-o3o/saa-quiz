/**
 * 서비스 태그 표기 규칙 (check-data가 검사).
 * 같은 서비스는 한 이름으로만 태그한다: 공식 이름("Amazon …"/"AWS …")을 쓰고, 줄임 이름은 ALIASES로 막는다.
 * 통계(서비스별 정답률)·오답노트 묶음이 services 이름으로 모이므로 이름이 갈리면 둘로 쪼개진다.
 */
export const ALIASES: Record<string, string> = {
  S3: 'Amazon S3',
  Athena: 'Amazon Athena',
  Organizations: 'AWS Organizations',
  EFS: 'Amazon EFS',
  EBS: 'Amazon EBS',
  'Snowball Edge': 'AWS Snowball Edge',
  SNS: 'Amazon SNS',
  SQS: 'Amazon SQS',
  'Storage Gateway': 'AWS Storage Gateway',
  'SQS FIFO': 'Amazon SQS FIFO',
  'API Gateway': 'Amazon API Gateway',
  Lambda: 'AWS Lambda',
  'Secrets Manager': 'AWS Secrets Manager',
  Aurora: 'Amazon Aurora',
  CloudFront: 'Amazon CloudFront',
  'Route 53': 'Amazon Route 53',
  RDS: 'Amazon RDS',
  'Network Firewall': 'AWS Network Firewall',
  VPC: 'Amazon VPC',
  QuickSight: 'Amazon QuickSight',
  EC2: 'Amazon EC2',
  DynamoDB: 'Amazon DynamoDB',
  // 뜻이 같은 다른 이름
  ALB: 'Application Load Balancer',
  '특정 시점 복구': '특정 시점으로 복구',
  'Aurora 복제': 'Aurora 복제본',
  '다중 연결': 'EBS 다중 연결',
  TLS: 'SSL/TLS',
}

/** 표기만 다른지 비교하는 열쇠: Amazon/AWS 접두어·괄호·띄어쓰기·하이픈·대소문자를 뺀다 */
export const tagKey = (s: string): string => {
  const t = ALIASES[s] ?? s
  return t.replace(/^(Amazon|AWS)\s+/i, '').replace(/\(.*?\)/g, '').toLowerCase().replace(/[\s\-·]/g, '')
};

/** 같은 서비스인데 이름이 다른 태그 묶음 (2개 이상인 것만) */
export const tagConflicts = (tags: Iterable<string>): string[][] => {
  const g = new Map<string, Set<string>>()
  for (const s of tags) {
    const k = tagKey(s)
    if (!g.has(k)) g.set(k, new Set())
    g.get(k)!.add(s)
  }
  return [...g.values()].filter((v) => v.size > 1).map((v) => [...v].sort())
}
