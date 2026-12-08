import type { Question } from '../../../data/schema'

/** 검색: "123", "Q123" → PDF 번호 / 서비스 이름·태그 / 문장 속 낱말 */
export const searchQuestions = (questions: Question[], query: string): Question[] => {
  const s = query.trim().toLowerCase()
  if (!s) return []
  const num = s.match(/^q?\s*(\d{1,3})$/)
  if (num) {
    const n = Number(num[1])
    return questions.filter((q) => q.numbers.includes(n))
  }
  const words = s.split(/\s+/)
  const score = (q: Question) => {
    const tags = [...q.services, ...q.sections.map((x) => `섹션 ${x}`)].join(' ').toLowerCase()
    const text = `${q.stem} ${q.choices.map((c) => c.text).join(' ')}`.toLowerCase()
    let sc = 0
    for (const w of words) {
      if (tags.includes(w)) sc += 3
      else if (text.includes(w)) sc += 1
      else return 0
    }
    return sc
  }
  return questions
    .map((q) => ({ q, sc: score(q) }))
    .filter((x) => x.sc > 0)
    .sort((a, b) => b.sc - a.sc || a.q.order - b.q.order)
    .map((x) => x.q)
}
