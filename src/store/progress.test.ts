import { beforeEach, describe, expect, it } from 'vitest'
import { newSession } from '../domains/exam/logic/session'
import { backupFileName, makeBackup, parseBackup } from './backup'
import { migrateProgress, pickData, STORAGE_KEY, STORAGE_VERSION, useProgress } from './progress'

/** 새로 고침 흉내: localStorage 값은 그대로 두고 메모리 상태만 비운 뒤 다시 읽는다 */
const reload = async () => {
  const raw = localStorage.getItem(STORAGE_KEY)!
  useProgress.setState({ activeExam: undefined, note: {}, stats: {} })
  localStorage.setItem(STORAGE_KEY, raw)
  await useProgress.persist.rehydrate()
}

beforeEach(() => {
  localStorage.clear()
  useProgress.getState().resetAll()
})

describe('실전 모드 이어 풀기 저장', () => {
  it('답·깃발·현재 위치·남은 시간이 localStorage에 저장되고 다시 읽힘', async () => {
    const st = useProgress.getState()
    st.setActiveExam(newSession({ kind: 'set', qids: ['q1', 'q2', 'q3'], minutes: 130, now: new Date(), setNo: 1 }))
    useProgress.getState().patchActiveExam({ answers: { q1: ['A'], q2: ['B', 'D'] }, flags: ['q2'], index: 2, remainingMs: 5_000_000 })

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    expect(saved.version).toBe(STORAGE_VERSION)
    expect(saved.state.activeExam.answers).toEqual({ q1: ['A'], q2: ['B', 'D'] })
    expect(saved.state.activeExam.remainingMs).toBe(5_000_000)

    // 새로 고침 흉내: 저장된 문자열을 그대로 둔 채 메모리 상태만 지우고 다시 읽기
    await reload()
    const ex = useProgress.getState().activeExam!
    expect(ex.index).toBe(2)
    expect(ex.flags).toEqual(['q2'])
    expect(ex.remainingMs).toBe(5_000_000)
    expect(ex.totalMs).toBe(130 * 60 * 1000)
  })
})

describe('오답노트 흐름 (새로 고침 후에도 유지)', () => {
  it('틀림 → 오답노트 → 2번 연속 맞힘 → 졸업 → 다시 읽어도 졸업 상태', async () => {
    const s = useProgress.getState()
    s.answer({ qid: 'q7', picked: ['B'], correct: false, mode: 'single', now: new Date() })
    expect(useProgress.getState().note.q7.wrongCount).toBe(1)
    s.answer({ qid: 'q7', picked: ['A'], correct: true, mode: 'review', now: new Date() })
    const ev = useProgress.getState().answer({ qid: 'q7', picked: ['A'], correct: true, mode: 'review', now: new Date() })
    expect(ev.graduated).toBe(true)
    await reload()
    expect(useProgress.getState().note.q7.graduatedAt).toBeTruthy()
  })
})

describe('기록 내보내기·가져오기', () => {
  it('내보낸 파일을 가져오면 XP·스트릭 날짜·오답노트·메모가 같음', () => {
    const s = useProgress.getState()
    s.answer({ qid: 'q1', picked: ['A'], correct: true, mode: 'single', now: new Date('2026-12-01T10:00:00') })
    s.answer({ qid: 'q2', picked: ['B'], correct: false, mode: 'single', now: new Date('2026-12-02T10:00:00') })
    s.answer({ qid: 'q3', picked: ['C'], correct: true, mode: 'single', now: new Date('2026-12-03T10:00:00') })
    s.setMemo('q2', 'NAT 게이트웨이는 퍼블릭 서브넷')
    s.setSettings({ dailyGoal: 40 })
    const before = pickData(useProgress.getState())
    const file = makeBackup(before, new Date('2026-12-03T12:00:00Z'))

    useProgress.getState().resetAll()
    expect(useProgress.getState().xpTotal).toBe(0)

    useProgress.getState().replaceAll(parseBackup(file))
    const after = pickData(useProgress.getState())
    expect(after.xpTotal).toBe(before.xpTotal)
    expect(after.days).toEqual(before.days)
    expect(after.note).toEqual(before.note)
    expect(after.stats).toEqual(before.stats)
    expect(after.memos).toEqual(before.memos)
    expect(after.settings.dailyGoal).toBe(40)
    expect(after.lastBackupAt).toBe('2026-12-03T12:00:00.000Z')
  })
  it('다른 파일은 거절', () => {
    expect(() => parseBackup('not json')).toThrow()
    expect(() => parseBackup(JSON.stringify({ app: 'other', format: 1, exportedAt: '', data: {} }))).toThrow()
    expect(() => parseBackup(JSON.stringify({ app: 'saa-quiz', format: 99, exportedAt: '', data: {} }))).toThrow()
  })
  it('예전 형식(v0, 필드 일부 없음)도 옮겨짐', () => {
    const m = migrateProgress({ xpTotal: 120, stats: { q1: { seen: 1, correct: 1, wrong: 0, lastAt: 'x', lastCorrect: true, lastPicked: ['A'] } } }, 0)
    expect(m.xpTotal).toBe(120)
    expect(m.note).toEqual({})
    expect(m.settings.examMinutes).toBe(130)
  })
  it('v1 → v2: 예전 160분 설정은 130분으로 바뀌고 기록·오답노트·진행 중 세트·끝난 세트는 그대로', () => {
    const v1 = {
      xpTotal: 900,
      stats: { q1: { seen: 2, correct: 1, wrong: 1, lastAt: '2026-12-01T00:00:00.000Z', lastCorrect: false, lastPicked: ['B'] } },
      note: { q1: { addedAt: 'a', wrongCount: 1, lastAt: 'b', wrongPicks: [['B']], streak: 0, manual: false } },
      memos: { q1: '메모' },
      days: { '2026-12-01': { answered: 2, correct: 1, xp: 10, goalBonus: false } },
      sessions: [{ id: 'old', kind: 'set', setNo: 1, durationMs: 9_000_000, score: 70 }],
      activeExam: { kind: 'set', totalMs: 160 * 60000, remainingMs: 5_000_000 },
      settings: { examMinutes: 160, passPercent: 75, dailyGoal: 40 },
    }
    const m = migrateProgress(v1, 1)
    expect(m.settings.examMinutes).toBe(130)
    expect(m.settings.passPercent).toBe(75)
    expect(m.settings.dailyGoal).toBe(40)
    expect(m.stats).toEqual(v1.stats)
    expect(m.note).toEqual(v1.note)
    expect(m.memos).toEqual(v1.memos)
    expect(m.days).toEqual(v1.days)
    expect(m.xpTotal).toBe(900)
    expect(m.sessions).toEqual(v1.sessions)
    expect(m.activeExam).toEqual(v1.activeExam)
  })
  it('v2에서 160분(영어 시험 연습용)을 고른 건 그대로 둠', () => {
    expect(migrateProgress({ settings: { examMinutes: 160 } }, 2).settings.examMinutes).toBe(160)
  })
  it('localStorage에 남은 v1 저장값도 앱을 열 때 130분으로 옮겨짐', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state: { xpTotal: 55, settings: { examMinutes: 160 }, note: { q3: { addedAt: 'a', wrongCount: 2, lastAt: 'b', wrongPicks: [], streak: 0, manual: false } } } }))
    await useProgress.persist.rehydrate()
    const s = useProgress.getState()
    expect(s.settings.examMinutes).toBe(130)
    expect(s.xpTotal).toBe(55)
    expect(s.note.q3.wrongCount).toBe(2)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).version).toBe(STORAGE_VERSION)
  })
  it('파일 이름', () => {
    expect(backupFileName(new Date(2026, 11, 3, 9, 5))).toBe('saa-quiz-기록-20261203-0905.json')
  })
})

describe('유형별 풀기·오답노트 이어 풀기 (activeQuiz)', () => {
  const summary = { answered: 2, correct: 1, bestCombo: 1, xp: 10, noteAdded: 1, graduated: 0, durationMs: 5000, results: [true, false], answers: { q1: ['A'], q2: ['B'] } }
  it('새로 고침해도 남고, 종류마다 따로 지운다', async () => {
    useProgress.getState().setActiveQuiz('topic', { ids: ['q1', 'q2', 'q3'], index: 2, title: 'S3', summary, t: 's3' })
    useProgress.getState().setActiveQuiz('review', { ids: ['q4', 'q5'], index: 1, title: '오답노트 다시 풀기', summary })
    await reload()
    expect(useProgress.getState().activeQuiz?.topic?.index).toBe(2)
    expect(useProgress.getState().activeQuiz?.review?.ids).toEqual(['q4', 'q5'])
    useProgress.getState().setActiveQuiz('topic', undefined)
    expect(useProgress.getState().activeQuiz?.topic).toBeUndefined()
    expect(useProgress.getState().activeQuiz?.review?.index).toBe(1)
  })
  it('옛 형식(activeQuiz 없음)도 그대로 읽힌다', () => {
    expect(migrateProgress({ stats: {} }, STORAGE_VERSION).activeQuiz).toBeUndefined()
  })
})
