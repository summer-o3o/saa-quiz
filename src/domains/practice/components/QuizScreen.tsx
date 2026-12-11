import { useCallback, useRef, useState, type ReactNode } from 'react'
import { useAnswerFeedback } from '../hooks/useAnswerFeedback'
import { useChoiceReasons } from '../../../shared/hooks/useChoiceReasons'
import { useQuizKeys } from '../hooks/useQuizKeys'
import { useQuizRun, type SaveInfo, type StepInfo } from '../hooks/useQuizRun'
import { feedback } from '../../../shared/lib/feedback'
import { useWide } from '../../../shared/hooks/useMediaQuery'
import { scrollToGradedChoice, scrollToTop } from '../../../shared/lib/scroll'
import type { Mode } from '../../../shared/logic/progress'
import { continueLabelOf, progressOf } from '../logic/quizSummary'
import { todayStat, useProgress, type QuizSummary } from '../../../store/progress'
import { Celebration } from '../../../shared/components/fun/Celebration'
import { Confetti } from '../../../shared/components/fun/Confetti'
import { XPFloat } from '../../../shared/components/fun/XPFloat'
import { ResultSheet } from './ResultSheet'
import { CheckBar } from './CheckBar'
import { ChoiceList } from './ChoiceList'
import { PeekView } from './PeekView'
import { QuestionBody } from '../../../shared/components/question/QuestionBody'
import { QuizAside, QuizBelow } from './QuizSide'
import { QuizHeader } from './QuizHeader'
import { StickyStem } from '../../../shared/components/question/StickyStem'

type QuizScreenProps = {
  mode: Exclude<Mode, 'exam'>
  ids: string[]
  initialIndex?: number
  title: string
  onExit: (s: QuizSummary) => void
  onFinish: (s: QuizSummary) => void
  /** 문제 하나를 확인하고 "계속"을 눌렀을 때 (이어 풀기 저장용) */
  onStep?: (info: StepInfo) => void
  /** 문제 하나를 확인한 직후 (이어 풀기 저장용: 오답노트 기록과 같은 때) */
  onSave?: (info: SaveInfo) => void
  /** 한 문제씩 모드: 끝까지 가면 처음부터 다시 */
  endless?: boolean
  /** 문제 위에 놓을 것 (한 문제씩의 범위 고르기) */
  top?: ReactNode
  /** 이어 풀기: 지난번까지의 결과 (점수·시간을 이어서 센다) */
  initialSummary?: QuizSummary
}

/**
 * 한 문제씩 풀기 화면 (한 문제씩·유형별 풀기·오답노트 다시 풀기).
 * 고르기 → 확인 → 결과 시트(정답·해설·오답 이유) → 계속.
 */
export const QuizScreen = ({ mode, ids, initialIndex = 0, title, onExit, onFinish, onStep, onSave, endless = false, top, initialSummary }: QuizScreenProps) => {
  const settings = useProgress((s) => s.settings)
  const note = useProgress((s) => s.note)
  const days = useProgress((s) => s.days)
  const addNote = useProgress((s) => s.addNote)
  const wide = useWide()
  const run = useQuizRun({ mode, ids, initialIndex, initialSummary, endless, onStep, onSave, onFinish })
  const fb = useAnswerFeedback()
  // 보고 있는 이전 문제 (history 안 위치). null이면 지금 문제
  const [peek, setPeek] = useState<number | null>(null)
  // 문제 글이 화면 위로 사라지면, 머리 아래에 한 줄로 따라오게 한다
  const stemEl = useRef<HTMLParagraphElement>(null)
  const { q, checked } = run
  const { hl, reasons } = useChoiceReasons(q, !!checked)
  const today = todayStat(days)
  const fx = { sound: settings.sound, vibration: settings.vibration }

  const onCheck = () => {
    const result = run.check()
    if (!result || !q) return
    fb.show({ result, q, dailyGoal: settings.dailyGoal, fx, now: Date.now() })
    scrollToGradedChoice()
  }
  const onContinue = () => {
    fb.reset()
    scrollToTop()
    run.next()
  }
  const onPick = (label: string) => {
    run.toggle(label)
    feedback('tap', { sound: false, vibration: settings.vibration })
  }
  const onPickIndex = useCallback((i: number) => q && run.toggle(q.choices[i].label), [q, run])

  useQuizKeys({ enabled: !!q && !fb.celebrate && peek === null, checked: !!checked, choiceCount: q?.choices.length ?? 0, onPick: onPickIndex, onCheck, onContinue })

  if (!q) return <p className="p-gutter text-muted">문제를 불러오는 중…</p>

  // 지금 문제를 확인했으면 history 마지막이 지금 문제라서 그 앞까지만 "이전"
  const prevCount = checked ? run.history.length - 1 : run.history.length
  const done = run.index + (checked ? 1 : 0)
  const inNote = !!note[q.id] && !note[q.id].graduatedAt

  return (
    <div className="flex min-h-dvh flex-col">
      <QuizHeader
        progress={progressOf({ endless, answered: run.summary.answered, index: run.index, checked: !!checked, total: ids.length })}
        counter={endless ? undefined : { done, total: ids.length }}
        correct={!!checked?.correct}
        combo={run.combo}
        burst={fb.burst}
        todayAnswered={today.answered}
        prevCount={prevCount}
        onExit={() => onExit(run.finish())}
        onPrev={() => setPeek(prevCount - 1)}
      >
        <p className="sr-only">{title}</p>
        <StickyStem q={q} stemRef={stemEl} marks={hl?.stem} />
      </QuizHeader>

      <main className="mx-auto w-full max-w-[min(100%,90rem)] flex-1 px-gutter pb-48 pt-2">
        <div className="auto-cols">
          <div className="min-w-0">
            {top}
            <QuestionBody q={q} position={endless ? undefined : { index: run.index, total: ids.length }} marks={hl?.stem} stemRef={stemEl} />
            <ChoiceList className="prose-q" q={q} picked={run.picked} checked={!!checked} hl={hl} reasons={reasons} fun onPick={onPick} />
          </div>
          {wide && <QuizAside q={q} title={title} checked={!!checked} picked={run.picked} />}
        </div>
        {!wide && checked && <QuizBelow q={q} picked={run.picked} />}
      </main>

      {checked ? (
        <ResultSheet
          q={q}
          correct={checked.correct}
          phrase={fb.phrase}
          noteMsg={fb.noteMsg}
          inNote={inNote}
          onAddNote={() => {
            addNote(q.id)
            fb.setNoteMsg('오답노트에 넣었어요')
          }}
          onContinue={onContinue}
          continueLabel={continueLabelOf({ endless, isLast: run.isLast })}
        />
      ) : (
        <CheckBar pickedCount={run.picked.length} pick={q.pick} onCheck={onCheck} />
      )}
      {peek !== null && run.history[peek] && <PeekView entry={run.history[peek]} pos={peek} count={prevCount} onMove={setPeek} onClose={() => setPeek(null)} />}
      <XPFloat amount={fb.xpFloat.amount} k={fb.xpFloat.k} />
      <Confetti fire={fb.confetti} />
      <Celebration
        open={!!fb.celebrate}
        kind={fb.celebrate?.kind ?? 'goal'}
        title={fb.celebrate?.title ?? ''}
        sub={fb.celebrate?.sub}
        goal={{ value: today.answered, goal: settings.dailyGoal }}
        onClose={fb.closeCelebrate}
      />
    </div>
  )
}
