/**
 * 학습 포인트(형광펜). "문제에 이 키워드가 나오면 → 보통 이게 정답" 짝을 모아 둔 규칙.
 * 규칙은 문제 글(cue)과 정답 보기(answer)가 둘 다 맞을 때만 쓴다. 그래서 그 문제에서 실제로 맞는 짝만 보인다.
 * 형광펜은 문제 글의 키워드와 정답 보기의 답 키워드에만 칠한다 (오답 보기에는 칠하지 않음).
 */
export interface KeywordRule {
  /** 문제 글에서 찾을 키워드 */
  cue: RegExp
  /** 정답 보기에서 찾을 답 키워드 */
  answer: RegExp
  /** 한 줄 요령 */
  tip: string
}

const r = (cue: RegExp, answer: RegExp, tip: string): KeywordRule => ({ cue, answer, tip })

export const KEYWORD_RULES: KeywordRule[] = [
  // 비용·운영
  r(/운영 오버헤드|운영 부담|관리 오버헤드|관리 부담|운영 노력/, /Lambda|Fargate|서버리스|Serverless|관리형|DynamoDB|Secrets Manager|AWS Backup|Systems Manager|Step Functions|EventBridge|Athena|Amazon EFS|Amazon SQS|Amazon SNS|Global Accelerator|CloudFront/, '운영 부담을 줄이라면 → 서버를 직접 관리하지 않는 관리형·서버리스 서비스'),
  r(/비용 효율|비용을 최소|최소 비용|가장 저렴|비용 절감|비용을 줄/, /스팟|Spot|Glacier|Deep Archive|Intelligent-Tiering|지능형 계층|수명 주기|One Zone|단일 영역|Standard-IA|표준-IA|Savings Plans|절감형 플랜|예약 인스턴스|Reserved|gp3/, '비용 최소라면 → 더 싼 저장 계층(Glacier·IA·수명 주기)이나 구매 옵션(스팟·예약·Savings Plans)'),
  r(/중단|다시 시작|유연|언제든지 멈|재시작/, /스팟|Spot/, '중단돼도 되는 작업이라면 → 스팟 인스턴스 (최대 90% 할인)'),
  r(/꾸준|일정한|안정적인 사용|1년|3년|장기간 실행|24시간/, /예약 인스턴스|Reserved|Savings Plans|절감형 플랜/, '꾸준히 오래 쓰면 → 예약 인스턴스·Savings Plans'),

  // 분석·데이터
  r(/SQL|쿼리/, /Athena/, 'S3에 있는 데이터를 SQL로 바로 조회하려면 → Athena (서버 없음, 스캔한 만큼 과금)'),
  r(/실시간|스트리밍|클릭스트림|IoT|센서/, /Kinesis|Data Firehose|MSK/, '실시간 스트리밍 데이터를 받으려면 → Kinesis (S3·Redshift로 바로 넣으면 Data Firehose)'),
  r(/데이터 웨어하우스|분석|BI|대시보드|집계/, /Redshift/, '대량 데이터를 분석·집계하는 데이터 웨어하우스 → Redshift'),
  r(/ETL|변환|카탈로그|스키마/, /Glue/, '데이터 변환(ETL)·카탈로그 → Glue'),
  r(/로그|검색|분석/, /OpenSearch/, '로그를 검색·시각화하려면 → OpenSearch Service'),
  r(/대시보드|시각화|보고서|BI/, /QuickSight/, '비즈니스 대시보드 → QuickSight'),
  r(/이미지|사진|동영상|얼굴/, /Rekognition/, '이미지·동영상 분석 → Rekognition'),
  r(/문서|스캔|양식|텍스트를 추출|손글씨/, /Textract/, '문서에서 글자·표 뽑기 → Textract'),
  r(/감정|텍스트|리뷰|자연어/, /Comprehend/, '글의 감정·주제 분석 → Comprehend'),
  r(/음성|통화|오디오|녹음/, /Transcribe/, '음성을 글로 → Transcribe'),
  r(/민감한|개인 식별|PII|개인 정보|신용 카드/, /Macie/, 'S3 안의 민감 데이터(개인정보) 찾기 → Macie'),

  // 디커플링·이벤트
  r(/디커플|분리|비동기|급증|몰리|버퍼|느슨하게|손실되지/, /SQS|대기열/, '구성 요소를 분리·몰리는 요청을 받아 두려면 → SQS 대기열'),
  r(/순서|중복|정확히 한 번/, /FIFO/, '순서 보장·중복 없음 → SQS FIFO 대기열'),
  r(/알림|이메일|문자|여러 구독자|팬아웃|동시에 여러/, /SNS/, '여러 대상에게 한 번에 알림 → SNS 주제'),
  r(/업로드되면|업로드될 때|이벤트|발생하면|일정에 따라|예약된/, /Lambda|EventBridge|이벤트 알림/, '어떤 일이 생기면 코드 실행 → 이벤트(S3 이벤트 알림·EventBridge) + Lambda'),
  r(/워크플로|순서대로|여러 단계|조율|오케스트레이션/, /Step Functions/, '여러 단계를 순서대로 조율 → Step Functions'),
  r(/API|REST|HTTP 엔드포인트/, /API Gateway/, '서버 없이 API 만들기 → API Gateway (+ Lambda)'),

  // 컴퓨팅·컨테이너
  r(/Kubernetes|쿠버네티스/, /EKS/, 'Kubernetes를 그대로 쓰려면 → EKS'),
  r(/컨테이너/, /Fargate/, '컨테이너를 서버 관리 없이 → Fargate'),
  r(/컨테이너/, /ECS/, 'AWS 방식으로 컨테이너 실행 → ECS'),
  r(/급증|예측할 수 없|변동|트래픽이 늘|수요/, /Auto Scaling|자동 확장|Aurora Serverless|온디맨드/, '트래픽이 들쭉날쭉하면 → Auto Scaling·온디맨드 용량'),
  r(/짧은 지연|노드 간|HPC|고성능 컴퓨팅|긴밀/, /클러스터 배치 그룹/, '노드끼리 아주 빠르게 통신 → 클러스터 배치 그룹 (한 AZ)'),
  r(/패치|명령|SSH|배스천|원격으로 접속/, /Systems Manager|Session Manager|Patch Manager|Run Command/, 'SSH 없이 인스턴스 관리·패치 → Systems Manager'),

  // 데이터베이스·캐시
  r(/밀리초|마이크로초|캐시|자주 읽|반복되는 쿼리|읽기 성능/, /ElastiCache|DAX|캐시/, '자주 읽는 데이터를 아주 빠르게 → 캐시 (ElastiCache, DynamoDB는 DAX)'),
  r(/세션|상태 비저장|상태 저장/, /ElastiCache|DynamoDB/, '세션을 서버 밖에 두려면 → ElastiCache·DynamoDB'),
  r(/읽기|보고서|조회/, /읽기 전용 복제본|읽기 복제본|Read Replica|리더 엔드포인트/, '읽기 부하를 나누려면 → 읽기 전용 복제본'),
  r(/고가용성|가용 영역|장애|내결함성|중단 없이/, /다중 AZ|Multi-AZ|여러 가용 영역|가용 영역 여러|두 개 이상의 가용 영역/, 'AZ 하나가 멈춰도 계속 → 다중 AZ (여러 가용 영역에 배치)'),
  r(/연결|커넥션|Lambda/, /RDS Proxy/, 'DB 연결이 너무 많으면(특히 Lambda) → RDS Proxy'),
  r(/키-값|키 값|NoSQL|스키마가 없|유연한 스키마|한 자릿수 밀리초/, /DynamoDB/, '키-값·NoSQL·한 자릿수 밀리초 → DynamoDB'),
  r(/재해 복구|RPO|RTO|다른 리전|리전 장애|여러 리전/, /글로벌 데이터베이스|Global Database|글로벌 테이블|Global Tables|교차 리전|리전 간|다른 리전으로 복제|Elastic Disaster Recovery/, '리전 장애 대비 → 다른 리전으로 복제 (RPO·RTO가 짧을수록 비싼 방법)'),
  r(/백업|보존|복원/, /AWS Backup/, '여러 서비스 백업을 한곳에서 → AWS Backup'),
  r(/마이그레이션|이전|옮기/, /DMS|Database Migration Service|Schema Conversion|SCT/, 'DB 옮기기 → DMS (엔진이 다르면 SCT로 스키마 변환)'),

  // 스토리지
  r(/Windows|SMB|Active Directory/, /FSx for Windows/, 'Windows·SMB 공유 폴더 → FSx for Windows File Server'),
  r(/NFS|Linux|리눅스|공유 파일|여러 EC2|동시에 액세스|공유 스토리지/, /EFS/, '리눅스 여러 인스턴스가 같은 파일 공유(NFS) → EFS'),
  r(/HPC|고성능|Lustre|머신 러닝 학습/, /FSx for Lustre/, '고성능 컴퓨팅 파일 시스템 → FSx for Lustre'),
  r(/IOPS|지연 시간이 짧은 블록|고성능 블록|데이터베이스 스토리지/, /io2|io1|프로비저닝된 IOPS|Provisioned IOPS|gp3/, '높은 IOPS가 필요하면 → 프로비저닝된 IOPS(io2) 또는 gp3'),
  r(/예측할 수 없|알 수 없|변하는 액세스|액세스 패턴/, /Intelligent-Tiering|지능형 계층/, '액세스 패턴을 모르면 → S3 Intelligent-Tiering'),
  r(/드물게|거의 액세스|아카이브|장기 보관|보관|몇 년/, /Glacier|Deep Archive|수명 주기/, '거의 안 보는 데이터 → 수명 주기로 Glacier 계층에'),
  r(/삭제할 수 없|변경할 수 없|덮어쓰|WORM|규정 준수/, /객체 잠금|Object Lock|볼트 잠금|Vault Lock/, '지우거나 바꾸지 못하게 → S3 객체 잠금'),
  r(/온프레미스|데이터 센터|하이브리드/, /Storage Gateway|파일 게이트웨이|볼륨 게이트웨이|테이프 게이트웨이/, '온프레미스에서 AWS 저장소를 그대로 → Storage Gateway'),
  r(/온프레미스|마이그레이션|전송|옮기|복사/, /DataSync/, '파일을 네트워크로 옮기기·동기화 → DataSync'),
  r(/대역폭|페타바이트|테라바이트|인터넷 연결이 느|오프라인/, /Snowball|Snow/, '네트워크가 느리고 데이터가 아주 많으면 → Snowball (참고: 2025-11부터 새 주문 불가)'),
  r(/SFTP|FTP/, /Transfer Family/, 'SFTP·FTP로 S3에 → Transfer Family'),
  r(/업로드|먼 거리|전 세계|다른 대륙/, /Transfer Acceleration|전송 가속/, '먼 곳에서 S3 업로드를 빠르게 → S3 Transfer Acceleration'),

  // 네트워크
  r(/전 세계|글로벌|지연 시간|대기 시간|정적 콘텐츠|캐시/, /CloudFront/, '전 세계 사용자에게 빠르게(캐시) → CloudFront'),
  r(/고정 IP|정적 IP|IP 주소|UDP|TCP|전 세계|글로벌/, /Global Accelerator/, 'TCP·UDP를 전 세계에서 빠르게·고정 IP 2개 → Global Accelerator'),
  r(/전용|일관된|안정적인 네트워크|대역폭|프라이빗 연결/, /Direct Connect/, '인터넷 대신 전용선 → Direct Connect'),
  r(/빠르게 연결|암호화된 연결|인터넷을 통해|백업 연결|VPN/, /VPN/, '빠르게 구성하는 암호화 연결 → Site-to-Site VPN'),
  r(/인터넷을 거치지|인터넷을 통하지|프라이빗|퍼블릭 인터넷/, /VPC 엔드포인트|게이트웨이 엔드포인트|인터페이스 엔드포인트|PrivateLink/, '인터넷을 거치지 않고 AWS 서비스로 → VPC 엔드포인트 (S3·DynamoDB는 게이트웨이 엔드포인트)'),
  r(/프라이빗 서브넷|인터넷에 액세스|업데이트를 다운로드|아웃바운드/, /NAT 게이트웨이/, '프라이빗 서브넷에서 밖으로만 나가려면 → NAT 게이트웨이'),
  r(/여러 VPC|VPC 간|수백 개|허브/, /Transit Gateway/, 'VPC가 많으면 → Transit Gateway (허브 하나로 연결)'),
  r(/장애 조치|상태 확인|다른 리전|기본 리전/, /장애 조치 라우팅|Failover|Route 53/, '리전 하나가 죽으면 다른 곳으로 → Route 53 장애 조치 라우팅'),
  r(/가장 가까운|지연 시간|대기 시간|지리/, /지연 시간 라우팅|지리 근접|지리적 위치|Latency/, '가까운 리전으로 보내려면 → Route 53 지연 시간(또는 지리) 라우팅'),
  r(/HTTP|경로|호스트|URL/, /Application Load Balancer|ALB/, 'HTTP 경로·호스트로 나누기 → ALB'),
  r(/고정 IP|정적 IP|TCP|UDP|초당 수백만|극도로 높은/, /Network Load Balancer|NLB/, 'TCP·UDP·고정 IP·초고성능 → NLB'),
  r(/타사|가상 어플라이언스|방화벽 어플라이언스|검사/, /Gateway Load Balancer/, '타사 방화벽 장비로 트래픽 검사 → Gateway Load Balancer'),

  // 보안
  r(/DDoS/, /Shield/, 'DDoS 방어 → Shield (고급 보호는 Shield Advanced)'),
  r(/SQL 주입|크로스 사이트|XSS|IP를 차단|특정 국가|요청 속도|웹 공격/, /WAF/, '웹 공격(SQL 주입·XSS)·IP·국가 차단 → WAF'),
  r(/암호화|키를|키 교체|키 관리/, /KMS|SSE-KMS|키 관리/, '암호화 키 관리·교체·감사 → KMS'),
  r(/자격 증명|비밀번호|암호를|교체|회전/, /Secrets Manager/, 'DB 비밀번호 저장·자동 교체 → Secrets Manager'),
  r(/누가|API 호출|감사|추적|활동/, /CloudTrail/, '누가 언제 어떤 API를 불렀는지 → CloudTrail'),
  r(/규정 준수|구성 변경|설정이|규칙|평가/, /AWS Config|Config 규칙/, '리소스 설정이 규칙에 맞는지 계속 확인 → AWS Config'),
  r(/위협|악의적|이상 활동|침해/, /GuardDuty/, '위협·이상 활동 탐지 → GuardDuty'),
  r(/취약성|취약점|CVE/, /Inspector/, 'EC2·컨테이너 취약점 검사 → Inspector'),
  r(/여러 계정|조직|모든 계정|멤버 계정/, /Organizations|SCP|서비스 제어 정책|Control Tower/, '여러 계정을 한 번에 제한 → Organizations SCP'),
  r(/자격 증명|액세스 키|최소 권한|권한을 부여/, /IAM 역할|역할을 (?:만들|생성|연결|사용)|인스턴스 프로파일/, '키를 코드에 넣지 말고 → IAM 역할 (임시 자격 증명)'),
  r(/사용자 가입|로그인|모바일 앱 사용자|인증/, /Cognito/, '앱 사용자 가입·로그인 → Cognito'),
  r(/인증서|HTTPS|TLS|SSL/, /ACM|Certificate Manager/, 'HTTPS 인증서 → ACM'),
  r(/모니터링|지표|경보|CPU 사용률/, /CloudWatch/, '지표·경보 → CloudWatch'),
]

export interface LearningPoint {
  cue: string
  answer: string
  tip: string
}

export interface Highlights {
  /** 문제 글에 칠할 키워드 */
  stem: string[]
  /** 정답 보기(라벨별)에 칠할 답 키워드 */
  choices: Record<string, string[]>
  points: LearningPoint[]
}

/** 같은 답 키워드가 여러 규칙에서 겹치면 하나만. 최대 4개 */
const MAX_POINTS = 4

export function findHighlights(q: { stem: string; answer: string[]; choices: { label: string; text: string }[] }): Highlights {
  const stem: string[] = []
  const choices: Record<string, string[]> = {}
  const points: LearningPoint[] = []
  const usedAnswers = new Set<string>()
  for (const rule of KEYWORD_RULES) {
    if (points.length >= MAX_POINTS) break
    const cue = q.stem.match(rule.cue)?.[0]
    if (!cue) continue
    const hits: Array<[string, string]> = []
    for (const l of q.answer) {
      const text = q.choices.find((c) => c.label === l)?.text ?? ''
      const m = text.match(rule.answer)?.[0]
      if (m) hits.push([l, m])
    }
    if (!hits.length || usedAnswers.has(hits[0][1])) continue
    usedAnswers.add(hits[0][1])
    for (const [l, m] of hits) {
      const list = (choices[l] ??= [])
      if (!list.includes(m)) list.push(m)
    }
    if (!stem.includes(cue)) stem.push(cue)
    points.push({ cue, answer: hits[0][1], tip: rule.tip })
  }
  return { stem, choices, points }
}

/** text를 keywords 기준으로 [보통 글, 칠할 글, ...] 조각으로 나눈다 */
export function splitMarks(text: string, keywords: readonly string[]): { text: string; mark: boolean }[] {
  const keys = [...new Set(keywords.filter(Boolean))].sort((a, b) => b.length - a.length)
  if (!keys.length) return [{ text, mark: false }]
  const re = new RegExp(`(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g')
  return text
    .split(re)
    .filter((s) => s !== '')
    .map((s) => ({ text: s, mark: keys.includes(s) }))
}
