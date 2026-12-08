import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useScope } from '../../../store/progress'

/** 예전 주소(/new): 한 문제씩을 새 기출 범위로 연다 */
export const NewRun = () => {
  const nav = useNavigate()
  const [, setScope] = useScope('single')
  useEffect(() => {
    setScope('new')
    nav('/single', { replace: true })
  }, [nav, setScope])
  return null
}
