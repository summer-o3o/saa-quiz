import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { formatKoreanDuration } from '../../lib/format'
import { percentOf } from '../../logic/stats'
import { BoltIcon, FlameIcon } from '../ui/icons'

type SessionCardProps = { correct: number; total: number; bestCombo: number; xp: number; durationMs: number; noteAdded: number; graduated?: number }

const StatTile = ({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) => (
  <div className="rounded-2xl bg-bg p-3">
    <dt className="text-xs font-semibold text-muted">{label}</dt>
    <dd className="mt-0.5 inline-flex items-center gap-1 text-xl font-extrabold tabular-nums">
      {icon}
      {value}
    </dd>
  </div>
)

/** 세션 결과 카드 (한 문제씩·유형별·오답노트) */
export const SessionCard = ({ correct, total, bestCombo, xp, durationMs, noteAdded, graduated }: SessionCardProps) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="rounded-card bg-primary-soft p-card">
    <p className="text-sm font-bold text-primary">세션 결과</p>
    <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3">
      <StatTile label="맞힌 문제" value={`${correct}/${total}`} />
      <StatTile label="정답률" value={`${percentOf(correct, total)}%`} />
      <StatTile label="최고 콤보" value={`${bestCombo}`} icon={<FlameIcon className="size-4 text-flame" />} />
      <StatTile label="얻은 XP" value={`+${xp}`} icon={<BoltIcon className="size-4 text-primary" />} />
      <StatTile label="걸린 시간" value={formatKoreanDuration(durationMs)} />
      <StatTile label="오답노트" value={`${noteAdded}개 추가`} />
      {!!graduated && <StatTile label="졸업" value={`${graduated}문제`} />}
    </dl>
  </motion.div>
)
