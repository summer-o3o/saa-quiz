import { useState } from 'react'
import { useBackup } from '../hooks/useBackup'
import { Page, PageHeader } from '../../../shared/components/ui/Page'
import { BackupCard } from './BackupCard'
import { DisplayCard } from './DisplayCard'
import { InfoCard } from './InfoCard'
import { ImportModal, ResetModal } from './SettingsModals'
import { StudyCard } from './StudyCard'

/** 설정 화면 */
export const SettingsScreen = () => {
  const backup = useBackup()
  const [confirmReset, setConfirmReset] = useState(false)
  return (
    <>
      <PageHeader title="설정" />
      <Page>
        <div className="auto-cols">
          <div className="space-y-4">
            <BackupCard message={backup.message} onExport={backup.exportNow} onFile={backup.readFile} />
            <StudyCard />
          </div>
          <div className="space-y-4">
            <DisplayCard />
            <InfoCard onReset={() => setConfirmReset(true)} />
          </div>
        </div>
      </Page>
      <ImportModal data={backup.pending} onCancel={backup.cancelImport} onConfirm={backup.confirmImport} />
      <ResetModal
        open={confirmReset}
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          backup.reset()
          setConfirmReset(false)
        }}
      />
    </>
  )
}
