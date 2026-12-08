import { Button } from '../../../shared/components/ui/Button'

const BAR = 'mt-4 flex min-h-tap items-center justify-between gap-2'
const HINT = 'min-w-0 flex-1 text-sm font-semibold text-muted'

/** 보통 때 도구 줄: 유형 수 + "섞어 풀기" */
export const MixOffToolbar = ({ topicCount, canMix, onOpen }: { topicCount: number; canMix: boolean; onOpen: () => void }) => (
  <div className={BAR}>
    <p className={HINT}>유형 {topicCount}가지</p>
    <Button tone="soft" className="min-h-tap px-4 text-sm text-primary" onClick={onOpen} disabled={!canMix}>
      섞어 풀기
    </Button>
  </div>
)

/** 섞어 풀기 때 도구 줄: 고른 수 + 모두 선택/해제 + 취소 */
export const MixOnToolbar = ({ chosenCount, allPicked, canMix, onToggleAll, onClose }: { chosenCount: number; allPicked: boolean; canMix: boolean; onToggleAll: () => void; onClose: () => void }) => (
  <div className={BAR}>
    <p className={HINT}>{chosenCount ? `${chosenCount}개 유형 고름` : '유형을 골라 주세요'}</p>
    <button type="button" className="min-h-tap rounded-xl px-3 text-sm font-bold text-primary" onClick={onToggleAll} disabled={!canMix}>
      {allPicked ? '모두 해제' : '모두 선택'}
    </button>
    <Button tone="soft" className="min-h-tap px-4 text-sm" onClick={onClose}>
      취소
    </Button>
  </div>
)
