import { Button } from '../../../shared/components/ui/Button'
import { Modal } from '../../../shared/components/ui/Modal'

/** 제출할지 묻는 창 */
export const SubmitModal = ({ open, notice, onCancel, onSubmit }: { open: boolean; notice: string; onCancel: () => void; onSubmit: () => void }) => (
  <Modal
    open={open}
    onClose={onCancel}
    title="제출할까요?"
    actions={
      <>
        <Button tone="soft" className="flex-1" onClick={onCancel}>
          더 풀기
        </Button>
        <Button className="flex-1" onClick={onSubmit}>
          제출
        </Button>
      </>
    }
  >
    {notice}
  </Modal>
)

/** 잠시 나갈지 묻는 창 (답·남은 시간은 저장됨) */
export const LeaveModal = ({ open, onLeave, onStay }: { open: boolean; onLeave: () => void; onStay: () => void }) => (
  <Modal
    open={open}
    onClose={onStay}
    title="잠시 나갈까요?"
    actions={
      <>
        <Button tone="soft" className="flex-1" onClick={onLeave}>
          나가기 (이어 풀기)
        </Button>
        <Button className="flex-1" onClick={onStay}>
          계속 풀기
        </Button>
      </>
    }
  >
    답과 남은 시간은 저장돼요. 홈의 이어 풀기 카드에서 계속할 수 있어요.
  </Modal>
)
