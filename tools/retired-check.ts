export interface RetiredService {
  name: string
  /** 문제·보기에서 찾을 이름 (정규식, 대소문자 무시) */
  pattern: string
  /** notes에 들어 있어야 하는 글자 */
  noteMatch: string
  /** 빠졌을 때 넣을 표준 문구 */
  note: string
}

interface Q {
  id: string
  stem: string
  choices: Array<{ text: string }>
  original?: { stem: string; choices: Array<{ text: string }> }
  explanation: { notes: string[] }
}

/** 문제나 보기(번역 전 원문 포함)에 종료·변경 서비스가 나오는데 notes에 참고 줄이 없는 곳을 찾는다. 목록: tools/retired-services.json */
export const missingRetiredNotes = (questions: Q[], services: RetiredService[]): string[] => {
  const out: string[] = []
  for (const q of questions) {
    const text = [q.stem, ...q.choices.map((c) => c.text), q.original?.stem ?? '', ...(q.original?.choices ?? []).map((c) => c.text)].join(' ')
    for (const s of services) {
      if (!new RegExp(s.pattern, 'i').test(text)) continue
      if (!q.explanation.notes.some((n) => n.includes(s.noteMatch)))
        out.push(`Q${q.id.slice(1)}: "${s.name}"가 나오는데 notes에 참고 줄이 없음 (tools/retired-services.json의 note 문구를 추가)`)
    }
  }
  return out
}
