import type { ReactNode } from 'react'
import { XIcon } from '../../../shared/components/ui/icons'

/** 좁은 화면: 아래에서 올라오는 번호표 시트 (바깥을 누르면 닫힘) */
export const NumberSheet = ({ onClose, children }: { onClose: () => void; children: ReactNode }) => (
  <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} role="dialog" aria-modal="true" aria-label="문제 번호표">
    <div className="absolute inset-x-0 bottom-0 max-h-[80dvh] overflow-y-auto rounded-t-[1.75rem] bg-bg p-gutter pb-safe" onClick={(e) => e.stopPropagation()}>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-lg font-bold">문제 번호표</p>
        <button type="button" className="grid size-11 place-items-center" onClick={onClose} aria-label="닫기">
          <XIcon className="size-5" />
        </button>
      </div>
      {children}
    </div>
  </div>
)
