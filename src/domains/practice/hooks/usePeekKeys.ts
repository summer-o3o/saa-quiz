import { useEffect } from 'react'

/** 이전 문제 보기 키보드: ←/→ 넘기기, Esc 닫기 */
export const usePeekKeys = ({ pos, count, onMove, onClose }: { pos: number; count: number; onMove: (i: number) => void; onClose: () => void }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft' && pos > 0) onMove(pos - 1)
      else if (e.key === 'ArrowRight' && pos + 1 < count) onMove(pos + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pos, count, onMove, onClose])
}
