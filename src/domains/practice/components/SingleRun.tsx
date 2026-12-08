import { useSingleScope } from '../hooks/useSingleScope'
import { ScopeToggle } from '../../../shared/components/ui/ScopeToggle'
import { OneByOne } from './OneByOne'

/** 한 문제씩 모드. 문제 위의 "전체 / 새 기출만"으로 범위를 바꾼다 (범위마다 순서·위치 따로 저장) */
export const SingleRun = () => {
  const { scope, setScope, allCount, newCount } = useSingleScope()
  const top = <ScopeToggle className="mb-3" value={scope} onChange={setScope} allCount={allCount} newCount={newCount} />
  return <OneByOne key={scope} onlyNew={scope === 'new'} top={top} />
}
