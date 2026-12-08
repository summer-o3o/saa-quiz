import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { HashRouter } from 'react-router'
import { AppRoutes } from './domains/app/components/AppRoutes'
import { Loader } from './domains/app/components/Loader'
import { TabBar } from './domains/app/components/TabBar'
import { UpdateToast } from './domains/app/components/UpdateToast'
import { useBank } from './data/bank'
import { useTheme } from './domains/app/hooks/useTheme'

/** 데이터를 다 불러온 뒤의 화면 */
const ReadyApp = () => (
  <>
    <AppRoutes />
    <TabBar />
    <UpdateToast />
  </>
)

const App = () => {
  const status = useBank((s) => s.status)
  const load = useBank((s) => s.load)
  useTheme()
  useEffect(() => {
    void load()
  }, [load])
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>{status === 'ready' ? <ReadyApp /> : <Loader />}</HashRouter>
    </MotionConfig>
  )
}

export default App
