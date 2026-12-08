import { useState } from 'react'
import { downloadText } from '../../../shared/lib/download'
import { backupFileName, makeBackup, parseBackup } from '../../../store/backup'
import { pickData, useProgress } from '../../../store/progress'

/**
 * 기록 내보내기·가져오기·지우기. 가져오기는 먼저 파일을 읽어 pending에 두고 confirmImport로 바꾼다.
 * message: 마지막 동작 결과 한 줄.
 */
export const useBackup = () => {
  const markBackup = useProgress((s) => s.markBackup)
  const replaceAll = useProgress((s) => s.replaceAll)
  const resetAll = useProgress((s) => s.resetAll)
  const [message, setMessage] = useState<string>()
  const [pending, setPending] = useState<ReturnType<typeof parseBackup> | null>(null)

  const exportNow = () => {
    const now = new Date()
    downloadText({ text: makeBackup(pickData(useProgress.getState()), now), fileName: backupFileName(now), type: 'application/json' })
    markBackup(now.toISOString())
    setMessage('기록 파일을 저장했어요.')
  }
  const readFile = async (f: File) => {
    try {
      setPending(parseBackup(await f.text()))
    } catch (e) {
      setMessage(`가져오기 실패: ${(e as Error).message}`)
    }
  }
  const confirmImport = () => {
    if (pending) replaceAll(pending)
    setPending(null)
    setMessage('기록을 가져왔어요.')
  }
  const reset = () => {
    resetAll()
    setMessage('기록을 지웠어요.')
  }
  return { message, pending, exportNow, readFile, confirmImport, cancelImport: () => setPending(null), reset }
}
