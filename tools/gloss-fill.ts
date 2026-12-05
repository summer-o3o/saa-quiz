/**
 * 해설에 빠진 용어 뜻풀이를 tools/glossary.json에서 가져와 넣는다 (tools/authored/*.json을 고침).
 * 규칙은 tools/gloss.ts. 넣은 뒤 npm run check:data로 "뜻풀이 빠짐 경고 (0)"을 확인한다.
 *
 * 사용: npx tsx tools/gloss-fill.ts [--dry]
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from './build-data.ts'
import { loadGlossary, processGlosses } from './gloss.ts'

interface AuthoredQ { answer: string[]; correct: string[]; wrong: Record<string, string>; marks?: Record<string, string[]> }

const dry = process.argv.includes('--dry')
const vs = loadGlossary(ROOT)
const dir = join(ROOT, 'tools/authored')
let added = 0
let unified = 0
const samples: string[] = []
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  const p = join(dir, f)
  const data = JSON.parse(readFileSync(p, 'utf8')) as Record<string, AuthoredQ | string>
  for (const [n, q] of Object.entries(data)) {
    if (typeof q !== 'object') continue
    const { stem = [], ...choices } = q.marks ?? {}
    const r = processGlosses(q, { stem, choices }, vs, true)
    added += r.added
    unified += r.unified
    const before = [...q.correct, ...Object.values(q.wrong)]
    const after = [...r.correct, ...Object.values(r.wrong)]
    before.forEach((b, i) => { if (b !== after[i]) samples.push(`Q${n}\n  전: ${b}\n  후: ${after[i]}`) })
    q.correct = r.correct
    q.wrong = r.wrong
  }
  if (!dry) writeFileSync(p, JSON.stringify(data, null, 2) + '\n')
}
writeFileSync(join(ROOT, 'tools/raw/gloss-diff.txt'), samples.join('\n') + '\n')
console.log(`뜻풀이 넣은 줄 ${added} · 용어집 값으로 맞춘 줄 ${unified} · 바뀐 줄 ${samples.length} (전/후: tools/raw/gloss-diff.txt)`)
