/**
 * 해설 용어 뜻풀이 (tools/glossary.json).
 *
 * 한 문제 안에서 용어집 용어가 처음 나올 때 바로 뒤에 "(쉬운 뜻)"이 있어야 한다.
 * - 읽는 순서: 보기 A부터 차례로, 오답 보기는 그 오답 해설, 첫 정답 보기 자리에 정답 해설 전체
 * - 괄호 안 글은 뜻풀이로 보고 용어를 찾지 않는다
 * - 굵은 글씨·따옴표 인용·형광펜 키워드 안의 용어는 그 덩어리 뒤에 뜻풀이를 붙인다 (덩어리를 깨면 형광펜·인용 검사가 깨짐)
 * - 굵은 용어 뒤에 이미 (뜻)이 있으면 그 안의 용어는 모두 풀린 것으로 본다
 *
 * processGlosses(fix=true): 빠진 뜻풀이를 넣은 새 줄 (tools/gloss-fill.ts)
 * processGlosses(fix=false): 빠진 곳 목록 (tools/check-data.ts 경고)
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export interface GlossEntry { gloss: string; aliases?: string[] }
export interface Glossary { terms: Record<string, GlossEntry> }
export interface Variant { text: string; canon: string; gloss: string }

export function loadGlossary(root: string): Variant[] {
  const g = JSON.parse(readFileSync(join(root, 'tools/glossary.json'), 'utf8')) as Glossary
  const out: Variant[] = []
  for (const [canon, e] of Object.entries(g.terms)) {
    for (const text of [canon, ...(e.aliases ?? [])]) out.push({ text, canon, gloss: e.gloss })
  }
  return out.sort((a, b) => b.text.length - a.text.length)
}

const WORD = /[A-Za-z0-9\-@]/
const ALNUM = /[A-Za-z0-9]/
interface Hit { start: number; end: number; v: Variant }

/** 괄호 밖에서 용어를 긴 것부터 겹치지 않게 찾는다 */
export function findTerms(text: string, vs: Variant[]): Hit[] {
  const taken = new Array<boolean>(text.length).fill(false)
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') depth++
    if (depth > 0) taken[i] = true
    if (text[i] === ')') depth = Math.max(0, depth - 1)
  }
  const hits: Hit[] = []
  for (const v of vs) {
    let from = 0
    for (;;) {
      const i = text.indexOf(v.text, from)
      if (i < 0) break
      from = i + 1
      const j = i + v.text.length
      if (ALNUM.test(v.text[0]) && i > 0 && WORD.test(text[i - 1])) continue
      if (ALNUM.test(v.text[v.text.length - 1]) && j < text.length && WORD.test(text[j])) continue
      let free = true
      for (let k = i; k < j; k++) if (taken[k]) { free = false; break }
      if (!free) continue
      for (let k = i; k < j; k++) taken[k] = true
      hits.push({ start: i, end: j, v })
    }
  }
  return hits.sort((a, b) => a.start - b.start)
}

interface Span { start: number; end: number; kind: 'bold' | 'quote' | 'key' }

/** 깨면 안 되는 덩어리: **굵게**, '인용', 형광펜 키워드 */
function protectedSpans(text: string, keys: string[]): Span[] {
  const raw: Span[] = []
  for (const m of text.matchAll(/\*\*(.+?)\*\*/g)) raw.push({ start: m.index, end: m.index + m[0].length, kind: 'bold' })
  for (const m of text.matchAll(/'[^'\n]+'/g)) raw.push({ start: m.index, end: m.index + m[0].length, kind: 'quote' })
  for (const k of keys) {
    if (!k) continue
    let from = 0
    for (;;) {
      const i = text.indexOf(k, from)
      if (i < 0) break
      raw.push({ start: i, end: i + k.length, kind: 'key' })
      from = i + k.length
    }
  }
  raw.sort((a, b) => a.start - b.start || b.end - a.end)
  const out: Span[] = []
  for (const s of raw) {
    const last = out[out.length - 1]
    if (last && s.start < last.end) {
      if (s.end > last.end) last.end = s.end
      if (s.kind === 'bold') last.kind = 'bold'
    } else out.push({ ...s })
  }
  return out
}

/** 덩어리 안 용어들로 뜻풀이 한 개를 만든다: 하나면 뜻만, "A + B" 꼴이면 뜻끼리 +, 그 밖엔 "용어: 뜻 / 용어: 뜻" */
function compose(spanText: string, hits: Hit[]): string {
  const uniq: Hit[] = []
  for (const h of hits) if (!uniq.some((u) => u.v.canon === h.v.canon)) uniq.push(h)
  if (uniq.length === 1) return uniq[0].v.gloss
  const inner = spanText.replace(/^\*\*|\*\*$/g, '').replace(/^'|'$/g, '')
  const parts = inner.split(/\s*\+\s*/)
  if (parts.length === uniq.length && parts.every((p, i) => p.includes(uniq[i].v.text))) return uniq.map((u) => u.v.gloss).join(' + ')
  return uniq.map((u) => `${u.v.text}: ${u.v.gloss}`).join(' / ')
}

export interface GlossLines { correct: string[]; wrong: Record<string, string>; answer: string[] }
export interface GlossResult {
  correct: string[]
  wrong: Record<string, string>
  /** 새로 뜻풀이를 넣은 줄 수 */
  added: number
  /** 용어집과 다른 뜻풀이를 용어집 값으로 맞춘 줄 수 */
  unified: number
  /** 뜻풀이가 빠진 첫 등장 */
  missing: string[]
}

/** 보기 순서대로 해설 줄을 돌며 뜻풀이를 검사하거나(fix=false) 넣는다(fix=true) */
/** 줄마다 칠해지는 형광펜 키워드: 문제 글 키워드 + (정답 해설이면 정답 보기, 오답 해설이면 그 보기) 키워드 */
export interface GlossKeys { stem: string[]; choices: Record<string, string[]> }

export function processGlosses(q: GlossLines, marks: GlossKeys, vs: Variant[], fix: boolean): GlossResult {
  const labels = [...new Set([...q.answer, ...Object.keys(q.wrong)])].sort()
  const firstAnswer = [...q.answer].sort()[0]
  const done = new Set<string>()
  const correct = [...q.correct]
  const wrong = { ...q.wrong }
  let added = 0
  let unified = 0
  const missing: string[] = []
  const exact = new Map(vs.map((v) => [v.text, v]))

  const doLine = (input: string, where: string, keys: string[]): string => {
    let line = input
    // 굵은 용어가 용어집 용어 그대로면 뜻풀이도 용어집 값으로 맞춘다 (915문제 같은 뜻풀이)
    const bm = line.match(/^\*\*(.+?)\*\*\(([^()]*)\)/)
    const ex = bm ? exact.get(bm[1]) : undefined
    if (fix && bm && ex && bm[2] !== ex.gloss) {
      line = `**${bm[1]}**(${ex.gloss})` + line.slice(bm[0].length)
      unified++
    }
    const spans = protectedSpans(line, keys)
    const hits = findTerms(line, vs)
    const inserts: Array<{ at: number; text: string }> = []
    const handled = new Set<Span>()
    for (const h of hits) {
      if (done.has(h.v.canon)) continue
      const sp = spans.find((s) => h.start < s.end && h.end > s.start)
      if (sp) {
        if (handled.has(sp)) continue
        handled.add(sp)
        const inSpan = hits.filter((x) => x.start < sp.end && x.end > sp.start)
        const fresh = inSpan.filter((x) => !done.has(x.v.canon))
        for (const x of inSpan) done.add(x.v.canon)
        if (line[sp.end] === '(') continue
        const todo = sp.kind === 'bold' ? inSpan : fresh
        if (!fix) missing.push(`${where} '${todo.map((x) => x.v.text).join("', '")}'`)
        else inserts.push({ at: sp.end, text: `(${compose(line.slice(sp.start, sp.end), todo)})` })
        continue
      }
      done.add(h.v.canon)
      if (line[h.end] === '(') continue
      if (!fix) missing.push(`${where} '${h.v.text}'`)
      else inserts.push({ at: h.end, text: `(${h.v.gloss})` })
    }
    for (const ins of inserts.sort((a, b) => b.at - a.at)) line = line.slice(0, ins.at) + ins.text + line.slice(ins.at)
    if (inserts.length) added++
    return line
  }

  for (const l of labels) {
    if (l === firstAnswer) {
      const keys = [...marks.stem, ...q.answer.flatMap((a) => marks.choices[a] ?? [])]
      correct.forEach((c, i) => { correct[i] = doLine(c, `정답 ${i + 1}줄`, keys) })
    } else if (wrong[l] !== undefined) wrong[l] = doLine(wrong[l], `오답 ${l}`, [...marks.stem, ...(marks.choices[l] ?? [])])
  }
  return { correct, wrong, added, unified, missing }
}
