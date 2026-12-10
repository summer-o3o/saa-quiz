/**
 * tools/raw/raw.json(첫 PDF 원문 Q1~Q725) + tools/raw/raw2.json(새 기출 PDF 원문 Q726~) + tools/duplicates.json + tools/authored/*.json(직접 쓴 정답 판단·해설)
 * → public/data/questions.json
 *
 * 사용: npm run data
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'
import { QuestionBankSchema, type Question, type QuestionBank } from '../src/data/schema.ts'
import { normalizeText } from '../src/data/normalize.ts'
import { mixedSets } from '../src/shared/logic/examSets.ts'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const SET_SIZE = 65
/** 첫 PDF(자격증 기출.pdf)의 문제 수 */
export const FIRST_PDF_TOTAL = 725
/** 새 기출 PDF(기출2 200문제)까지 합친 PDF 번호 끝 (Q726~Q925는 새 문제) */
export const PDF_TOTAL = 925
export const NEW_FROM = FIRST_PDF_TOTAL + 1

export interface RawQuestion {
  number: number
  label: number
  page: number
  stem: string
  choices: { label: string; text: string }[]
  answer: string[]
  sourceUrl: string | null
  pdfExplanation: string[]
  links: string[]
  images: { src: string; where: string; page: number; w: number; h: number; choice?: string }[]
  /** 새 기출 PDF 문제만: 원래 위치 (예: "기출2 AWS S3 문제 1") */
  source?: string
}

export const AuthoredSchema = z.object({
  answer: z.array(z.string().regex(/^[A-H]$/)).min(1),
  correct: z.array(z.string()).min(1),
  wrong: z.record(z.string(), z.string()),
  services: z.array(z.string()).min(1),
  /** 정답 핵심 서비스 1~2개 (유형 분류용, 첫 PDF 문제는 필수) */
  core: z.array(z.string()).optional(),
  sections: z.array(z.number().int()).min(1),
  notes: z.array(z.string()).optional(),
  /** 키워드 요약 한 줄 (문제 키워드 → 정답 키워드) */
  key: z.string().optional(),
  /** 형광펜 키워드: stem은 문제 글, A~H는 그 보기 글에서 글자 그대로 */
  marks: z.record(z.string(), z.array(z.string())).optional(),
  /** 정말 키워드가 없을 때만: 'stem' 또는 보기 라벨 → 없는 이유 */
  noKeys: z.record(z.string(), z.string()).optional(),
  mismatch: z.string().optional(),
  mismatchLinks: z.array(z.string()).optional(),
  ambiguous: z.string().optional(),
  retired: z.string().optional(),
  legacy: z.boolean().optional(),
  links: z.array(z.string()).optional(),
  fixes: z.array(z.tuple([z.string(), z.string()])).optional(),
  /** 풀이 길잡이 (tools/authored-solve에서 합침): 문제 한 줄 요약 */
  gist: z.string().optional(),
  /** 풀이 길잡이: 보기마다 한 줄 ("B: 이유", 보기 수만큼, 오답 먼저 → 정답 마지막) */
  steps: z.array(z.string()).optional(),
  /** 정답 여럿일 때 correct 줄마다 붙일 정답 보기 ('*'=공통). 자동 나누기가 틀릴 때만 */
  correctFor: z.array(z.string().regex(/^([A-H]|\*)$/)).optional(),
  /** 정답 여럿일 때 🔑 규칙마다 붙일 정답 보기 ('*'=공통). 자동 나누기가 틀릴 때만 */
  keyFor: z.array(z.string().regex(/^([A-H]|\*)$/)).optional(),
  /** PDF 해설이 다른 문제 것으로 잘못 붙었을 때 덮어쓰기 (빈 배열이면 PDF 해설을 안 보임) */
  pdfExplanation: z.array(z.string()).optional(),
  /** 보기가 그림이라 글자로 안 뽑힐 때, 그림에서 옮겨 적은 코드(JSON 등). 화면에서 코드 블록으로 보인다. */
  choiceCode: z.record(z.string(), z.string()).optional(),
  /** PDF 문제·보기가 영어 원문일 때의 한국어 번역. 원문은 original로 따로 보관된다. */
  translation: z.object({ stem: z.string(), choices: z.record(z.string(), z.string()) }).optional(),
})
export type Authored = z.infer<typeof AuthoredSchema>

export interface Duplicates {
  groups: number[][]
  notes: Record<string, string>
}

export interface Sources {
  raw: RawQuestion[]
  dup: Duplicates
  authored: Map<number, Authored>
  authoredFiles: Record<string, number[]>
}

export const loadSources = (): Sources => {
  const rawPath = join(ROOT, 'tools/raw/raw.json')
  if (!existsSync(rawPath)) {
    throw new Error('tools/raw/raw.json 이 없어요. 먼저 `npm run extract` 를 실행하세요.')
  }
  const raw2Path = join(ROOT, 'tools/raw/raw2.json')
  if (!existsSync(raw2Path)) {
    throw new Error('tools/raw/raw2.json 이 없어요. 먼저 `npm run extract` 를 실행하세요.')
  }
  const raw = [
    ...(JSON.parse(readFileSync(rawPath, 'utf8')) as RawQuestion[]),
    ...(JSON.parse(readFileSync(raw2Path, 'utf8')) as RawQuestion[]),
  ]
  const dup = JSON.parse(readFileSync(join(ROOT, 'tools/duplicates.json'), 'utf8')) as Duplicates
  const authored = new Map<number, Authored>()
  const authoredFiles: Record<string, number[]> = {}
  const dir = join(ROOT, 'tools/authored')
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []
  for (const f of files) {
    const obj = JSON.parse(readFileSync(join(dir, f), 'utf8')) as Record<string, unknown>
    authoredFiles[f] = []
    for (const [k, v] of Object.entries(obj)) {
      if (k.startsWith('_')) continue
      const n = Number(k)
      const parsed = AuthoredSchema.safeParse(v)
      if (!parsed.success) {
        throw new Error(`${f} Q${k}: 형식 오류\n${z.prettifyError(parsed.error)}`)
      }
      if (authored.has(n)) throw new Error(`${f} Q${k}: 다른 파일에 이미 있음`)
      authored.set(n, parsed.data)
      authoredFiles[f].push(n)
    }
  }
  mergeSolveGuides(authored)
  return { raw, dup, authored, authoredFiles }
};

/** 길잡이 한 줄: "B: 이유" (보기 라벨 + 그 보기를 거르거나 고르는 이유) */
const STEP_LINE = /^[A-J]: .{4,}$/s
const SolveSchema = z.object({ gist: z.string().min(4), steps: z.array(z.string().regex(STEP_LINE, '"B: 이유" 형식이어야 함')).min(2) })

/** "B: 이유" → { label, text } */
const parseStep = (line: string) => ({ label: line.slice(0, 1), text: line.slice(3) })

/** tools/authored-solve/*.json(문제 번호 → 요약·고르는 순서)을 authored에 합친다 */
const mergeSolveGuides = (authored: Map<number, Authored>) => {
  const dir = join(ROOT, 'tools/authored-solve')
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []
  for (const f of files) {
    const obj = JSON.parse(readFileSync(join(dir, f), 'utf8')) as Record<string, unknown>
    for (const [k, v] of Object.entries(obj)) {
      const a = authored.get(Number(k))
      if (!a) throw new Error(`authored-solve/${f} Q${k}: authored에 없는 문제`)
      const parsed = SolveSchema.safeParse(v)
      if (!parsed.success) throw new Error(`authored-solve/${f} Q${k}: 형식 오류\n${z.prettifyError(parsed.error)}`)
      Object.assign(a, parsed.data)
    }
  }
}

/** PDF 번호 → 대표 번호 */
export const canonicalMap = (dup: Duplicates): Map<number, number> => {
  const m = new Map<number, number>()
  for (const g of dup.groups) for (const n of g) m.set(n, g[0])
  return m
};

/** 중복을 합친 뒤의 대표 번호 목록 (PDF 순서) */
export const canonicalNumbers = (dup: Duplicates): number[] => {
  const cm = canonicalMap(dup)
  const out: number[] = []
  for (let n = 1; n <= PDF_TOTAL; n++) if ((cm.get(n) ?? n) === n) out.push(n)
  return out
}

const membersOf = (dup: Duplicates, n: number): number[] => {
  return dup.groups.find((g) => g[0] === n) ?? [n]
}

const sameSet = (a: string[], b: string[]) => {
  return a.length === b.length && [...a].sort().join() === [...b].sort().join()
}

const applyFixes = (s: string, fixes: Authored['fixes']) => {
  let out = s
  for (const [from, to] of fixes ?? []) out = out.split(from).join(to)
  return out
}

/** 형광펜 키워드 (key·marks를 쓴 문제만) */
const keysOf = (a: Authored, choices: readonly { label: string }[]) => {
  if (!a.key || !a.marks) return {}
  const marks = a.marks
  const keys = {
    line: a.key,
    stem: marks.stem ?? [],
    choices: Object.fromEntries(choices.map((c) => [c.label, marks[c.label] ?? []])),
    ...(a.noKeys ? { none: a.noKeys } : {}),
    ...(a.keyFor ? { lineFor: a.keyFor } : {}),
  }
  return { keys }
}

export const buildQuestion = ({ src, n, order }: { src: Sources; n: number; order: number }): Question => {
  const a = src.authored.get(n)!
  const members = membersOf(src.dup, n)
  const r = src.raw[n - 1]
  const fix = (s: string) => applyFixes(normalizeText(s), a.fixes)

  const choiceImages = new Map(r.images.filter((i) => i.choice).map((i) => [i.choice!, i.src]))
  const choices = r.choices.map((c) => ({
    label: c.label,
    text: a.translation?.choices[c.label] ?? fix(c.text),
    ...(a.choiceCode?.[c.label] ? { code: a.choiceCode[c.label] } : {}),
    ...(choiceImages.has(c.label) ? { image: choiceImages.get(c.label) } : {}),
  }))
  const images = r.images.filter((i) => !i.choice).map((i) => ({ src: i.src, w: i.w, h: i.h }))

  const linkSet: string[] = []
  for (const m of members) for (const u of src.raw[m - 1].links) if (!linkSet.includes(u)) linkSet.push(u)
  for (const u of a.links ?? []) if (!linkSet.includes(u)) linkSet.push(u)

  const pdfAnswer = r.answer
  const memberAnswers = members.map((m) => ({ m, ans: src.raw[m - 1].answer }))
  const differing = memberAnswers.filter((x) => !sameSet(x.ans, a.answer))
  let mismatch: Question['mismatch']
  if (differing.length > 0) {
    if (!a.mismatch) throw new Error(`Q${n}: 정답(${a.answer})이 PDF 정답(${differing.map((d) => `Q${d.m}=${d.ans}`)})과 다른데 mismatch 이유가 없어요`)
    mismatch = {
      pdfAnswer: differing[0].ans,
      reason: a.mismatch,
      links: (a.mismatchLinks ?? []).map((url) => ({ url })),
    }
  }

  const pdfExplanation: string[] = []
  if (a.pdfExplanation) pdfExplanation.push(...a.pdfExplanation)
  else {
    for (const m of members) {
      const ex = src.raw[m - 1].pdfExplanation
      if (m !== n && ex.length) pdfExplanation.push(`(Q${m} 해설)`)
      pdfExplanation.push(...ex)
    }
  }

  const legacy = a.legacy ?? members.some((m) => (src.raw[m - 1].sourceUrl ?? '').toLowerCase().includes('c02'))
  const wrong: Record<string, string> = {}
  for (const c of choices) if (!a.answer.includes(c.label) && a.wrong[c.label]) wrong[c.label] = a.wrong[c.label]

  return {
    id: `q${n}`,
    order,
    numbers: members,
    stem: a.translation ? a.translation.stem : fix(r.stem),
    ...(r.source ? { source: r.source } : {}),
    ...(a.translation
      ? { original: { stem: fix(r.stem), choices: r.choices.map((c) => ({ label: c.label, text: fix(c.text) })) } }
      : {}),
    choices,
    images,
    pick: a.answer.length,
    answer: [...a.answer].sort(),
    pdfAnswer,
    ...(mismatch ? { mismatch } : {}),
    ...(a.ambiguous ? { ambiguous: a.ambiguous } : {}),
    explanation: { correct: a.correct, wrong, notes: a.notes ?? [], ...(a.correctFor ? { correctFor: a.correctFor } : {}), ...(a.gist ? { gist: a.gist, steps: (a.steps ?? []).map(parseStep) } : {}) },
    ...keysOf(a, choices),
    links: linkSet.map((url) => ({ url })),
    pdfExplanation,
    ...(r.sourceUrl ? { sourceUrl: r.sourceUrl } : {}),
    services: a.services,
    ...(a.core ? { core: a.core } : {}),
    sections: a.sections,
    flags: { legacy, ...(a.retired ? { retired: a.retired } : {}), ...(n >= NEW_FROM ? { new: true } : {}) },
  }
}

export const buildBank = (src: Sources): QuestionBank => {
  const canon = canonicalNumbers(src.dup)
  const questions: Question[] = []
  canon.forEach((n, i) => {
    if (src.authored.has(n)) questions.push(buildQuestion({ src, n, order: i + 1 }))
  })
  // 실제 시험처럼 유형이 고르게 섞인 세트 (src/logic/examSets.ts). 해설 안 된 문제가 있으면 그 세트는 준비 안 됨
  const missing = canon.filter((n) => !src.authored.has(n)).map((n) => ({ id: `q${n}`, sections: [] as number[] }))
  const sets = mixedSets([...questions, ...missing], SET_SIZE).map((chunk, i) => {
    const ids = chunk.map((q) => q.id)
    const ready = ids.length === SET_SIZE && ids.every((id) => src.authored.has(Number(id.slice(1))))
    return { no: i + 1, ids, ready }
  })
  const hash = createHash('sha256').update(JSON.stringify(questions)).digest('hex').slice(0, 8)
  const bank: QuestionBank = {
    version: `${questions.length}-${hash}`,
    generatedAt: new Date().toISOString(),
    pdfTotal: PDF_TOTAL,
    uniqueTotal: canon.length,
    mergedCount: PDF_TOTAL - canon.length,
    questions,
    sets,
  }
  return QuestionBankSchema.parse(bank)
}

const main = () => {
  const src = loadSources()
  const bank = buildBank(src)
  const out = join(ROOT, 'public/data/questions.json')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, JSON.stringify(bank))
  const ready = bank.sets.filter((s) => s.ready).length
  console.log(
    `questions.json: ${bank.questions.length}/${bank.uniqueTotal}문제 (PDF ${bank.pdfTotal}, 중복 합침 ${bank.mergedCount}) · 실전 세트 ${ready}/${bank.sets.length} 준비 · 버전 ${bank.version}`,
  )
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
