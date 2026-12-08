import type { ProgressData } from '../../../store/progress'
import { Button } from '../../../shared/components/ui/Button'
import { Modal } from '../../../shared/components/ui/Modal'

/** 가져올 파일 기록으로 바꿀지 */
export const ImportModal = ({ data, onCancel, onConfirm }: { data: ProgressData | null; onCancel: () => void; onConfirm: () => void }) => (
  <Modal
    open={!!data}
    onClose={onCancel}
    title="기록을 가져올까요?"
    actions={
      <>
        <Button tone="soft" className="flex-1" onClick={onCancel}>
          취소
        </Button>
        <Button className="flex-1" onClick={onConfirm}>
          가져오기
        </Button>
      </>
    }
  >
    지금 기록을 파일의 기록으로 바꿔요. (푼 문제 {Object.keys(data?.stats ?? {}).length}개 · 누적 XP {data?.xpTotal ?? 0})
  </Modal>
)

/** 모든 기록을 지울지 */
export const ResetModal = ({ open, onCancel, onConfirm }: { open: boolean; onCancel: () => void; onConfirm: () => void }) => (
  <Modal
    open={open}
    onClose={onCancel}
    title="모든 기록을 지울까요?"
    actions={
      <>
        <Button tone="soft" className="flex-1" onClick={onCancel}>
          취소
        </Button>
        <Button tone="bad" className="flex-1" onClick={onConfirm}>
          지우기
        </Button>
      </>
    }
  >
    되돌릴 수 없어요. 먼저 기록을 내보내 두는 걸 추천해요.
  </Modal>
)
