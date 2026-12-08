import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  addToNote,
  dayKey,
  recordAnswer,
  removeFromNote,
  type AnswerEvents,
  type DayStat,
  type Mode,
  type NoteEntry,
  type QStat,
} from '../shared/logic/progress'
import { EXAM_MINUTE_OPTIONS, EXAM_MINUTES_DEFAULT } from '../shared/logic/pace'

/**
 * 저장 형식 버전. 형식을 바꾸면 숫자를 올리고 migrateProgress에 옛 형식 → 새 형식 변환을 추가한다.
 * localStorage 키: STORAGE_KEY, 값: { state: ProgressData, version: STORAGE_VERSION }
 */
export const STORAGE_VERSION = 3
export const STORAGE_KEY = 'saa-quiz/progress'

export type Theme = 'system' | 'light' | 'dark'

export interface Settings {
  /** 실전 모드 시간 (분). 기본 130분 (한국어 시험은 ESL +30분이 적용되지 않음). 130 또는 160(영어 시험 연습용) */
  examMinutes: number
  /** 합격 기준 (%) */
  passPercent: number
  dailyGoal: number
  sound: boolean
  vibration: boolean
  theme: Theme
  /** 모드별 문제 범위: 전체 또는 새 기출(NEW)만. 기본은 새 기출만, 버튼으로 고른 값을 모드마다 기억한다(앱을 껐다 켜도 유지) */
  scope: Record<ScopeMode, Scope>
}

export type Scope = 'all' | 'new'
export type ScopeMode = 'exam' | 'topic' | 'single' | 'review'

export const DEFAULT_SETTINGS: Settings = {
  examMinutes: EXAM_MINUTES_DEFAULT,
  passPercent: 72,
  dailyGoal: 30,
  sound: false,
  vibration: false,
  theme: 'system',
  scope: { exam: 'new', topic: 'new', single: 'new', review: 'new' },
}

/** daily: 예전 하루 30문항 기록 (지금은 새로 만들지 않음, 지난 기록 보기용) */
export type SessionKind = 'set' | 'random' | 'daily'

/** 진행 중인 실전 세션. 앱을 닫아도 이어 풀 수 있게 저장한다. */
export interface ActiveSession {
  kind: SessionKind
  setNo?: number
  /** 새 기출(NEW)만으로 만든 세트·랜덤 */
  onlyNew?: boolean
  qids: string[]
  answers: Record<string, string[]>
  /** 이미 확인한 문제 (예전 하루 30문항용, 지금은 비어 있음) */
  checked: Record<string, boolean>
  flags: string[]
  index: number
  startedAt: string
  /** 이미 알린 남은 시간 경고(분): 30, 10 */
  warned?: number[]
  /** 실전: 남은 시간(ms). 앱이 닫혀 있는 동안은 줄지 않는다. */
  remainingMs: number
  totalMs: number
  /** 걸린 시간(ms) */
  elapsedMs: number
  /** 순서대로 확인한 결과 (콤보 계산용) */
  results: boolean[]
  xp: number
  noteAdded: number
}

export interface SessionRecord {
  id: string
  kind: SessionKind
  setNo?: number
  onlyNew?: boolean
  startedAt: string
  finishedAt: string
  durationMs: number
  qids: string[]
  answers: Record<string, string[]>
  correct: number
  total: number
  /** 0~100 */
  score: number
  bestCombo: number
  xp: number
  noteAdded: number
}

/** 한 문제씩 풀기 화면의 결과 모음 (유형별 풀기·오답노트 이어 풀기에도 저장) */
export interface QuizSummary {
  answered: number
  correct: number
  bestCombo: number
  xp: number
  noteAdded: number
  graduated: number
  durationMs: number
  results: boolean[]
  answers: Record<string, string[]>
}

/** 이어 풀 수 있는 한 문제씩 풀이 종류 */
export type QuizKind = 'topic' | 'review'

/** 유형별 풀기·오답노트 다시 풀기 이어 풀기: 섞인 문제 순서, 다음에 풀 위치, 지금까지 결과 */
export interface QuizResume {
  ids: string[]
  /** 다음에 풀 문제 위치 (ids 안) */
  index: number
  title: string
  summary: QuizSummary
  /** 유형별 풀기: 고른 유형 키(쉼표)와 새 기출만 여부 (머리 표시용) */
  t?: string
  onlyNew?: boolean
}

export interface ProgressData {
  stats: Record<string, QStat>
  note: Record<string, NoteEntry>
  memos: Record<string, string>
  days: Record<string, DayStat>
  xpTotal: number
  sessions: SessionRecord[]
  activeExam?: ActiveSession
  /** 유형별 풀기·오답노트 다시 풀기의 이어 풀기 (문제를 확인할 때마다 저장, 끝까지 풀면 지움) */
  activeQuiz?: Partial<Record<QuizKind, QuizResume>>
  /** 한 문제씩 모드에서 마지막으로 본 순서 (singleOrder 안의 위치) */
  singleCursor: number
  /** 한 문제씩 모드의 섞인 문제 순서 (문제 id). 비어 있으면 처음 들어올 때 만든다 */
  singleOrder?: string[]
  /** 새 기출만 모드: 마지막으로 본 위치와 섞인 문제 순서 (한 문제씩과 따로 저장) */
  newCursor: number
  newOrder?: string[]
  settings: Settings
  lastBackupAt?: string
  /** 마지막으로 본 데이터 버전 (새 문제 알림용) */
  seenDataVersion?: string
  seenQuestionCount?: number
}

export const emptyProgress = (): ProgressData => ({
  stats: {},
  note: {},
  memos: {},
  days: {},
  xpTotal: 0,
  sessions: [],
  singleCursor: 0,
  newCursor: 0,
  settings: { ...DEFAULT_SETTINGS },
})

/** 예전 저장 형식을 지금 형식으로 옮긴다. 모르는 값은 기본값으로 채운다. */
export const migrateProgress = (persisted: unknown, fromVersion: number): ProgressData => {
  const base = emptyProgress()
  if (!persisted || typeof persisted !== 'object') return base
  const p = persisted as Partial<ProgressData>
  const { dailyImmediate: _di, ...savedSettings } = (p.settings ?? {}) as Partial<Settings> & { dailyImmediate?: boolean }
  const { daily: _d, ...savedScope } = (p.settings?.scope ?? {}) as Partial<Record<ScopeMode | 'daily', Scope>>
  const settings: Settings = { ...DEFAULT_SETTINGS, ...savedSettings }
  settings.scope = { ...DEFAULT_SETTINGS.scope, ...savedScope }
  // v1 → v2: 실전 기본 시간 160분(130분 + ESL 30분) → 130분 (한국어 시험은 ESL 미적용).
  // 설정 값만 바꾸고, 풀이 기록·오답노트·끝난 세트 기록·진행 중인 세트는 그대로 둔다.
  if (fromVersion < 2 && (settings.examMinutes === 160 || !(EXAM_MINUTE_OPTIONS as readonly number[]).includes(settings.examMinutes))) {
    settings.examMinutes = EXAM_MINUTES_DEFAULT
  }
  // v2 → v3: 범위 기본값이 "새 기출만"으로 바뀜. 예전에는 기본값 'all'이 저장돼 있어서 한 번 새 기출만으로 맞춘다.
  // 이후로는 사용자가 누른 값을 그대로 둔다.
  if (fromVersion < 3) settings.scope = { ...DEFAULT_SETTINGS.scope }
  // 다음에 형식을 바꾸면 여기에 `if (fromVersion < 4) { ... }` 변환을 추가한다.
  // 하루 30문항은 없어졌다: 진행 중이던 하루 30문항(activeDaily)은 버린다 (끝난 기록은 sessions에 남음)
  const { activeDaily: _ad, ...rest } = p as Partial<ProgressData> & { activeDaily?: unknown }
  return {
    ...base,
    ...rest,
    settings,
    stats: p.stats ?? {},
    note: p.note ?? {},
    memos: p.memos ?? {},
    days: p.days ?? {},
    sessions: p.sessions ?? [],
    xpTotal: p.xpTotal ?? 0,
    singleCursor: p.singleCursor ?? 0,
    newCursor: p.newCursor ?? 0,
  }
}

interface Actions {
  answer: (input: { qid: string; picked: string[]; correct: boolean; mode: Mode; now: Date }) => AnswerEvents
  addNote: (qid: string) => void
  removeNote: (qid: string) => void
  setMemo: (qid: string, memo: string) => void
  setSettings: (patch: Partial<Settings>) => void
  setActiveExam: (s: ActiveSession | undefined) => void
  patchActiveExam: (patch: Partial<ActiveSession>) => void
  setActiveQuiz: (kind: QuizKind, r: QuizResume | undefined) => void
  addSession: (r: SessionRecord) => void
  setSingleCursor: (n: number) => void
  setSingleOrder: (order: string[], cursor: number) => void
  setNewCursor: (n: number) => void
  setNewOrder: (order: string[], cursor: number) => void
  markBackup: (iso: string) => void
  markDataSeen: (version: string, count: number) => void
  replaceAll: (data: ProgressData) => void
  resetAll: () => void
}

export type ProgressStore = ProgressData & Actions

export const useProgress = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...emptyProgress(),
      answer: ({ qid, picked, correct, mode, now }) => {
        const s = get()
        const { state, events } = recordAnswer(s, { qid, picked, correct, mode, now, dailyGoal: s.settings.dailyGoal })
        set({ stats: state.stats, note: state.note, days: state.days, xpTotal: state.xpTotal })
        return events
      },
      addNote: (qid) => set((s) => ({ note: addToNote({ state: s, qid, now: new Date() }).note })),
      removeNote: (qid) => set((s) => ({ note: removeFromNote(s, qid).note })),
      setMemo: (qid, memo) =>
        set((s) => {
          const memos = { ...s.memos }
          if (memo.trim()) memos[qid] = memo.slice(0, 200)
          else delete memos[qid]
          return { memos }
        }),
      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      setActiveExam: (activeExam) => set({ activeExam }),
      patchActiveExam: (patch) => set((s) => (s.activeExam ? { activeExam: { ...s.activeExam, ...patch } } : {})),
      setActiveQuiz: (kind, r) =>
        set((s) => {
          const activeQuiz = { ...s.activeQuiz }
          if (r) activeQuiz[kind] = r
          else delete activeQuiz[kind]
          return { activeQuiz }
        }),
      addSession: (r) => set((s) => ({ sessions: [...s.sessions, r] })),
      setSingleCursor: (singleCursor) => set({ singleCursor }),
      setSingleOrder: (singleOrder, singleCursor) => set({ singleOrder, singleCursor }),
      setNewCursor: (newCursor) => set({ newCursor }),
      setNewOrder: (newOrder, newCursor) => set({ newOrder, newCursor }),
      markBackup: (lastBackupAt) => set({ lastBackupAt }),
      markDataSeen: (seenDataVersion, seenQuestionCount) => set({ seenDataVersion, seenQuestionCount }),
      replaceAll: (data) => set({ ...emptyProgress(), ...data }),
      resetAll: () => set({ ...emptyProgress() }),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, version) => migrateProgress(persisted, version),
      partialize: (s) => pickData(s),
      merge: (persisted, current) => ({ ...current, ...migrateProgress(persisted, STORAGE_VERSION) }),
    },
  ),
)

/** 저장소에서 함수(액션)를 빼고 데이터만 */
export const pickData = (s: ProgressData): ProgressData => {
  return {
    stats: s.stats,
    note: s.note,
    memos: s.memos,
    days: s.days,
    xpTotal: s.xpTotal,
    sessions: s.sessions,
    activeExam: s.activeExam,
    activeQuiz: s.activeQuiz,
    singleCursor: s.singleCursor,
    singleOrder: s.singleOrder,
    newCursor: s.newCursor,
    newOrder: s.newOrder,
    settings: s.settings,
    lastBackupAt: s.lastBackupAt,
    seenDataVersion: s.seenDataVersion,
    seenQuestionCount: s.seenQuestionCount,
  }
}

export const todayStat = (days: Record<string, DayStat>): DayStat =>
  days[dayKey()] ?? { answered: 0, correct: 0, xp: 0, goalBonus: false }

/** 모드별 문제 범위(전체 / 새 기출만)와 바꾸는 함수 */
export const useScope = (mode: ScopeMode): [Scope, (v: Scope) => void] => {
  const scope = useProgress((s) => s.settings.scope?.[mode] ?? DEFAULT_SETTINGS.scope[mode])
  const setSettings = useProgress((s) => s.setSettings)
  return [scope, (v) => setSettings({ scope: { ...DEFAULT_SETTINGS.scope, ...useProgress.getState().settings.scope, [mode]: v } })]
}
