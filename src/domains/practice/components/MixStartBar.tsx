import { Button } from '../../../shared/components/ui/Button'

/** 탭 막대 바로 위에 뜨는 "고른 유형 풀기" 버튼 */
export const MixStartBar = ({ label, count, onStart }: { label: string; count: number; onStart: () => void }) => (
  <div className="fixed inset-x-0 z-30 px-gutter pb-2" style={{ bottom: 'calc(3.25rem + max(1rem, env(safe-area-inset-bottom)))' }}>
    <div className="mx-auto w-full max-w-[min(100%,40rem)]">
      <Button big className="w-full shadow-lg" onClick={onStart}>
        {label} · {count}문제
      </Button>
    </div>
  </div>
)
