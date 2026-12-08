import type { Question } from '../../../data/schema.ts'
import { topicsOf, TOPICS } from '../../../data/topics.ts'
import type { NoteEntry } from '../../../shared/logic/progress.ts'

export type NoteSort = 'count' | 'recent' | 'topic' | 'service'
export type NoteTab = 'active' | 'grad'
export type NoteRowData = { q: Question; e: NoteEntry }
export type NoteGroup = { name: string; rows: NoteRowData[] }

export const NOTE_SORT_OPTIONS: readonly { value: NoteSort; label: string }[] = [
  { value: 'count', label: '많이 틀린 순' },
  { value: 'recent', label: '최근 순' },
  { value: 'topic', label: '유형별' },
  { value: 'service', label: '서비스별' },
]

const byRecent = (a: NoteRowData, b: NoteRowData) => b.e.lastAt.localeCompare(a.e.lastAt)
const byWrongCount = (a: NoteRowData, b: NoteRowData) => b.e.wrongCount - a.e.wrongCount || byRecent(a, b)

/** 많이 틀린 순이면 틀린 횟수(같으면 최근), 아니면 최근 순 */
export const sortNoteRows = (rows: readonly NoteRowData[], sort: NoteSort): NoteRowData[] => [...rows].sort(sort === 'count' ? byWrongCount : byRecent)

/** 유형별: 유형 순서대로 (여러 유형에 걸친 문제는 각 묶음에 다 들어감) */
const groupByTopic = (rows: readonly NoteRowData[]): NoteGroup[] =>
  TOPICS.map((t) => ({ name: t.name, rows: rows.filter((r) => topicsOf(r.q).includes(t.key)) })).filter((g) => g.rows.length > 0)

/** 서비스별: 첫 서비스 태그로 묶고 많은 묶음부터 */
const groupByService = (rows: readonly NoteRowData[]): NoteGroup[] => {
  const m = new Map<string, NoteRowData[]>()
  for (const row of rows) {
    const k = row.q.services[0] ?? '기타'
    m.set(k, [...(m.get(k) ?? []), row])
  }
  return [...m.entries()].map(([name, list]) => ({ name, rows: list })).sort((a, b) => b.rows.length - a.rows.length)
}

/** 묶어 보는 정렬이면 묶음, 아니면 null */
export const groupNoteRows = (rows: readonly NoteRowData[], sort: NoteSort): NoteGroup[] | null => {
  if (sort === 'topic') return groupByTopic(rows)
  if (sort === 'service') return groupByService(rows)
  return null
}

/** "A+B, C" (빈 답은 빼고, 다 비었으면 "안 풂") */
export const wrongPicksText = (picks: readonly string[][]): string => picks.filter((p) => p.length).map((p) => p.join('+')).join(', ') || '안 풂'
