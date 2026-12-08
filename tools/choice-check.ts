/**
 * 보기 내용 검사: 빈 보기, 3자 미만 보기, 같은 내용의 보기.
 * 그림만 있는 보기도 "빈 보기"로 본다(그림에서 옮겨 적은 code를 authored choiceCode로 넣어야 함).
 */
export const choiceProblems = (choices: Array<{ label: string; text: string; code?: string }>): string[] => {
  const out: string[] = []
  const seen = new Map<string, string>()
  for (const c of choices) {
    const body = `${c.text} ${c.code ?? ''}`.replace(/\s+/g, ' ').trim()
    if (!body) out.push(`보기 ${c.label}가 비어 있음 (그림 보기면 authored choiceCode에 옮겨 적기)`)
    else if (body.length < 3) out.push(`보기 ${c.label}가 3자 미만 ("${body}")`)
    if (body) {
      const prev = seen.get(body)
      if (prev) out.push(`보기 ${prev}와 ${c.label}의 내용이 같음`)
      else seen.set(body, c.label)
    }
  }
  return out
}
