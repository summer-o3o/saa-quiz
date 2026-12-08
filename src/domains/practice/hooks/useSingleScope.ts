import { useSearchParams } from 'react-router'
import { useBank } from '../../../data/bank'
import { useScope, type Scope } from '../../../store/progress'

/**
 * 한 문제씩 풀기의 범위. 저장된 범위가 새 기출이어도 ?q=로 새 기출이 아닌 문제를 열거나 새 기출이 없으면 이번 화면만 전체로.
 * (자동으로 바뀐 범위는 저장하지 않는다. 저장은 사용자가 버튼을 눌렀을 때만 setScope로)
 */
export const useSingleScope = () => {
  const questions = useBank((s) => s.bank?.questions)
  const byId = useBank((s) => s.byId)
  const [scope, setScope] = useScope('single')
  const [params] = useSearchParams()
  const startQ = params.get('q')
  const allCount = questions?.length ?? 0
  const newCount = (questions ?? []).filter((q) => q.flags.new).length
  const opensOldQuestion = !!startQ && !!byId.get(startQ) && !byId.get(startQ)!.flags.new
  const effective: Scope = scope === 'new' && (newCount === 0 || opensOldQuestion) ? 'all' : scope
  return { scope: effective, setScope, allCount, newCount }
}
