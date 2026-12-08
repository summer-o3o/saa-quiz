/** 문장에서 한글 글자 비율 (한글 ÷ (한글+영문)). 영어 원문 그대로 남은 문제를 찾는 데 쓴다. */
export const hangulRatio = (s: string): number => {
  const letters = s.match(/[A-Za-z가-힣]/g)?.length ?? 0
  const hangul = s.match(/[가-힣]/g)?.length ?? 0
  return letters === 0 ? 1 : hangul / letters
}

export interface DupAllow {
  /** 같은 보기를 쓰는 문제 id들 (예: ["q595", "q720"]) */
  ids: string[]
  /** 확인한 사유 */
  reason: string
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

/**
 * 다른 문제의 보기와 똑같은 문장(20자 이상)을 찾는다.
 * 비슷한 문제끼리 보기를 같이 쓰는 경우는 tools/duplicate-choices.json 에 사유와 함께 적어 둔다(거기 있는 문제끼리는 통과).
 */
export const crossQuestionDuplicates = (
  questions: Array<{ id: string; choices: Array<{ label: string; text: string }> }>,
  allow: DupAllow[],
): string[] => {
  const where = new Map<string, Array<{ id: string; label: string }>>()
  for (const q of questions)
    for (const c of q.choices) {
      const t = norm(c.text)
      if (t.length < 20) continue
      const list = where.get(t) ?? []
      list.push({ id: q.id, label: c.label })
      where.set(t, list)
    }
  const out: string[] = []
  for (const [t, list] of where) {
    const ids = [...new Set(list.map((x) => x.id))]
    if (ids.length < 2) continue
    const ok = allow.some((a) => ids.every((id) => a.ids.includes(id)))
    if (!ok)
      out.push(`다른 문제와 똑같은 보기: ${list.map((x) => `Q${x.id.slice(1)} ${x.label}`).join(', ')} — "${t.slice(0, 40)}…"`)
  }
  return out
}
