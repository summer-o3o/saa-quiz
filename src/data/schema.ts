import { z } from 'zod'

/** 보기 하나. label은 A~H. 그림 보기(Q477, Q710처럼)는 image(원본 그림)와 code(그림에서 옮겨 적은 JSON 등)가 있고 text는 빌 수 있다. */
export const ChoiceSchema = z.object({
  label: z.string().regex(/^[A-H]$/),
  text: z.string(),
  code: z.string().optional(),
  image: z.string().optional(),
})

export const QImageSchema = z.object({
  src: z.string(),
  w: z.number().int().positive(),
  h: z.number().int().positive(),
})

export const LinkSchema = z.object({
  url: z.url(),
  title: z.string().optional(),
})

/** 내 정답지 형식 해설: 정답 이유 2~3줄 + 오답마다 이유 한 줄 */
export const ExplanationSchema = z.object({
  correct: z.array(z.string().min(4)).min(1).max(4),
  wrong: z.record(z.string().regex(/^[A-H]$/), z.string().min(4)),
  /** 서비스 종료 안내, 최근 바뀐 숫자 같은 참고 한 줄 */
  notes: z.array(z.string()),
  /**
   * 정답이 여러 개일 때 정답 이유 줄마다 어느 정답 보기 카드 아래에 둘지 (correct와 같은 길이, '*'=공통 → 마지막 정답 보기).
   * 없으면 화면이 글 겹침으로 알아서 나눈다(src/logic/correctSplit.ts). 모두 '*'면 첫 정답 보기에 한꺼번에.
   */
  correctFor: z.array(z.string().regex(/^([A-H]|\*)$/)).optional(),
  /** 풀이 길잡이: 문제가 원하는 것 한 줄 요약 (조건 → 원하는 것) */
  gist: z.string().optional(),
  /** 풀이 길잡이: 보기마다 한 줄(보기 수만큼). 오답 먼저, 정답이 마지막 */
  steps: z.array(z.object({ label: z.string(), text: z.string() })).optional(),
})

/**
 * 키워드 형광펜. 문제 글의 조건 키워드(stem)와 보기마다의 핵심 키워드(choices)를 글 그대로 적는다.
 * 확인한 뒤 문제 글·정답 보기는 노란 형광펜, 오답 보기는 빨간 형광펜으로 칠한다.
 * line은 "문제 키워드 → 정답 키워드" 한 줄 요약.
 */
export const KeysSchema = z.object({
  line: z.string().min(4),
  stem: z.array(z.string().min(1)),
  choices: z.record(z.string().regex(/^[A-H]$/), z.array(z.string().min(1))),
  /** 정말 칠할 키워드가 없을 때만: 'stem' 또는 보기 라벨 → 없는 이유 (검사에서 따로 목록으로 보여 준다) */
  none: z.record(z.string(), z.string().min(10)).optional(),
  /**
   * 정답이 여러 개일 때 🔑 규칙(줄바꿈·" / "로 나뉜 조각)마다 어느 정답 보기 카드에 둘지 ('*'=공통 → 마지막 정답 보기).
   * 없으면 화면이 글 겹침으로 알아서 나눈다(splitKeyRules).
   */
  lineFor: z.array(z.string().regex(/^([A-H]|\*)$/)).optional(),
})

export const MismatchSchema = z.object({
  pdfAnswer: z.array(z.string()),
  reason: z.string().min(4),
  links: z.array(LinkSchema),
})

export const QuestionSchema = z.object({
  /** 저장 기록의 키. 처음 나온 PDF 번호로 만든다 (예: "q12"). 데이터가 늘어도 바뀌지 않는다. */
  id: z.string().regex(/^q\d+$/),
  /** 중복을 합친 뒤의 순서 (1부터). 실전 세트는 이 순서로 65문제씩 자른다. */
  order: z.number().int().positive(),
  /** 이 문제에 해당하는 PDF 번호들 (중복으로 합친 번호 포함, 첫 번째가 대표 번호) */
  numbers: z.array(z.number().int().min(1)).min(1),
  /** 새 기출 PDF(기출2)에서 온 문제의 원래 위치 (예: "기출2 AWS S3 문제 1"). 첫 PDF(Q1~Q725) 문제는 없음. */
  source: z.string().optional(),
  stem: z.string().min(10),
  choices: z.array(ChoiceSchema).min(3).max(8),
  /** PDF가 영어 원문이라 번역해서 보여 줄 때, 번역 전 원문 (화면의 "영어 원문 보기") */
  original: z
    .object({
      stem: z.string(),
      choices: z.array(z.object({ label: z.string().regex(/^[A-H]$/), text: z.string() })),
    })
    .optional(),
  images: z.array(QImageSchema),
  /** 골라야 하는 보기 수 (= answer.length) */
  pick: z.number().int().min(1).max(3),
  /** 채점에 쓰는 정답 (AWS 공식 문서 기준으로 판단한 답) */
  answer: z.array(z.string().regex(/^[A-H]$/)).min(1),
  /** PDF에 적힌 정답 */
  pdfAnswer: z.array(z.string().regex(/^[A-H]$/)),
  mismatch: MismatchSchema.optional(),
  ambiguous: z.string().optional(),
  explanation: ExplanationSchema,
  keys: KeysSchema.optional(),
  links: z.array(LinkSchema),
  pdfExplanation: z.array(z.string()),
  sourceUrl: z.string().optional(),
  services: z.array(z.string()).min(1),
  /** 정답 핵심 서비스 (첫 PDF 문제의 유형을 정함, src/data/topics.ts CORE_RULES) */
  core: z.array(z.string()).optional(),
  sections: z.array(z.number().int().min(1).max(33)).min(1),
  flags: z.object({
    /** 예전 시험(SAA-C02) 출처 문제 */
    legacy: z.boolean(),
    /** 지금은 없거나 새 고객이 쓸 수 없는 서비스가 나오는 문제 */
    retired: z.string().optional(),
    /** 새로 추가된 기출 문제 (화면에 NEW 뱃지) */
    new: z.boolean().optional(),
  }),
})

export const ExamSetSchema = z.object({
  no: z.number().int().positive(),
  ids: z.array(z.string()),
  /** 세트 문제가 전부 준비되었는지 */
  ready: z.boolean(),
})

export const QuestionBankSchema = z.object({
  /** 데이터 버전 (문제 수와 내용 해시). 새 묶음이 추가되면 바뀐다. */
  version: z.string(),
  generatedAt: z.string(),
  pdfTotal: z.number().int(),
  uniqueTotal: z.number().int(),
  mergedCount: z.number().int(),
  questions: z.array(QuestionSchema),
  sets: z.array(ExamSetSchema),
})

export type Choice = z.infer<typeof ChoiceSchema>
export type QImage = z.infer<typeof QImageSchema>
export type Link = z.infer<typeof LinkSchema>
export type Explanation = z.infer<typeof ExplanationSchema>
export type Keys = z.infer<typeof KeysSchema>
export type Mismatch = z.infer<typeof MismatchSchema>
export type Question = z.infer<typeof QuestionSchema>
/** 풀이 길잡이 한 줄: 보기 라벨 + 이유 */
export type SolveStep = NonNullable<Question['explanation']['steps']>[number]
export type ExamSet = z.infer<typeof ExamSetSchema>
export type QuestionBank = z.infer<typeof QuestionBankSchema>
