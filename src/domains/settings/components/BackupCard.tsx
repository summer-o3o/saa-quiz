import { useRef } from 'react'
import { cx } from '../../../shared/lib/cx'
import { formatDateTime } from '../../../shared/lib/format'
import { useNow } from '../../../shared/hooks/useNow'
import { backupAgeDays, isBackupStale } from '../../../store/backup'
import { useProgress } from '../../../store/progress'
import { Button } from '../../../shared/components/ui/Button'
import { Card } from '../../../shared/components/ui/Card'

/** 마지막 백업 시각 (오래됐으면 빨갛게) */
const LastBackup = ({ lastBackupAt }: { lastBackupAt?: string }) => {
  const age = backupAgeDays({ lastBackupAt, now: useNow() })
  const stale = isBackupStale(age)
  return (
    <p className={cx('mt-2 text-sm font-semibold', stale ? 'text-bad-ink' : 'text-ink-2')}>
      마지막 백업: {formatDateTime(lastBackupAt)}
      {stale && age !== null && ` (${age}일 전)`}
    </p>
  )
}

/** 기록 내보내기·가져오기 */
export const BackupCard = ({ message, onExport, onFile }: { message?: string; onExport: () => void; onFile: (f: File) => void }) => {
  const lastBackupAt = useProgress((s) => s.lastBackupAt)
  const file = useRef<HTMLInputElement>(null)
  return (
    <Card className="bg-primary-soft">
      <p className="text-lg font-bold">기록 내보내기</p>
      <p className="mt-1 text-sm text-ink-2">기록은 이 브라우저(주소별)에만 저장돼요. 폰 ↔ 맥으로 옮기거나 백업하려면 파일로 내보내세요.</p>
      <LastBackup lastBackupAt={lastBackupAt} />
      <Button big className="mt-3" onClick={onExport}>
        기록 내보내기 (JSON)
      </Button>
      <Button tone="soft" className="mt-2 w-full" onClick={() => file.current?.click()}>
        기록 가져오기
      </Button>
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onFile(f)
          e.target.value = ''
        }}
      />
      {message && (
        <p className="mt-2 text-sm font-semibold" role="status">
          {message}
        </p>
      )}
    </Card>
  )
}
