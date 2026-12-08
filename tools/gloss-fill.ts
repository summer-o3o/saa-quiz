/**
 * 해설 뜻풀이를 tools/glossary.json으로 다시 만든다 (tools/authored/*.json을 고침).
 * 용어집에서 만든 뜻풀이는 지우고 문맥에 맞게 다시 넣고, 사람이 쓴 뜻풀이는 남긴다. 규칙은 tools/gloss.ts.
 * 문맥(문제 글·보기)은 public/data/questions.json에서 읽으니 먼저 npm run data.
 * 넣은 뒤 npm run check:data로 "뜻풀이 경고 (0)"을 확인한다.
 *
 * 사용: npx tsx tools/gloss-fill.ts [--dry]
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from './build-data.ts'
import { loadGlossary, processGlosses } from './gloss.ts'

interface AuthoredQ { answer: string[]; correct: string[]; wrong: Record<string, string> }
interface BankQ { numbers: number[]; stem: string; choices: Array<{ label: string; text: string }> }

const dry = process.argv.includes('--dry')
const book = loadGlossary(ROOT)
const bank = JSON.parse(readFileSync(join(ROOT, 'public/data/questions.json'), 'utf8')) as { questions: BankQ[] }
const ctx = new Map<number, string>()
const chs = new Map<number, Record<string, string>>()
for (const q of bank.questions) for (const n of q.numbers) {
  ctx.set(n, [q.stem, ...q.choices.map((c) => c.text)].join('\n'))
  chs.set(n, Object.fromEntries(q.choices.map((c) => [c.label, c.text])))
}
const dir = join(ROOT, 'tools/authored')
const samples: string[] = []
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  const p = join(dir, f)
  const data = JSON.parse(readFileSync(p, 'utf8')) as Record<string, AuthoredQ | string>
  for (const [n, q] of Object.entries(data)) {
    if (typeof q !== 'object') continue
    const r = processGlosses({ q: { ...q, choices: chs.get(Number(n)) }, book, context: ctx.get(Number(n)) ?? '' })
    const before = [...q.correct, ...Object.values(q.wrong)]
    const after = [...r.correct, ...Object.values(r.wrong)]
    before.forEach((b, i) => { if (b !== after[i]) samples.push(`Q${n}\n  전: ${b}\n  후: ${after[i]}`) })
    q.correct = r.correct
    q.wrong = r.wrong
  }
  if (!dry) writeFileSync(p, JSON.stringify(data, null, 2) + '\n')
}
writeFileSync(join(ROOT, 'tools/raw/gloss-diff.txt'), samples.join('\n') + '\n')
console.log(`바뀐 줄 ${samples.length} (전/후: tools/raw/gloss-diff.txt)`)
