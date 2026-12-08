import { cx } from '../../../shared/lib/cx'
import { BottomBar } from '../../../shared/components/ui/BottomBar'
import { Button } from '../../../shared/components/ui/Button'
import { ChevronLeft, ChevronRight, FlagIcon } from '../../../shared/components/ui/icons'

/** 마지막 문제면 제출, 아니면 다음 */
const NextOrSubmit = ({ last, onNext, onSubmit }: { last: boolean; onNext: () => void; onSubmit: () => void }) =>
  last ? (
    <Button big onClick={onSubmit}>
      제출하기
    </Button>
  ) : (
    <Button big onClick={onNext}>
      다음 <ChevronRight className="size-5" />
    </Button>
  )

/** 실전 아래 막대: 이전 · 깃발 · 다음/제출 */
export const ExamNavBar = ({ first, last, flagged, onPrev, onNext, onFlag, onSubmit }: { first: boolean; last: boolean; flagged: boolean; onPrev: () => void; onNext: () => void; onFlag: () => void; onSubmit: () => void }) => (
  <BottomBar>
    <Button tone="soft" big className="!w-auto shrink-0" onClick={onPrev} disabled={first} aria-label="이전 문제">
      <ChevronLeft className="size-6" />
    </Button>
    <Button tone="soft" big className={cx('!w-auto shrink-0', flagged && '!bg-warn-soft !text-warn-ink')} onClick={onFlag} aria-pressed={flagged}>
      <FlagIcon className="size-5" filled={flagged} />
      <span className="hidden min-[26rem]:inline">{flagged ? '깃발 해제' : '나중에 다시 보기'}</span>
    </Button>
    <NextOrSubmit last={last} onNext={onNext} onSubmit={onSubmit} />
  </BottomBar>
)
