/**
 * PDF에서 뽑은 문장을 자동으로 다듬는다 (뜻은 바꾸지 않음).
 * - 줄바꿈·여러 칸 띄어쓰기 정리
 * - "Amazon S3 를" → "Amazon S3를" (영어·숫자 뒤 조사 앞 빈칸 제거)
 * - "3 개의" → "3개의" (숫자와 단위 사이 빈칸 제거)
 * - 흔한 글자 오류 고치기 (예: "SOL Server" → "SQL Server")
 */

const PARTICLES = [
  '입니다', '입니까', '이어야', '으로부터', '에서부터', '으로서', '으로써', '에게서', '이라는', '이라고', '이라면', '이므로', '이지만',
  '에서는', '에서도', '에서의', '으로는', '으로도', '에는', '에도', '에서', '에게', '으로', '까지', '부터',
  '보다', '처럼', '만큼', '라는', '라고', '라면', '이며', '이고', '이나', '이란', '와의', '과의', '로의',
  '로는', '로도', '의', '을', '를', '이', '가', '은', '는', '와', '과', '에', '로', '도', '만', '나', '란', '용',
]
const PARTICLE_RE = new RegExp(
  `([A-Za-z0-9)\\]%"'’”])\\s+(${PARTICLES.join('|')})(?=$|[\\s.,!?;:)\\]·/'"’”])`,
  'g',
)
const COUNTERS = '개월|개|가지|년|일|시간|분|초|명|대|번|배|주|회|계층|단계|자리|곳|층|차|건|퍼센트|티어'
const AFTER_COUNTER = '의|에|를|을|이|가|은|는|로|와|과|씩|만|도|부터|까지|동안|마다|간|째|후|전|당|이상|이하|미만|내|짜리'
const COUNTER_RE = new RegExp(`(\\d)\\s+(${COUNTERS})(?=$|[\\s.,)~/]|${AFTER_COUNTER})`, 'g')

const FIXES: Array<[RegExp, string]> = [
  [/\bSOL Server\b/g, 'SQL Server'],
  [/\(Amazon SOS\)/g, '(Amazon SQS)'],
  [/\bAmazon SOS\b/g, 'Amazon SQS'],
  [/Amazon ample Notification/g, 'Amazon Simple Notification'],
  [/\s+([.,?!])(?=\s|$)/g, '$1'],
  [/\(\s+/g, '('],
  [/\s+\)/g, ')'],
]

export const normalizeText = (input: string): string => {
  let s = input.replace(/\s+/g, ' ').trim()
  // 조사는 "S3 의 이벤트"처럼 뒤에 다시 조사가 올 수 있어 두 번 돌린다
  s = s.replace(PARTICLE_RE, '$1$2').replace(PARTICLE_RE, '$1$2')
  s = s.replace(COUNTER_RE, '$1$2')
  for (const [re, to] of FIXES) s = s.replace(re, to)
  return s
}
