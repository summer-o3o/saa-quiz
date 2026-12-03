/** 작성용: PDF 원문을 짧게 보여 준다. 사용: npx tsx tools/show.ts 1 20 */
import { readFileSync } from 'node:fs'
import { normalizeText } from '../src/data/normalize.ts'
import type { RawQuestion } from './build-data.ts'
const raw = JSON.parse(readFileSync(new URL('./raw/raw.json', import.meta.url), 'utf8')) as RawQuestion[]
const [a, b] = process.argv.slice(2).map(Number)
for (let n = a; n <= (b || a); n++) {
  const q = raw[n - 1]
  console.log(`\n## Q${n} [PDF ${q.answer.join(',')}]${q.images.length ? ' (그림)' : ''}`)
  console.log(normalizeText(q.stem))
  for (const c of q.choices) console.log(`${c.label}. ${normalizeText(c.text)}`)
  if (q.links.length) console.log('links:', q.links.join(' '))
}
