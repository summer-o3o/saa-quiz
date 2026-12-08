import { useNavigate } from 'react-router'
import { Button } from '../../../shared/components/ui/Button'

/** 진행 중인 세트 없이 /exam/run에 왔을 때 */
export const NoActiveExam = () => {
  const nav = useNavigate()
  return (
    <div className="grid min-h-dvh place-items-center p-gutter text-center">
      <div>
        <p className="text-lg font-bold">진행 중인 세트가 없어요</p>
        <Button className="mt-4" onClick={() => nav('/exam')}>
          돌아가기
        </Button>
      </div>
    </div>
  )
}
