import { formatDate } from '../../../shared/lib/format'
import { EXAM_SIZE } from '../../../shared/logic/exam'
import type { SessionRecord } from '../../../store/progress'

/** 랜덤 65문제 카드 */
export const RandomSetCard = ({ onlyNew, poolSize, last, onStart }: { onlyNew: boolean; poolSize: number; last?: SessionRecord; onStart: () => void }) => (
  <button type="button" disabled={poolSize < EXAM_SIZE} onClick={onStart} className="rounded-card bg-ink p-card text-left text-bg disabled:opacity-50">
    <p className="text-lg font-bold">{onlyNew ? `새 기출 랜덤 ${EXAM_SIZE}문제` : `랜덤 ${EXAM_SIZE}문제`}</p>
    <p className="text-sm opacity-75">{onlyNew ? `새 기출 ${poolSize}문제에서 무작위` : `준비된 ${poolSize}문제에서 무작위`}</p>
    {last && (
      <p className="mt-2 text-sm opacity-90">
        최근 {last.score}% · {formatDate(last.finishedAt)}
      </p>
    )}
  </button>
)
