import { Button } from '../../../shared/components/ui/Button'
import { Modal } from '../../../shared/components/ui/Modal'

/** 진행 중인 세트를 버리고 새로 시작할지 묻는 창 */
export const RestartModal = ({ open, onCancel, onConfirm }: { open: boolean; onCancel: () => void; onConfirm: () => void }) => (
  <Modal
    open={open}
    onClose={onCancel}
    title="진행 중인 세트가 있어요"
    actions={
      <>
        <Button tone="soft" className="flex-1" onClick={onCancel}>
          취소
        </Button>
        <Button tone="bad" className="flex-1" onClick={onConfirm}>
          버리고 새로 시작
        </Button>
      </>
    }
  >
    새로 시작하면 진행 중인 세트의 답이 사라져요.
  </Modal>
)
