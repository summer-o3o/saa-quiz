import { feedback } from '../../../shared/lib/feedback'
import { THEME_OPTIONS } from '../logic/settingsOptions'
import { useProgress } from '../../../store/progress'
import { Card } from '../../../shared/components/ui/Card'
import { Segmented } from './Segmented'
import { SettingRow } from './SettingRow'
import { Toggle } from './Toggle'

/** 화면과 소리: 화면 모드 · 효과음 · 진동 (켜면 한 번 들려 줌) */
export const DisplayCard = () => {
  const settings = useProgress((s) => s.settings)
  const set = useProgress((s) => s.setSettings)
  const setSound = (on: boolean) => {
    set({ sound: on })
    if (on) feedback('correct', { sound: true, vibration: false })
  }
  const setVibration = (on: boolean) => {
    set({ vibration: on })
    if (on) feedback('correct', { sound: false, vibration: true })
  }
  return (
    <Card>
      <p className="mb-1 font-bold">화면과 소리</p>
      <SettingRow label="화면 모드">
        <Segmented label="화면 모드" value={settings.theme} options={THEME_OPTIONS} onChange={(theme) => set({ theme })} />
      </SettingRow>
      <SettingRow label="효과음" desc="직접 만든 짧은 소리 (실전 모드에서는 꺼짐)">
        <Toggle on={settings.sound} onChange={setSound} label="효과음" />
      </SettingRow>
      <SettingRow label="진동" desc="안드로이드는 진동, 아이폰(iOS 18 이상)은 짧은 햅틱">
        <Toggle on={settings.vibration} onChange={setVibration} label="진동" />
      </SettingRow>
    </Card>
  )
}
