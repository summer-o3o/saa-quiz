import type { ActiveSession, SessionRecord } from '../../store/progress.ts'

/** 실제 시험 한 세트 문항 수 */
export const EXAM_SIZE = 65
/** 합격선(%): 실제 시험 720/1000 */
export const PASS_PERCENT = 72
/** 문제당 시간(분): 65문항이 안 되는 보너스 세트 시간 계산용 */
export const MINUTES_PER_QUESTION = 2

export const isPassing = (percent: number): boolean => PASS_PERCENT <= percent

/** 합격선 넘으면 초록, 아니면 빨강 */
export const passTone = (percent: number): 'ok' | 'bad' => (isPassing(percent) ? 'ok' : 'bad')

/** 조건에 맞는 실전 기록과 그중 마지막 기록 */
export const recordsOf = (sessions: readonly SessionRecord[], match: (r: SessionRecord) => boolean) => {
  const list = sessions.filter(match)
  return { list, last: list.at(-1) }
}

export type ExamSet = { no: number; ids: string[]; ready: boolean }
/** 화면에 보일 세트: 데이터에 들어온 문제 수, 보너스 여부, 풀 수 있는지 */
export type ExamSetView = ExamSet & { have: number; bonus: boolean; open: boolean; minutes: number }

/**
 * 세트 하나를 화면용으로. 65문항이 안 되는 마지막 전체 세트(문제는 다 있음)는 보너스: 문항 수만큼 문제당 2분.
 */
export const toSetView = ({ set, knownIds, onlyNew, examMinutes }: { set: ExamSet; knownIds: ReadonlySet<string>; onlyNew: boolean; examMinutes: number }): ExamSetView => {
  const have = set.ids.filter((id) => knownIds.has(id)).length
  const bonus = !onlyNew && !set.ready && set.ids.length > 0 && set.ids.length < EXAM_SIZE && have === set.ids.length
  return { ...set, have, bonus, open: set.ready || bonus, minutes: bonus ? set.ids.length * MINUTES_PER_QUESTION : examMinutes }
}

/** 새 기출 세트: 유형을 고르게 섞어 65문제씩 묶고 65개가 안 되는 나머지는 버린다(랜덤 65문제에서 나옴) */
export const newQuestionSets = (chunks: readonly { id: string }[][]): ExamSet[] =>
  chunks.filter((c) => c.length === EXAM_SIZE).map((c, i) => ({ no: i + 1, ids: c.map((q) => q.id), ready: true }))

/** 세트 아래 한 줄: 문제 수 / 보너스 / 준비 중 */
export const examSetStatus = (set: ExamSetView): string => {
  if (set.ready) return `${set.ids.length}문제`
  if (set.bonus) return `보너스 ${set.ids.length}문항 · ${set.minutes}분`
  return `준비 중 (${set.have}/${EXAM_SIZE})`
}

/** 실전에서 이 문제에 답을 골랐는지 */
export const isAnswered = (session: Pick<ActiveSession, 'answers'>, qid: string): boolean => (session.answers[qid]?.length ?? 0) > 0

export const answeredCount = (session: Pick<ActiveSession, 'answers' | 'qids'>): number => session.qids.filter((id) => isAnswered(session, id)).length
