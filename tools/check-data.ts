/**
 * 데이터 검사. 오류가 하나도 없으면 마지막 줄에 "문제 없음"을 출력한다.
 *
 * - PDF 번호 1~725가 모두 뽑혔는지, 중복 묶음 번호가 올바른지
 * - 문제마다: 보기 수, 정답이 보기 안에 있는지, 정답 개수와 "n개 선택" 문구 일치,
 *   해설에 오답 이유가 빠짐없이 있는지, 정답 이유 2~3줄, 타입(zod) 검사, 그림 파일이 있는지
 * - PDF 정답과 다르면 이유·근거 링크가 있는지
 * - 해설 용어가 용어집의 "바꿀 다른 표기"를 쓰지 않았는지 (aws-course/notes/용어집.md, 읽기만)
 *
 * 사용: npm run check:data
 */
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { QuestionBankSchema } from '../src/data/schema.ts'
import { SECTIONS } from '../src/data/sections.ts'
import { buildBank, canonicalMap, canonicalNumbers, loadSources, PDF_TOTAL, ROOT } from './build-data.ts'

const errors: string[] = []
const warns: string[] = []
import { choiceProblems } from './choice-check.ts'
import { missingRetiredNotes, type RetiredService } from './retired-check.ts'
import { crossQuestionDuplicates, hangulRatio, type DupAllow } from './text-check.ts'
import { loadGlossary, processGlosses } from './gloss.ts'
import { ALIASES, tagConflicts } from './service-tags.ts'
import { topicOfService } from '../src/data/topics.ts'
import { keyRulesOf, splitCorrect } from '../src/shared/logic/correctSplit.ts'
const err = (m: string) => errors.push(m)
/** 키워드가 정말 없다고 적은 곳 (사람이 다시 확인할 목록) */
const noKeyList: string[] = []
/** 키워드를 아직 안 넣은 문제 */
const keysMissing: string[] = []
const linkWarns: string[] = []
const fragWarns: string[] = []
/** 뜻풀이가 빠졌거나 문맥과 안 맞아 gloss-fill이 고칠 줄 */
const glossWarns: string[] = []
/** 해설에서 따옴표로 인용할 수 있는 문제 키워드 최대 길이 (긴 조각은 풀어 쓴다) */
const QUOTE_MAX = 14
const parenBalanced = (s: string) => (s.match(/\(/g) ?? []).length === (s.match(/\)/g) ?? []).length
/** 해설 한 줄을 문장으로 나눈다: "~요." 뒤, "요" 뒤 다음 문장, 서비스 이름 뒤 마침표 */
const splitSentences = (line: string) => line.split(/(?<=요\.)\s+|(?<=요)\s+(?=[가-힣A-Z'])|(?<=\.)\s+(?=[가-힣A-Z'])/)

const KOR_NUM: Record<string, number> = { 두: 2, 세: 3, 네: 4 }
/** 문제 문장에서 "(2개 선택)", "(두 가지를 선택하세요)" 같은 문구를 찾아 개수를 돌려준다 */
export const pickCountFromStem = (stem: string): number | null => {
  const m = stem.match(/\(\s*(\d|두|세|네)\s*(?:개|가지)[^)]*?(?:선택|고르)/)
  if (!m) return null
  return KOR_NUM[m[1]] ?? Number(m[1])
}

const glossaryAlternatives = (): Array<{ alt: string; official: string }> => {
  const p = join(homedir(), 'Desktop/workspace/aws-course/notes/용어집.md')
  if (!existsSync(p)) {
    warns.push('용어집.md를 찾지 못해 용어 검사를 건너뜀')
    return []
  }
  const out: Array<{ alt: string; official: string }> = []
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    if (!line.startsWith('|') || line.includes('---') || line.includes('한국어 표기')) continue
    const cells = line.split('|').map((c) => c.trim())
    const official = cells[1]
    const alts = (cells[4] ?? '').split(',').map((s) => s.trim()).filter(Boolean)
    for (const alt of alts) {
      // 공식 표기 안에 이미 들어 있는 다른 표기(예: "Elastic IP")나 영어 표기는 건너뛴다
      if (/^[A-Za-z0-9 ]+$/.test(alt) || official.includes(alt)) continue
      out.push({ alt, official })
    }
  }
  return out
};


// 형광펜 ↔ 해설 연결 경고: 키워드의 핵심 단어(한글은 앞 두 글자, 영문·숫자는 단어 그대로)가 해설에 하나도 없으면 목록에만 올린다 (실패 아님)
const LINK_STOP = new Set('가장 최소한 최소 있는 하는 해야 위해 대한 모든 각각 경우 필요 사용 이러한 요구 사항 솔루션 회사 방법 없이 않고'.split(' '))
const LINK_ALIAS: Record<string, string> = {
  'Network Load Balancer': 'NLB', 'Application Load Balancer': 'ALB', 'Gateway Load Balancer': 'GWLB',
  'Elastic File System': 'EFS', 'Elastic Block Store': 'EBS', 'Database Migration Service': 'DMS',
  'Schema Conversion Tool': 'SCT', 'Certificate Manager': 'ACM', 'Key Management Service': 'KMS',
  'Simple Queue Service': 'SQS', 'Simple Notification Service': 'SNS', 'Relational Database Service': 'RDS',
  'Elastic Container Service': 'ECS', 'Elastic Kubernetes Service': 'EKS', 'Identity and Access Management': 'IAM',
  'Virtual Private Cloud': 'VPC', 'Elastic Compute Cloud': 'EC2', 'Simple Storage Service': 'S3',
}
const LINK_SYN: Record<string, string[]> = {
  비용: ['싸', '저렴', '요금'], 효율: ['싸', '저렴', '비용'], 최고: ['가장'], 즉시: ['바로', '밀리초'], 실시: ['바로'],
}
export const linkTokens = (key: string): string[] => {
  const out: string[] = []
  for (const m of key.matchAll(/[A-Za-z0-9][A-Za-z0-9.\-/]*|[가-힣]+/g)) {
    let w = m[0]
    if (/^[가-힣]/.test(w)) {
      w = w.slice(0, 2)
      if (w.length < 2 || LINK_STOP.has(w)) continue
    } else if (w.length < 2 && !/^\d$/.test(w)) continue
    out.push(w)
  }
  for (const [long, short] of Object.entries(LINK_ALIAS)) if (key.includes(long)) out.push(short)
  for (const t of [...out]) out.push(...(LINK_SYN[t] ?? []))
  return out
}
export const keyUnlinked = (key: string, text: string): boolean => {
  const t = linkTokens(key)
  return t.length > 0 && !t.some((x) => text.includes(x))
};

// 보기 키워드가 조사·동사로 끝나는 조각("~를 사용하여", "~을 구성", "및 여러 컨테이너")인지: 칩으로 맨 앞에 붙으니 핵심 이름이어야 한다
const FRAG_PART = /[가-힣A-Za-z0-9)](에서는|으로는|에서|으로|에는|을|를|은|는|에|로|와|과|하여|하고|해서|하는|하도록|도록)$/
const FRAG_NOUN_OK = new Set(['결과', '효과', '과정', '제로'])
const FRAG_VERB_NOUN = new Set('구성 생성 사용 설정 배포 활성화 호스팅 통합 추가 변경 교체 저장 복사 구독 시작 연결 지정 적용 실행 전송 수정 삭제 탑재 마이그레이션 프로비저닝 구현 구매 호출 작성 선택'.split(' '))
const FRAG_VERB = new Set('만들고 만듭니다 켠 켜고 둔 두고 쓰는 쓰도록 사용하여 사용해 이용하여 통해 위해 받아 보내고 보냅니다 넣고 옮기고 실행되는 생성하고 구성하고 설정하고 배포하고 호출하여 늘립니다 줄입니다 바꿉니다 사용합니다 합니다'.split(' '))
export const isFragmentKey = (k: string): boolean => {
  const ws = k.trim().split(/\s+/)
  const last = ws[ws.length - 1]
  const first = ws[0]
  if (ws.length > 1 && (first === '및' || /(하여|하고|해서|통해|위해)$/.test(first))) return true
  if (FRAG_VERB.has(last)) return true
  if (FRAG_VERB_NOUN.has(last)) return ws.length > 1 && /(을|를|에|에서|으로|로|와|과)$/.test(ws[ws.length - 2])
  if (FRAG_NOUN_OK.has(last) || /^[가-힣]{1,2}$/.test(last)) return false
  return FRAG_PART.test(last)
}

const main = () => {
  const src = loadSources()

  // 1) PDF 번호 검사
  const nums = src.raw.map((q) => q.number)
  if (src.raw.length !== PDF_TOTAL) err(`PDF에서 뽑은 문제 수 ${src.raw.length} ≠ ${PDF_TOTAL}`)
  for (let n = 1; n <= PDF_TOTAL; n++) if (!nums.includes(n)) err(`PDF Q${n}이 빠짐`)
  for (const q of src.raw) {
    if (q.answer.length === 0) err(`PDF Q${q.number}: 정답을 못 찾음`)
    if (q.choices.length < 3) err(`PDF Q${q.number}: 보기가 ${q.choices.length}개`)
  }
  const cm = canonicalMap(src.dup)
  for (const g of src.dup.groups) {
    if (g.length < 2) err(`중복 묶음 ${g}가 1개뿐`)
    const choices = g.map((n) => src.raw[n - 1].choices.length)
    if (new Set(choices).size > 1) err(`중복 묶음 ${g}의 보기 수가 다름 ${choices}`)
  }
  for (const n of src.authored.keys()) {
    if ((cm.get(n) ?? n) !== n) err(`authored Q${n}: 중복으로 합쳐진 번호(대표 Q${cm.get(n)})에 해설을 씀`)
    if (n < 1 || n > PDF_TOTAL) err(`authored Q${n}: 없는 번호`)
  }

  // 2) 합친 데이터 검사
  let bank
  try {
    bank = buildBank(src)
  } catch (e) {
    err(`데이터 합치기 실패: ${(e as Error).message}`)
    report()
    return
  }
  const parsed = QuestionBankSchema.safeParse(bank)
  if (!parsed.success) err(`타입 검사 실패: ${parsed.error.message}`)

  const alts = glossaryAlternatives()
  const glossary = loadGlossary(ROOT)
  for (const q of bank.questions) {
    const tag = `Q${q.numbers.join('=')}`
    const labels = q.choices.map((c) => c.label)
    labels.forEach((l, i) => {
      if (l !== String.fromCharCode(65 + i)) err(`${tag}: 보기 순서가 A부터 차례대로가 아님 (${labels})`)
    })
    for (const msg of choiceProblems(q.choices)) err(`${tag}: ${msg}`)
    const ko = hangulRatio(q.stem)
    if (ko < 0.1) err(`${tag}: 문제 문장의 한글 비율 ${Math.round(ko * 100)}% (10% 미만 — 영어 원문이면 authored translation으로 번역)`)
    if (q.choices.length < 4) warns.push(`${tag}: 보기가 ${q.choices.length}개`)
    for (const a of q.answer) if (!labels.includes(a)) err(`${tag}: 정답 ${a}가 보기에 없음`)
    if (new Set(q.answer).size !== q.answer.length) err(`${tag}: 정답이 겹침`)
    if (q.pick !== q.answer.length) err(`${tag}: pick ${q.pick} ≠ 정답 수 ${q.answer.length}`)
    const said = pickCountFromStem(q.stem)
    if (said !== null && said !== q.answer.length) err(`${tag}: 문제는 ${said}개 선택인데 정답은 ${q.answer.length}개`)
    if (said === null && q.answer.length > 1) err(`${tag}: 정답이 ${q.answer.length}개인데 문제에 "n개 선택" 문구가 없음`)
    const cf = q.explanation.correctFor
    if (cf) {
      if (q.answer.length < 2) err(`${tag}: 정답이 하나인데 correctFor가 있음`)
      if (cf.length !== q.explanation.correct.length) err(`${tag}: correctFor ${cf.length}개 ≠ 정답 이유 ${q.explanation.correct.length}줄`)
      for (const l of cf) if (l !== '*' && !q.answer.includes(l)) err(`${tag}: correctFor '${l}'는 정답이 아님`)
      if (cf.some((l) => l !== '*')) for (const a of q.answer) if (!cf.includes(a)) err(`${tag}: correctFor에 정답 ${a} 줄이 없음`)
    } else if (q.answer.length > 1 && !splitCorrect(q)) {
      warns.push(`${tag}: 정답 이유 줄을 정답 보기마다 못 나눔 (첫 정답 보기에 한꺼번에, 필요하면 authored correctFor)`)
    }
    const kf = q.keys?.lineFor
    if (kf && q.keys) {
      const rules = keyRulesOf(q.keys.line)
      if (q.answer.length < 2) err(`${tag}: 정답이 하나인데 keyFor가 있음`)
      if (kf.length !== rules.length) err(`${tag}: keyFor ${kf.length}개 ≠ 🔑 규칙 ${rules.length}개`)
      for (const l of kf) if (l !== '*' && !q.answer.includes(l)) err(`${tag}: keyFor '${l}'는 정답이 아님`)
    }
    const wrongLabels = labels.filter((l) => !q.answer.includes(l))
    for (const l of wrongLabels) {
      const why = q.explanation.wrong[l]
      if (!why) err(`${tag}: 오답 ${l}의 이유가 없음`)
      else if (why.length < 12) err(`${tag}: 오답 ${l}의 이유가 너무 짧음 ("${why}")`)
    }
    for (const l of Object.keys(q.explanation.wrong)) if (!wrongLabels.includes(l)) err(`${tag}: 정답이거나 없는 보기 ${l}에 오답 이유가 있음`)
    const lines = q.explanation.correct.length
    if (lines < 2 || lines > 3) err(`${tag}: 정답 이유가 ${lines}줄 (2~3줄이어야 함)`)
    // 키워드 형광펜: 문제 글 키워드 1개 이상, 글이 있는 보기마다 키워드 1개 이상, 모두 글 그대로 들어 있어야 칠해진다
    if (!q.keys) {
      keysMissing.push(q.id)
      err(`${tag}: 키워드(keys)가 없음`)
    }
    else {
      // 키워드를 비우려면 none에 없는 이유를 적어야 한다 (보수적으로: 거의 쓰지 않음). 목록은 경고로 따로 보여 준다
      const none = q.keys.none ?? {}
      for (const [where, why] of Object.entries(none)) noKeyList.push(`${tag} ${where === 'stem' ? '문제 글' : `보기 ${where}`}: ${why}`)
      if (q.keys.stem.length === 0 && !none.stem) err(`${tag}: 문제 글 키워드가 없음 (정말 없으면 noKeys.stem에 이유)`)
      for (const k of q.keys.stem) if (!q.stem.includes(k)) err(`${tag}: 문제 글에 키워드 "${k}"가 없음`)
      for (const c of q.choices) {
        const ks = q.keys.choices[c.label] ?? []
        if ((c.text || c.code) && ks.length === 0 && !none[c.label]) err(`${tag}: 보기 ${c.label} 키워드가 없음 (정말 없으면 noKeys.${c.label}에 이유)`)
        if (ks.length > 0 && none[c.label]) err(`${tag}: 보기 ${c.label}에 키워드가 있는데 noKeys도 있음`)
        for (const k of ks) if (!c.text.includes(k) && !(c.code ?? '').includes(k)) err(`${tag}: 보기 ${c.label}에 키워드 "${k}"가 없음`)
        for (const k of ks) if (isFragmentKey(k)) fragWarns.push(`${q.order}번(${tag}) 보기 ${c.label} '${k}'`)
      }
      // 괄호 짝: 키워드와 🔑 줄의 ( ) 개수가 맞아야 한다 (예: "SQS) 대기열"처럼 반쪽만 잘린 키워드 금지)
      for (const k of [...q.keys.stem, ...Object.values(q.keys.choices).flat(), q.keys.line]) {
        if (!parenBalanced(k)) err(`${tag}: 키워드 괄호 짝이 안 맞음 "${k}"`)
      }
    }
    // 풀이 길잡이(요약·고르는 순서): 모든 문제에 있어야 하고, 괄호 짝·원문 어미 금지
    const ex = q.explanation
    if (!ex.gist) err(`${tag}: 풀이 길잡이(gist·steps)가 없음 (tools/authored-solve)`)
    // 길잡이 줄은 보기마다 하나씩(보기 수 = 줄 수), 보기 순서(A, B, C…) 그대로
    if (ex.gist) {
      const steps = ex.steps ?? []
      const labels = steps.map((s) => s.label)
      const missing = q.choices.map((c) => c.label).filter((l) => !labels.includes(l))
      if (steps.length !== q.choices.length) err(`${tag}: 풀이 길잡이 줄이 ${steps.length}개, 보기는 ${q.choices.length}개 (보기마다 한 줄)`)
      if (missing.length > 0) err(`${tag}: 풀이 길잡이에 보기 ${missing.join('·')} 줄이 없음`)
      if (new Set(labels).size !== labels.length) err(`${tag}: 풀이 길잡이에 같은 보기 줄이 두 번 나옴`)
      const choiceOrder = q.choices.map((c) => c.label).filter((l) => labels.includes(l))
      if (labels.join() !== choiceOrder.join()) err(`${tag}: 풀이 길잡이 줄은 보기 순서대로(${choiceOrder.join('·')})`)
    }
    for (const line of ex.gist ? [ex.gist, ...(ex.steps ?? []).map((s) => s.text)] : []) {
      if (!parenBalanced(line)) err(`${tag}: 풀이 길잡이 괄호 짝이 안 맞음 "${line.slice(0, 40)}"`)
      if (line.includes('니다')) err(`${tag}: 풀이 길잡이에 원문 어미("니다")가 들어 있음 "${line.slice(0, 40)}"`)
    }
    // 해설 문장 다듬기 규칙: 괄호 짝, 원문 어미("~니다") 금지, 한 문장에 따옴표 인용 1개까지, 인용은 짧은 문제 키워드만
    const stemKeys = q.keys?.stem ?? []
    for (const line of [...q.explanation.correct, ...Object.values(q.explanation.wrong), ...q.explanation.notes]) {
      if (!parenBalanced(line)) err(`${tag}: 해설 괄호 짝이 안 맞음 "${line.slice(0, 40)}"`)
    }
    for (const line of [...q.explanation.correct, ...Object.values(q.explanation.wrong)]) {
      if (line.includes('니다')) err(`${tag}: 해설에 원문 어미("니다")가 들어 있음 "${line.slice(0, 40)}"`)
      for (const s of splitSentences(line)) {
        const quotes = [...s.matchAll(/'([^']+)'/g)].map((m) => m[1])
        if (quotes.length > 1) err(`${tag}: 한 문장에 따옴표 인용이 ${quotes.length}개 "${s.slice(0, 40)}"`)
        for (const qt of quotes) {
          if (!stemKeys.includes(qt)) err(`${tag}: 따옴표 '${qt}'가 문제 키워드가 아님`)
          if (qt.length > QUOTE_MAX) err(`${tag}: 따옴표 인용이 너무 김(${qt.length}자) '${qt}'`)
        }
      }
    }
    // 용어 뜻풀이 형식: 정답 첫 줄·오답 줄은 "**용어**(뜻): 이유"로 시작하고, 🔑 외울 것 줄마다 "→"가 있어야 한다
    const bold = (s: string) => (s.match(/\*\*/g) ?? []).length
    for (const line of [...q.explanation.correct, ...Object.values(q.explanation.wrong)]) {
      if (bold(line) % 2 !== 0) err(`${tag}: 굵은 글씨 ** 짝이 안 맞음 "${line.slice(0, 40)}"`)
    }
    if (!q.explanation.correct[0]?.startsWith('**')) err(`${tag}: 정답 첫 줄이 "**용어**(뜻):"로 시작하지 않음`)
    for (const [l, w] of Object.entries(q.explanation.wrong)) if (!w.startsWith('**')) err(`${tag}: 오답 ${l} 줄이 "**보기 요약**:"으로 시작하지 않음`)
    for (const r of (q.keys?.line ?? '').split('\n')) if (r && !r.includes('→')) err(`${tag}: 🔑 외울 것 줄에 "→"가 없음 "${r.slice(0, 40)}"`)
    // 🔑 따옴표는 키워드만 감싼다: "'A' 나오면 → X". 따옴표 안에 '나오면'이 있거나 줄 안에서 따옴표 짝이 안 맞으면 실패
    for (const r of (q.keys?.line ?? '').split('\n')) {
      if ((r.match(/'/g) ?? []).length % 2) err(`${tag}: 🔑 외울 것 줄 따옴표 짝이 안 맞음 "${r.slice(0, 50)}"`)
      else if ([...r.matchAll(/'([^']*)'/g)].some((m) => m[1].includes('나오면'))) err(`${tag}: 🔑 따옴표 안에 '나오면'이 들어감 → "'키워드' 나오면 → 답" "${r.slice(0, 50)}"`)
    }
    // 노란 형광펜(문제 조건)은 해설 전체에서, 빨간 형광펜(오답 보기)은 그 보기의 오답 해설에서 찾는다
    if (q.keys) {
      const all = [...q.explanation.correct, ...Object.values(q.explanation.wrong), ...q.explanation.notes].join('\n')
      for (const k of q.keys.stem) if (keyUnlinked(k, all)) linkWarns.push(`${q.order}번(${tag}) 노란 '${k}'`)
      for (const [l, ks] of Object.entries(q.keys.choices)) {
        if (q.answer.includes(l)) continue
        const w = q.explanation.wrong[l] ?? ''
        for (const k of ks) if (keyUnlinked(k, w)) linkWarns.push(`${q.order}번(${tag}) 빨간 ${l} '${k}'`)
      }
    }
    // 용어 뜻풀이: 문제 안에서 처음 나온 용어집 용어(tools/glossary.json) 뒤에 문맥에 맞는 (쉬운 뜻)이 있어야 한다. gloss-fill이 바꿀 줄을 경고
    {
      const g = processGlosses({ q: { correct: q.explanation.correct, wrong: q.explanation.wrong, answer: q.answer, choices: Object.fromEntries(q.choices.map((c) => [c.label, c.text])) }, book: glossary, context: [q.stem, ...q.choices.map((c) => c.text)].join('\n') })
      for (const m of g.changed) glossWarns.push(`${q.order}번(${tag}) ${m}`)
    }
    const pdfDiff = q.pdfAnswer.join() !== q.answer.join()
    if (pdfDiff && !q.mismatch) err(`${tag}: PDF 정답 ${q.pdfAnswer}와 다른데 mismatch 표시가 없음`)
    if (q.mismatch && q.mismatch.links.length === 0) err(`${tag}: PDF 정답과 다름 — 근거 링크가 없음`)
    for (const s of q.sections) if (!SECTIONS[s]) err(`${tag}: 없는 섹션 ${s}`)
    for (const img of [...q.images.map((i) => i.src), ...q.choices.flatMap((c) => (c.image ? [c.image] : []))]) {
      if (!existsSync(join(ROOT, 'public', img))) err(`${tag}: 그림 파일 없음 ${img}`)
    }
    const raw = src.raw[q.numbers[0] - 1]
    for (const u of raw.links) if (!q.links.some((l) => l.url === u)) err(`${tag}: PDF 해설 링크가 빠짐 ${u}`)
    const myText = [q.keys?.line ?? '', ...q.explanation.correct,...Object.values(q.explanation.wrong), ...q.explanation.notes].join('\n')
    // 보기 원문을 그대로 인용한 키워드는 PDF 표기라서 용어집 검사에서 뺀다
    let glossText = myText
    for (const k of Object.values(q.keys?.choices ?? {}).flat()) glossText = glossText.split(k).join(' ')
    for (const { alt, official } of alts) {
      if (glossText.includes(alt)) err(`${tag}: 해설에 "${alt}" → 용어집 표기 "${official}"로`)
    }
    if (/\bSMS\b/.test(myText) && /MFA/.test(myText) && !/지원(이)? 종료/.test(myText)) warns.push(`${tag}: SMS MFA는 지원 종료 안내 필요`)
  }

  // 3) 진행 상황
  const canon = canonicalNumbers(src.dup)
  const allow = (JSON.parse(readFileSync(join(ROOT, 'tools/duplicate-choices.json'), 'utf8')) as { allow: DupAllow[] }).allow
  for (const msg of crossQuestionDuplicates(bank.questions, allow)) err(msg)
  const retired = (JSON.parse(readFileSync(join(ROOT, 'tools/retired-services.json'), 'utf8')) as { services: RetiredService[] }).services
  for (const msg of missingRetiredNotes(bank.questions, retired)) err(msg)
  const done = bank.questions.length
  console.log(`PDF 문제 ${src.raw.length}개 (Q1~Q${PDF_TOTAL}) · 중복 합침 ${bank.mergedCount}개 → 고유 ${canon.length}개`)
  console.log(`해설 완료 ${done}/${canon.length} · 실전 세트 준비 ${bank.sets.filter((s) => s.ready).length}/${bank.sets.length}`)
  const mm = bank.questions.filter((q) => q.mismatch).map((q) => `Q${q.numbers.join('=')}`)
  const amb = bank.questions.filter((q) => q.ambiguous).map((q) => `Q${q.numbers.join('=')}`)
  console.log(`PDF 정답과 다름 (${mm.length}): ${mm.join(', ') || '없음'}`)
  console.log(`애매함 (${amb.length}): ${amb.join(', ') || '없음'}`)
  console.log(`키워드 완료 ${bank.questions.length - keysMissing.length}/${bank.questions.length}`)
  console.log(`키워드 없음으로 적은 곳 (${noKeyList.length}) — 정말 없는지 다시 확인할 목록`)
  for (const l of noKeyList) console.log(`  · ${l}`)
  console.log(`조각 키워드 경고 (${fragWarns.length}) — 조사·동사로 끝나는 보기 키워드, 핵심 이름으로 바꿀 후보`)
  for (const l of fragWarns) console.log(`  · ${l}`)
  console.log(`형광펜-해설 연결 경고 (${linkWarns.length}) — 실패 아님, 해설에 그 조건 설명이 있는지 확인할 목록`)
  for (const l of linkWarns) console.log(`  · ${l}`)
  console.log(`뜻풀이 경고 (${glossWarns.length}) — 처음 나온 용어 뒤에 (쉬운 뜻)이 없거나 문맥과 안 맞음, 용어집 tools/glossary.json · 고치기 npx tsx tools/gloss-fill.ts`)
  for (const l of glossWarns) console.log(`  · ${l}`)
  // 서비스 태그: 같은 서비스를 두 이름으로 태그하면 통계·오답노트 묶음이 쪼개진다 (tools/service-tags.ts)
  const allTags = new Set(bank.questions.flatMap((q) => q.services))
  for (const g of tagConflicts(allTags)) err(`서비스 태그 표기만 다른 같은 서비스: ${g.join(' / ')} → 하나로 통일 (tools/service-tags.ts)`)
  for (const q of bank.questions) for (const t of q.services) if (ALIASES[t]) err(`${q.order}번(Q${q.numbers[0]}): 서비스 태그 '${t}' → '${ALIASES[t]}'로 쓰기`)
  // 유형 분류: 첫 PDF 문제는 정답 핵심 서비스(core)로 유형을 정한다 (src/data/topics.ts CORE_RULES, 인프런 강사 분류)
  const coreMissing: string[] = []
  const coreUnknown: string[] = []
  for (const q of bank.questions) {
    if (q.source) continue // 새 기출은 인프런 분류(source)가 유형을 정한다
    if (!q.core?.length) { coreMissing.push(`${q.order}번(Q${q.numbers[0]})`); continue }
    for (const c of q.core) if (!q.services.includes(c)) err(`${q.order}번(Q${q.numbers[0]}): 핵심 서비스 '${c}'가 services 태그에 없음`)
    const unknown = q.core.filter((c) => !topicOfService(c))
    if (unknown.length === q.core.length) coreUnknown.push(`${q.order}번(Q${q.numbers[0]}) ${unknown.join(', ')} → 섹션으로 대신`)
  }
  for (const m of coreMissing) err(`${m}: 정답 핵심 서비스(core)가 없음`)
  // core가 데이터 저장소·호출하는 쪽(S3·Lambda·DynamoDB) 하나뿐인데 정답 문장에 다른 규칙 표 서비스가 더 나오면 core를 잘못 골랐을 수 있다
  const STORE_ONLY = new Set(['Amazon S3', 'AWS Lambda', 'Amazon DynamoDB'])
  const KO: Record<string, RegExp> = { 'Amazon RDS Proxy': /RDS 프록시/, 'VPC 엔드포인트': /엔드포인트/, 'Amazon SQS': /대기열/, 'Amazon SQS FIFO': /FIFO/, 'S3 미리 서명된 URL': /사전 지정 URL|사전 서명/, 'AWS Budgets': /예산/, 'Savings Plans': /Savings Plan/ }
  const coreSuspect: string[] = []
  for (const q of bank.questions) {
    if (q.source || q.core?.length !== 1 || !STORE_ONLY.has(q.core[0])) continue
    const ans = q.choices.filter((c) => q.answer.includes(c.label)).map((c) => c.text).join(' ')
    const short = (t: string) => t.replace(/^(Amazon|AWS)\s+/, '').replace(/\s*\(.*\)$/, '')
    const more = q.services.filter((t) => !STORE_ONLY.has(t) && topicOfService(t) && (ans.includes(short(t)) || ans.includes(short(t).split(' ').slice(0, 2).join(' ')) || KO[t]?.test(ans)))
    if (more.length) coreSuspect.push(`${q.order}번(Q${q.numbers[0]}) core ${q.core[0]} · 정답 문장에 ${more.join(', ')}`)
  }
  console.log(`핵심 서비스 확인 경고 (${coreSuspect.length}) — core가 S3·Lambda·DynamoDB 하나뿐인데 정답 문장에 다른 서비스가 더 나옴 (정답이 실제로 만들거나 설정하는 서비스인지 확인)`)
  for (const l of coreSuspect) console.log(`  · ${l}`)
  console.log(`유형 규칙 경고 (${coreUnknown.length}) — 핵심 서비스가 규칙 표에 없어 섹션으로 유형을 대신한 문제 (src/data/topics.ts CORE_RULES에 추가 검토)`)
  for (const l of coreUnknown) console.log(`  · ${l}`)
  const remaining = canon.filter((n) => !src.authored.has(n))
  if (remaining.length) console.log(`남은 문제: Q${remaining[0]}부터 ${remaining.length}개`)
  report()
}

const report = () => {
  for (const w of warns) console.log(`  참고: ${w}`)
  if (errors.length) {
    for (const e of errors) console.log(`  ✕ ${e}`)
    console.log(`오류 ${errors.length}개`)
    process.exit(1)
  }
  console.log('문제 없음')
}

main()
