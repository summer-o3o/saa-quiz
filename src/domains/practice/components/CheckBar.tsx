import { cx } from '../../../shared/lib/cx'
import { BottomBar } from '../../../shared/components/ui/BottomBar'
import { Button } from '../../../shared/components/ui/Button'

/** 확인 버튼 (다 고르기 전엔 "n개를 고르세요 (k/n)") */
export const CheckBar = ({ pickedCount, pick, onCheck }: { pickedCount: number; pick: number; onCheck: () => void }) => {
  const ready = pickedCount === pick
  return (
    <BottomBar>
      <Button big disabled={!ready} onClick={onCheck} className={cx(ready && 'shadow-lg shadow-primary/25')}>
        {!ready && pick > 1 ? `${pick}개를 고르세요 (${pickedCount}/${pick})` : '확인'}
      </Button>
    </BottomBar>
  )
}
