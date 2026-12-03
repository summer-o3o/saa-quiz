/**
 * 직접 만든 짧은 효과음(Web Audio 사인파·삼각파 조합)과 진동. 설정에서 켜야 동작한다 (기본 꺼짐).
 */
export type FeedbackKind = 'correct' | 'wrong' | 'combo' | 'graduate' | 'goal' | 'tap'

let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx ??= new AC()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(ac: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain = 0.12) {
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, ac.currentTime + start)
  g.gain.setValueAtTime(0.0001, ac.currentTime + start)
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur)
  o.connect(g).connect(ac.destination)
  o.start(ac.currentTime + start)
  o.stop(ac.currentTime + start + dur + 0.02)
}

/** [주파수(Hz), 시작(초), 길이(초), 파형] */
const NOTES: Record<FeedbackKind, Array<[number, number, number, OscillatorType]>> = {
  correct: [
    [784, 0, 0.11, 'sine'],
    [1175, 0.08, 0.16, 'sine'],
  ],
  wrong: [
    [330, 0, 0.13, 'triangle'],
    [247, 0.1, 0.18, 'triangle'],
  ],
  combo: [
    [659, 0, 0.09, 'sine'],
    [880, 0.07, 0.09, 'sine'],
    [1319, 0.14, 0.16, 'sine'],
  ],
  graduate: [
    [523, 0, 0.1, 'sine'],
    [784, 0.08, 0.1, 'sine'],
    [1047, 0.16, 0.12, 'sine'],
    [1568, 0.26, 0.2, 'sine'],
  ],
  goal: [
    [587, 0, 0.1, 'sine'],
    [880, 0.09, 0.1, 'sine'],
    [1175, 0.18, 0.24, 'sine'],
  ],
  tap: [[1400, 0, 0.03, 'sine']],
}

const VIBES: Record<FeedbackKind, number | number[]> = {
  correct: 18,
  wrong: [30, 40, 30],
  combo: [15, 30, 15],
  graduate: [20, 40, 20, 40, 40],
  goal: [30, 50, 60],
  tap: 8,
}

export function feedback(kind: FeedbackKind, opts: { sound: boolean; vibration: boolean }) {
  if (opts.sound) {
    const ac = audio()
    if (ac) for (const [f, s, d, t] of NOTES[kind]) tone(ac, f, s, d, t)
  }
  if (opts.vibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(VIBES[kind])
    } catch {
      /* 진동을 지원하지 않는 기기 (아이폰 사파리 등) */
    }
  }
}
